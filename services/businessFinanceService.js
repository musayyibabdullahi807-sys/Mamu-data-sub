const axios = require("axios");
const FormData = require("form-data");
const Transaction = require("../models/Transaction");
const User = require("../models/User");
const Order = require("../models/Order");
const ReferralCommission = require("../models/ReferralCommission");
const mongoose = require("mongoose");
const { ADMIN_USER_ID } = require("../middleware/adminOnly");
const { recordGsubzBalance, getGsubzFundingEvents } = require("./gsubzBalanceMonitor");

const TIME_ZONE = "Africa/Lagos";
const SERVICE_TYPES = new Set(["data_purchase", "airtime_purchase", "gsubz_purchase", "bill_payment"]);
const money = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;
const finiteMoney = (value) => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value));

function dateKeys(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const result = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
  const year = Number(result.year), month = Number(result.month), day = Number(result.day);
  const utc = new Date(Date.UTC(year, month - 1, day));
  const weekday = (utc.getUTCDay() + 6) % 7;
  utc.setUTCDate(utc.getUTCDate() - weekday);
  return {
    day: String(year) + "-" + String(month).padStart(2, "0") + "-" + String(day).padStart(2, "0"),
    week: utc.getUTCFullYear() + "-" + String(utc.getUTCMonth() + 1).padStart(2, "0") + "-" + String(utc.getUTCDate()).padStart(2, "0"),
    month: String(year) + "-" + String(month).padStart(2, "0"),
  };
}

function providerAmountPaid(value) {
  for (const candidate of [value?.amountPaid, value?.content?.amountPaid, value?.data?.amountPaid]) {
    if (finiteMoney(candidate)) return Number(candidate);
  }
  return null;
}
function recentDayKeys(now = new Date(), count = 30) {
  const currentDay = dateKeys(now)?.day;
  if (!currentDay) return [];
  const [year, month, day] = currentDay.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, day));
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(date.getUTCDate() - index);
    return date.toISOString().slice(0, 10);
  });
}
function createPeriod() {
  return { sales: 0, providerCost: 0, businessAccountServiceSpend: 0, serviceFees: 0, paystackFees: 0, gsubzFundingFees: 0, referralCommissions: 0, profit: 0, completedTransactions: 0, profitTransactions: 0, missingProviderCost: 0, missingPaystackFees: 0, missingGsubzMonitor: 0, refunds: 0, reversals: 0 };
}
function addMoney(target, key, value) { target[key] = money(target[key] + Number(value || 0)); }

function summarizeFinance({ transactions, orders, commissions = [], gsubzFundingEvents = [], gsubzFundingMonitorAvailable = true, gsubzBaselineAt = null, walletLiability, businessAccountWalletBalance = 0, businessAccountId = ADMIN_USER_ID, now = new Date() }) {
  const orderById = new Map((orders || []).map((order) => [String(order._id), order]));
  const periods = { today: createPeriod(), week: createPeriod(), month: createPeriod(), lifetime: createPeriod() };
  const dailyKeys = recentDayKeys(now);
  const daily = Object.fromEntries(dailyKeys.map((key) => [key, createPeriod()]));
  const seen = new Set();
  let paystackGross = 0, paystackFeesRecorded = 0, paystackFeeMissing = 0, reversedPaystackFunding = 0, serviceRefunds = 0, serviceReversalVolume = 0, serviceReversalCount = 0, failedServiceVolume = 0, failedServiceCount = 0, failedRefundSnapshotMissing = 0, businessAccountDataSpend = 0, businessAccountSpendSinceBaseline = 0, businessAccountDataTransactions = 0, businessAccountMissingProviderCostTransactions = 0, businessAccountFunding = 0;
  const rows = [], nowKeys = dateKeys(now);
  for (const transaction of transactions || []) {
    const uniqueKey = String(transaction.reference || transaction._id || "");
    if (!uniqueKey || seen.has(uniqueKey)) continue;
    seen.add(uniqueKey);
    const isBusinessAccount = String(transaction.user?._id || transaction.user || "") === String(businessAccountId);
    const amount = Number(transaction.amount || 0), metadata = transaction.metadata || {}, finance = metadata.finance || {};
    const local = dateKeys(transaction.createdAt), buckets = [periods.lifetime];
    if (local && nowKeys) {
      if (daily[local.day]) buckets.push(daily[local.day]);
      if (local.day === nowKeys.day) buckets.push(periods.today);
      if (local.week === nowKeys.week) buckets.push(periods.week);
      if (local.month === nowKeys.month) buckets.push(periods.month);
    }
    if (transaction.type === "wallet_funding") {
      if (transaction.status === "successful") {
        if (isBusinessAccount) businessAccountFunding = money(businessAccountFunding + amount);
        else paystackGross = money(paystackGross + amount);
        const fee = finiteMoney(metadata.paystackFeeAmount) ? Number(metadata.paystackFeeAmount) : null;
        if (!isBusinessAccount) {
          if (fee === null) paystackFeeMissing += 1;
          else paystackFeesRecorded = money(paystackFeesRecorded + fee);
          for (const period of buckets) {
            if (fee === null) period.missingPaystackFees += 1;
            else addMoney(period, "paystackFees", fee);
            period.profit = money(period.profit - (fee || 0));
          }
        }
      } else if (!isBusinessAccount && (transaction.status === "reversed" || String(metadata.paystackStatus || "").toLowerCase() === "reversed")) reversedPaystackFunding = money(reversedPaystackFunding + amount);
      rows.push({ reference: transaction.reference, type: transaction.type, status: transaction.status, createdAt: transaction.createdAt, amount, saleAmount: null, providerCost: null, fees: finiteMoney(metadata.paystackFeeAmount) ? money(metadata.paystackFeeAmount) : null, profit: null, costKnown: false, classification: isBusinessAccount ? "business_account_funding" : "customer_wallet_funding" });
      continue;
    }
    if (!SERVICE_TYPES.has(transaction.type)) continue;
    if (isBusinessAccount && transaction.status !== "successful") {
      rows.push({ reference: transaction.reference, type: transaction.type, status: transaction.status, createdAt: transaction.createdAt, amount, saleAmount: null, providerCost: null, fees: null, profit: null, costKnown: false, classification: "business_account_use" });
      continue;
    }
    if (transaction.status === "pending") {
      rows.push({ reference: transaction.reference, type: transaction.type, status: transaction.status, createdAt: transaction.createdAt, amount, saleAmount: null, providerCost: null, fees: null, profit: null, costKnown: false });
      continue;
    }
    if (["failed", "reversed"].includes(transaction.status)) {
      const hasRefundSnapshot = finiteMoney(finance.refundedAmount);
      const refund = hasRefundSnapshot ? Number(finance.refundedAmount) : (transaction.status === "reversed" ? amount : 0);
      if (refund > 0) serviceRefunds = money(serviceRefunds + refund);
      if (transaction.status === "failed") {
        failedServiceCount += 1;
        failedServiceVolume = money(failedServiceVolume + amount);
        if (!hasRefundSnapshot) failedRefundSnapshotMissing += 1;
      }
      if (transaction.status === "reversed") { serviceReversalVolume = money(serviceReversalVolume + amount); serviceReversalCount += 1; }
      for (const period of buckets) {
        if (refund > 0) addMoney(period, "refunds", refund);
        if (transaction.status === "reversed") addMoney(period, "reversals", amount);
      }
      rows.push({ reference: transaction.reference, type: transaction.type, status: transaction.status, createdAt: transaction.createdAt, amount, saleAmount: null, providerCost: null, fees: null, profit: null, costKnown: false });
      continue;
    }
    if (transaction.status !== "successful") continue;
    const order = orderById.get(String(metadata.orderId || ""));
    const actualCost = providerAmountPaid(order?.providerResponse) ?? providerAmountPaid(metadata.providerResponse);
    const storedCost = finiteMoney(finance.providerCost) ? Number(finance.providerCost) : null;
    const providerCost = actualCost ?? storedCost;
    const feeKnown = finiteMoney(finance.feeAmount);
    const fees = feeKnown ? Number(finance.feeAmount) : (providerCost === null ? null : 0);
    if (isBusinessAccount) {
      businessAccountDataTransactions += 1;
      if (providerCost !== null) {
        businessAccountDataSpend = money(businessAccountDataSpend + providerCost);
        if (gsubzBaselineAt && new Date(transaction.createdAt) >= new Date(gsubzBaselineAt)) businessAccountSpendSinceBaseline = money(businessAccountSpendSinceBaseline + providerCost);
        for (const period of buckets) { addMoney(period, "providerCost", providerCost); addMoney(period, "businessAccountServiceSpend", providerCost); period.profit = money(period.profit - providerCost); }
      } else { businessAccountMissingProviderCostTransactions += 1; for (const period of buckets) period.missingProviderCost += 1; }
      rows.push({ reference: transaction.reference, type: transaction.type, status: transaction.status, createdAt: transaction.createdAt, amount, saleAmount: null, providerCost: providerCost === null ? null : money(providerCost), fees: null, profit: null, costKnown: providerCost !== null, classification: "business_account_use" });
      continue;
    }
    const sale = finiteMoney(finance.saleAmount) ? Number(finance.saleAmount) : amount;
    const profit = providerCost === null || fees === null ? null : money(sale - providerCost - fees);
    for (const period of buckets) {
      period.completedTransactions += 1;
      addMoney(period, "sales", sale);
      if (providerCost === null) period.missingProviderCost += 1;
      else {
        addMoney(period, "providerCost", providerCost);
        if (profit !== null) {
          period.profitTransactions += 1;
          period.profit = money(period.profit + profit);
          addMoney(period, "serviceFees", fees);
        }
      }
    }
    rows.push({ reference: transaction.reference, type: transaction.type, status: transaction.status, createdAt: transaction.createdAt, amount: money(sale), saleAmount: money(sale), providerCost: providerCost === null ? null : money(providerCost), fees: fees === null ? null : money(fees), profit, costKnown: providerCost !== null && fees !== null, classification: "customer_sale" });
  }
  let referralCommissionsPaid = 0, referralCommissionsPending = 0, reversedReferralCommissions = 0;
  let successfulReferralCount = 0, pendingReferralCount = 0, reversedReferralCount = 0;
  const seenCommissionTransactions = new Set();
  for (const commission of commissions || []) {
    const commissionKey = String(commission.transaction || commission._id || "");
    if (!commissionKey || seenCommissionTransactions.has(commissionKey)) continue;
    seenCommissionTransactions.add(commissionKey);
    const commissionAmount = Number(commission.commissionAmount || 0);
    if (commission.status === "reversed") { reversedReferralCommissions = money(reversedReferralCommissions + commissionAmount); reversedReferralCount += 1; continue; }
    if (commission.status === "pending") {
      referralCommissionsPending = money(referralCommissionsPending + commissionAmount);
      pendingReferralCount += 1;
      continue;
    }
    if (commission.status !== "successful") continue;
    referralCommissionsPaid = money(referralCommissionsPaid + commissionAmount);
    successfulReferralCount += 1;
    const local = dateKeys(commission.createdAt), nowKeys = dateKeys(now), buckets = [periods.lifetime];
    if (local && nowKeys) {
      if (daily[local.day]) buckets.push(daily[local.day]);
      if (local.day === nowKeys.day) buckets.push(periods.today);
      if (local.week === nowKeys.week) buckets.push(periods.week);
      if (local.month === nowKeys.month) buckets.push(periods.month);
    }
    for (const period of buckets) addMoney(period, "referralCommissions", commissionAmount);
  }
  let gsubzFundingFees = 0, gsubzFundingIncreaseAmount = 0;
  for (const event of gsubzFundingEvents || []) {
    const fee = Number(event.feeAmount || 0), increase = Number(event.increaseAmount || 0);
    if (!Number.isFinite(fee) || fee <= 0) continue;
    gsubzFundingFees = money(gsubzFundingFees + fee);
    gsubzFundingIncreaseAmount = money(gsubzFundingIncreaseAmount + (Number.isFinite(increase) ? increase : 0));
    const local = dateKeys(event.detectedAt), buckets = [periods.lifetime];
    if (local && nowKeys) {
      if (daily[local.day]) buckets.push(daily[local.day]);
      if (local.day === nowKeys.day) buckets.push(periods.today);
      if (local.week === nowKeys.week) buckets.push(periods.week);
      if (local.month === nowKeys.month) buckets.push(periods.month);
    }
    for (const period of buckets) {
      addMoney(period, "gsubzFundingFees", fee);
      period.profit = money(period.profit - fee);
    }
  }
  for (const period of [...Object.values(periods), ...Object.values(daily)]) {
    for (const key of ["sales", "providerCost", "businessAccountServiceSpend", "serviceFees", "paystackFees", "gsubzFundingFees", "referralCommissions", "profit", "refunds", "reversals"]) period[key] = money(period[key]);
    period.knownProfit = period.profit;
    period.knownProfitAfterReferralCommissions = money(period.knownProfit - period.referralCommissions);
    period.missingGsubzMonitor = gsubzFundingMonitorAvailable ? 0 : 1;
    period.complete = period.missingProviderCost === 0 && period.missingPaystackFees === 0 && gsubzFundingMonitorAvailable;
    if (!period.complete) period.profit = null;
    period.netAfterReferralCommissions = period.complete ? money(period.profit - period.referralCommissions) : null;
  }
  rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const lifetime = periods.lifetime;
  return { periods, daily: dailyKeys.map((date) => ({ date, ...daily[date] })), totals: {
    completedSales: lifetime.sales, gsubzSpend: lifetime.providerCost, gsubzSpendComplete: lifetime.missingProviderCost === 0,
    missingProviderCostTransactions: lifetime.missingProviderCost, knownServiceProfit: money(lifetime.knownProfit),
    serviceProfitComplete: lifetime.missingProviderCost === 0, successfulServiceTransactions: lifetime.completedTransactions,
    profitTransactions: lifetime.profitTransactions, refunds: serviceRefunds, reversals: serviceReversalVolume,
    reversalTransactions: serviceReversalCount, failedServiceTransactions: failedServiceCount, failedServiceVolume, failedRefundSnapshotMissing,
    reversedWalletFunding: reversedPaystackFunding, paystackGrossReceived: paystackGross, paystackFeesRecorded,
    paystackFeeMissingTransactions: paystackFeeMissing, customerWalletLiability: money(walletLiability || 0),
    referralRewardsPaid: referralCommissionsPaid, referralRewardsPending: referralCommissionsPending,
    referralRewardsReversed: reversedReferralCommissions, referralRewardsPaidCount: successfulReferralCount,
    referralRewardsPendingCount: pendingReferralCount, referralRewardsReversedCount: reversedReferralCount,
    businessAccountWalletBalance: money(businessAccountWalletBalance || 0), businessAccountDataSpend,
    businessAccountSpendSinceBaseline: gsubzBaselineAt ? money(businessAccountSpendSinceBaseline) : null,
    ownerGsubzTopups: gsubzBaselineAt ? money(gsubzFundingIncreaseAmount) : null,
    ownerOutstandingGsubzDebt: gsubzBaselineAt ? money(Math.max(0, businessAccountSpendSinceBaseline - gsubzFundingIncreaseAmount)) : null,
    ownerGsubzAdvance: gsubzBaselineAt ? money(Math.max(0, gsubzFundingIncreaseAmount - businessAccountSpendSinceBaseline)) : null,
    businessAccountDataTransactions, businessAccountMissingProviderCostTransactions, businessAccountWalletFunding: businessAccountFunding,
    gsubzFundingFees, gsubzFundingIncreaseAmount, gsubzFundingEvents: (gsubzFundingEvents || []).filter((event) => Number(event.feeAmount) > 0).length,
  }, transactions: rows };
}

async function readGsubzBalance() {
  if (!process.env.GSUBZ_API_TOKEN) return { available: false, reason: "not_configured" };
  try {
    const form = new FormData(); form.append("api", process.env.GSUBZ_API_TOKEN);
    const response = await axios.post((process.env.GSUBZ_BASE_URL || "https://api.gsubz.com/api") + "/balance/", form, { timeout: 8000, headers: { Authorization: "Bearer " + process.env.GSUBZ_API_TOKEN, ...form.getHeaders() } });
    const body = response.data?.data || response.data, balance = Number(body?.balance);
    return response.data?.status !== false && Number.isFinite(balance) && balance >= 0 ? { available: true, balance, currency: "NGN" } : { available: false, reason: "invalid_response" };
  } catch (_) { return { available: false, reason: "provider_unavailable" }; }
}

async function monitorGsubzBalance() {
  const current = await readGsubzBalance();
  if (!current.available) return current;
  try {
    const observation = await recordGsubzBalance(current.balance);
    return { ...current, monitorAvailable: true, ...observation };
  } catch (error) {
    console.error("GSubz balance increase monitor could not save its observation:", error.message);
    return { ...current, monitorAvailable: false };
  }
}

async function providerStatus() {
  const results = await Promise.all([
    monitorGsubzBalance(),
    (async () => {
      if (!process.env.PAYSTACK_SECRET_KEY) return { available: false, reason: "not_configured", balance: null, settlement: null };
      const headers = { Authorization: "Bearer " + process.env.PAYSTACK_SECRET_KEY };
      const readSettlements = async (status) => {
        const first = await axios.get("https://api.paystack.co/settlement", { timeout: 8000, headers, params: { status, perPage: 100, page: 1 } });
        if (first.data?.status !== true || !Array.isArray(first.data.data)) throw new Error("Invalid Paystack settlement response");
        const pageCount = Number(first.data.meta?.pageCount || 1);
        if (!Number.isInteger(pageCount) || pageCount < 1 || pageCount > 10000) throw new Error("Invalid Paystack settlement page count");
        const settlements = [...first.data.data];
        for (let page = 2; page <= pageCount; page += 1) {
          const result = await axios.get("https://api.paystack.co/settlement", { timeout: 8000, headers, params: { status, perPage: 100, page } });
          if (result.data?.status !== true || !Array.isArray(result.data.data)) throw new Error("Incomplete Paystack settlement pages");
          settlements.push(...result.data.data);
        }
        const ngn = settlements.filter((item) => item.currency === "NGN");
        // Paystack returns NGN settlement values in kobo; the dashboard displays naira.
        const amount = ngn.reduce((sum, item) => sum + Number(item.effective_amount ?? item.total_amount ?? 0), 0) / 100;
        const dates = ngn.map((item) => item.settlement_date || item.createdAt).filter(Boolean).sort();
        return { available: true, amount: money(amount), count: ngn.length, firstSettlement: dates[0] || null, lastSettlement: dates.at(-1) || null, complete: true };
      };
      const requests = await Promise.allSettled([
        axios.get("https://api.paystack.co/balance", { timeout: 8000, headers }),
        readSettlements("pending"),
        readSettlements("success"),
      ]);
      const balanceResponse = requests[0].status === "fulfilled" ? requests[0].value.data : null;
      const balanceRow = (balanceResponse?.data || []).find((item) => item.currency === "NGN");
      const balance = balanceResponse?.status === true && finiteMoney(balanceRow?.balance) ? Number(balanceRow.balance) / 100 : null;
      const settlementResult = (result) => result.status === "fulfilled" ? result.value : { available: false, amount: null, count: null, complete: false };
      return { available: balance !== null, balance, settlement: { pending: settlementResult(requests[1]), paidOut: settlementResult(requests[2]) } };
    })(),
  ]);
  return { gsubz: results[0], paystack: results[1] };
}

function successfulBusinessTransactions(rows) {
  return (rows || []).filter((item) => item.status === "successful");
}

async function recoverMissingPaystackFees(transactions) {
  if (!process.env.PAYSTACK_SECRET_KEY) return 0;
  const missing = (transactions || []).filter((transaction) => {
    const metadata = transaction.metadata || {};
    return transaction.type === "wallet_funding"
      && transaction.status === "successful"
      && transaction.reference
      && !finiteMoney(metadata.paystackFeeAmount);
  }).slice(0, 5);
  let recovered = 0;
  await Promise.all(missing.map(async (transaction) => {
    try {
      const response = await axios.get(`https://api.paystack.co/transaction/verify/${encodeURIComponent(transaction.reference)}`, {
        timeout: 8000,
        headers: { Authorization: "Bearer " + process.env.PAYSTACK_SECRET_KEY },
      });
      const payment = response.data?.data;
      const feeKobo = Number(payment?.fees);
      if (response.data?.status !== true || payment?.status !== "success" || payment?.reference !== transaction.reference
        || payment?.currency !== "NGN" || Number(payment?.amount) !== Math.round(Number(transaction.amount) * 100)
        || payment?.fees === null || payment?.fees === undefined || !Number.isFinite(feeKobo) || feeKobo < 0) return;
      const feeAmount = money(feeKobo / 100);
      const update = await Transaction.updateOne({
        _id: transaction._id,
        status: "successful",
        $or: [{ "metadata.paystackFeeAmount": { $exists: false } }, { "metadata.paystackFeeAmount": null }],
      }, { $set: { "metadata.paystackFeeAmount": feeAmount, "metadata.paystackFeeCapturedAt": new Date() } });
      if (update.modifiedCount) {
        transaction.metadata = { ...(transaction.metadata || {}), paystackFeeAmount: feeAmount };
        recovered += 1;
      }
    } catch (_) {
      // Keep the fee marked missing when Paystack cannot verify the saved transaction.
    }
  }));
  return recovered;
}

async function loadBusinessFinance({ page = 1, limit = 50 } = {}) {
  const safePage = Math.max(1, Number.parseInt(page, 10) || 1), safeLimit = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 50));
  const [transactions, wallet, commissions, account, providers] = await Promise.all([
    Transaction.find({}).select("user type amount status reference createdAt metadata").sort({ createdAt: -1, _id: -1 }).lean(),
    User.aggregate([{ $match: { _id: { $ne: new mongoose.Types.ObjectId(ADMIN_USER_ID) } } }, { $group: { _id: null, walletLiability: { $sum: "$walletBalance" } } }]),
    ReferralCommission.find({}).select("transaction status commissionAmount createdAt").lean(),
    User.findById(ADMIN_USER_ID).select("walletBalance").lean(),
    providerStatus(),
  ]);
  await recoverMissingPaystackFees(transactions);
  const orderIds = [...new Set(transactions.map((item) => item.metadata?.orderId).filter(Boolean).map(String))];
  const userIds = [...new Set(transactions.map((item) => String(item.user?._id || item.user || "")).filter((id) => id && id !== String(ADMIN_USER_ID)))];
  const [orders, gsubzFunding, customers] = await Promise.all([
    orderIds.length ? Order.find({ _id: { $in: orderIds } }).select("providerResponse plan network serviceType reference").lean() : [],
    getGsubzFundingEvents(),
    userIds.length ? User.find({ _id: { $in: userIds } }).select("name").lean() : [],
  ]);
  const gsubzMonitorAvailable = providers.gsubz?.available === true && providers.gsubz?.monitorAvailable !== false;
  providers.gsubz = { ...providers.gsubz, monitorAvailable: gsubzMonitorAvailable, monitoringBaselineAt: gsubzFunding.baselineAt || null };
  const summary = summarizeFinance({ transactions, orders, commissions, gsubzFundingEvents: gsubzFunding.events, gsubzFundingMonitorAvailable: gsubzMonitorAvailable, gsubzBaselineAt: gsubzFunding.baselineAt || null, walletLiability: wallet[0]?.walletLiability || 0, businessAccountWalletBalance: account?.walletBalance || 0 });
  const customerNameById = new Map(customers.map((customer) => [String(customer._id), customer.name]));
  const transactionByReference = new Map(transactions.map((transaction) => [String(transaction.reference), transaction]));
  const orderById = new Map(orders.map((order) => [String(order._id), order]));
  const successfulTransactions = successfulBusinessTransactions(summary.transactions).filter((row) => row.classification === "customer_sale").map((row) => {
    const source = transactionByReference.get(String(row.reference)) || {};
    const owner = row.classification?.startsWith("business_account") === true;
    const userId = String(source.user?._id || source.user || "");
    const metadata = source.metadata || {};
    const order = orderById.get(String(metadata.orderId || "")) || {};
    const servicePlan = [metadata.planName, order.network, order.plan, metadata.serviceID, metadata.packageName]
      .find((value) => typeof value === "string" && value.trim());
    return { ...row, customerName: owner ? "Business account" : (customerNameById.get(userId) || "Name not available"), servicePlan: servicePlan || String(source.type || "").replace(/_/g, " ") };
  });
  const planGroups = new Map();
  const rawByReference = new Map(transactions.map((transaction) => [String(transaction.reference), transaction]));
  const commissionByTransaction = new Map((commissions || []).filter((item) => item.status === "successful").map((item) => [String(item.transaction?._id || item.transaction), Number(item.commissionAmount || 0)]));
  for (const row of successfulTransactions) {
    const key = row.servicePlan;
    const group = planGroups.get(key) || { servicePlan: key, sales: 0, salesCount: 0, knownCostSales: 0, providerCost: 0, knownProfitSales: 0, profit: 0 };
    const raw = rawByReference.get(String(row.reference));
    group.sales += Number(row.saleAmount ?? row.amount ?? 0);
    group.salesCount += 1;
    if (row.providerCost !== null && row.providerCost !== undefined && Number.isFinite(Number(row.providerCost))) {
      group.knownCostSales += 1;
      group.providerCost += Number(row.providerCost);
    }
    if (row.profit !== null && row.profit !== undefined && Number.isFinite(Number(row.profit))) {
      group.knownProfitSales += 1;
      group.profit += Number(row.profit) - Number(commissionByTransaction.get(String(raw?._id)) || 0);
    }
    planGroups.set(key, group);
  }
  const planAnalysis = [...planGroups.values()].map((group) => ({
    servicePlan: group.servicePlan,
    averageSalePrice: money(group.sales / group.salesCount),
    averageProviderCost: group.knownCostSales ? money(group.providerCost / group.knownCostSales) : null,
    totalProfitAfterReferrals: group.knownProfitSales ? money(group.profit) : null,
    knownProfitAfterReferrals: money(group.profit),
    salesCount: group.salesCount,
    knownCostSales: group.knownCostSales,
    profitComplete: group.knownProfitSales === group.salesCount,
  })).sort((a, b) => b.salesCount - a.salesCount || a.servicePlan.localeCompare(b.servicePlan));
  const allFeeHistory = [
    ...summary.transactions.filter((row) => Number(row.fees) > 0).map((row) => ({
      date: row.createdAt,
      reference: row.reference || "Saved fee record",
      type: row.type === "wallet_funding" ? "Paystack" : "Service",
      amount: money(row.fees),
    })),
    ...(gsubzFunding.events || []).filter((event) => Number(event.feeAmount) > 0).map((event) => ({
      date: event.detectedAt,
      reference: "Observed GSubz balance increase",
      type: "GSubz",
      amount: money(event.feeAmount),
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));
  const feeHistoryTotal = allFeeHistory.length;
  const feeHistory = allFeeHistory.slice(0, 200);
  const total = successfulTransactions.length;
  return { success: true, updatedAt: new Date().toISOString(), timezone: TIME_ZONE, summary: summary.periods, daily: summary.daily, totals: summary.totals, providers,
    planAnalysis, feeHistory, feeHistoryTotal,
    transactions: successfulTransactions.slice((safePage - 1) * safeLimit, safePage * safeLimit),
    pagination: { page: safePage, limit: safeLimit, total, pages: Math.max(1, Math.ceil(total / safeLimit)) } };
}

module.exports = { TIME_ZONE, dateKeys, providerAmountPaid, summarizeFinance, successfulBusinessTransactions, monitorGsubzBalance, loadBusinessFinance };
