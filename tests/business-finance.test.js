const test = require("node:test");
const assert = require("node:assert/strict");
const { dateKeys, summarizeFinance, successfulBusinessTransactions } = require("../services/businessFinanceService");
const { createFinanceSnapshot } = require("../services/financeSnapshot");
const { calculateGsubzBalanceIncrease } = require("../services/gsubzBalanceMonitor");
const adminOnly = require("../middleware/adminOnly");
const { isOwnerAccount } = require("../services/ownerAccount");

test("finance snapshot freezes sale and provider cost from the provider response", () => {
  const snapshot = createFinanceSnapshot({ saleAmount: 220, providerResponse: { amountPaid: "175.25" }, fallbackProviderCost: 180 });
  assert.equal(snapshot.saleAmount, 220);
  assert.equal(snapshot.providerCost, 175.25);
  assert.equal(snapshot.providerCostSource, "gsubz_amountPaid");
  assert.equal(snapshot.feeAmount, 0);
});

test("Nigeria day, week, and month keys use Africa/Lagos calendar time", () => {
  assert.deepEqual(dateKeys("2026-12-15T23:30:00.000Z"), { day: "2026-12-16", week: "2026-12-14", month: "2026-12" });
  assert.deepEqual(dateKeys("2026-12-14T00:15:00.000Z"), { day: "2026-12-14", week: "2026-12-14", month: "2026-12" });
});

test("daily finance history retains yesterday using Africa/Lagos transaction dates", () => {
  const result = summarizeFinance({
    transactions: [{ _id: "yesterday-sale", reference: "yesterday-sale", type: "data_purchase", amount: 200, status: "successful", createdAt: "2026-12-16T22:30:00.000Z", metadata: { orderId: "yesterday-order", finance: { saleAmount: 200, providerCost: 150, feeAmount: 0 } } }],
    orders: [{ _id: "yesterday-order", providerResponse: { amountPaid: 150 } }],
    now: new Date("2026-12-17T01:00:00.000Z"),
  });
  const yesterday = result.daily.find((day) => day.date === "2026-12-16");
  assert.equal(result.daily.length, 30);
  assert.equal(result.daily[0].date, "2026-12-17");
  assert.equal(yesterday.sales, 200);
  assert.equal(yesterday.providerCost, 150);
  assert.equal(yesterday.netAfterReferralCommissions, 50);
  assert.equal(yesterday.complete, true);
});

test("profit excludes pending, failed, reversed, funding, and duplicate references", () => {
  const createdAt = "2026-12-16T09:00:00.000Z";
  const transactions = [
    { _id: "1", reference: "sale-1", type: "data_purchase", amount: 200, status: "successful", createdAt, metadata: { orderId: "o1" } },
    { _id: "duplicate", reference: "sale-1", type: "data_purchase", amount: 200, status: "successful", createdAt, metadata: { orderId: "o1" } },
    { _id: "2", reference: "sale-2", type: "airtime_purchase", amount: 100, status: "successful", createdAt, metadata: {} },
    { _id: "3", reference: "sale-failed", type: "data_purchase", amount: 60, status: "failed", createdAt, metadata: { finance: { refundedAmount: 60 } } },
    { _id: "4", reference: "sale-reversed", type: "data_purchase", amount: 90, status: "reversed", createdAt, metadata: { finance: { refundedAmount: 90 } } },
    { _id: "5", reference: "pending-sale", type: "data_purchase", amount: 1000, status: "pending", createdAt, metadata: {} },
    { _id: "6", reference: "fund-1", type: "wallet_funding", amount: 500, status: "successful", createdAt, metadata: { paystackFeeAmount: 5 } },
    { _id: "7", reference: "fund-2", type: "wallet_funding", amount: 300, status: "successful", createdAt, metadata: {} },
  ];
  const result = summarizeFinance({ transactions, orders: [{ _id: "o1", providerResponse: { amountPaid: 150 } }], commissions: [
    { transaction: "sale-1", status: "successful", commissionAmount: 5, createdAt },
    { transaction: "sale-2", status: "pending", commissionAmount: 3, createdAt },
    { transaction: "sale-3", status: "reversed", commissionAmount: 2, createdAt },
  ], walletLiability: 320, now: new Date(createdAt) });
  assert.equal(result.totals.completedSales, 300);
  assert.equal(result.totals.gsubzSpend, 150);
  assert.equal(result.totals.missingProviderCostTransactions, 1);
  assert.equal(result.totals.paystackGrossReceived, 800);
  assert.equal(result.totals.paystackFeesRecorded, 5);
  assert.equal(result.totals.customerWalletLiability, 320);
  assert.equal(result.totals.refunds, 150);
  assert.equal(result.totals.reversals, 90);
  assert.equal(result.totals.failedServiceTransactions, 1);
  assert.equal(result.totals.failedServiceVolume, 60);
  assert.equal(result.totals.failedRefundSnapshotMissing, 0);
  assert.equal(result.periods.today.knownProfit, 45);
  assert.equal(result.totals.knownServiceProfit, 45);
  assert.equal(result.periods.today.referralCommissions, 5);
  assert.equal(result.totals.referralRewardsPaid, 5);
  assert.equal(result.totals.referralRewardsPending, 3);
  assert.equal(result.totals.referralRewardsReversed, 2);
  assert.equal(result.totals.referralRewardsPaidCount, 1);
  assert.equal(result.totals.referralRewardsPendingCount, 1);
  assert.equal(result.totals.referralRewardsReversedCount, 1);
  assert.equal(result.periods.today.knownProfitAfterReferralCommissions, 40);
  assert.equal(result.periods.today.profit, null);
  assert.equal(result.periods.today.complete, false);
  assert.equal(result.transactions.length, 7);
  assert.equal(result.transactions.find((row) => row.reference === "sale-1").profit, 50);
});


test("business account wallet is separated and its service purchases reduce business profit without sales revenue", () => {
  const ownerId = "6ab274d7c6cacf9e61d034f6";
  const createdAt = "2026-12-16T09:00:00.000Z";
  const transactions = [
    { _id: "customer-sale", reference: "customer-sale", user: "customer-id", type: "data_purchase", amount: 200, status: "successful", createdAt, metadata: { orderId: "customer-order" } },
    { _id: "owner-data", reference: "owner-data", user: ownerId, type: "data_purchase", amount: 300, status: "successful", createdAt, metadata: { orderId: "owner-order" } },
    { _id: "customer-funding", reference: "customer-funding", user: "customer-id", type: "wallet_funding", amount: 500, status: "successful", createdAt, metadata: {} },
    { _id: "owner-funding", reference: "owner-funding", user: ownerId, type: "wallet_funding", amount: 1000, status: "successful", createdAt, metadata: {} },
  ];
  const result = summarizeFinance({ transactions, orders: [
    { _id: "customer-order", providerResponse: { amountPaid: 150 } },
    { _id: "owner-order", providerResponse: { amountPaid: 120 } },
  ], walletLiability: 320, businessAccountWalletBalance: 72670.42, now: new Date(createdAt) });
  assert.equal(result.totals.completedSales, 200);
  assert.equal(result.totals.successfulServiceTransactions, 1);
  assert.equal(result.totals.gsubzSpend, 270);
  assert.equal(result.totals.businessAccountDataSpend, 120);
  assert.equal(result.totals.businessAccountDataTransactions, 1);
  assert.equal(result.totals.businessAccountWalletBalance, 72670.42);
  assert.equal(result.totals.customerWalletLiability, 320);
  assert.equal(result.totals.paystackGrossReceived, 500);
  assert.equal(result.totals.businessAccountWalletFunding, 1000);
  assert.equal(result.totals.knownServiceProfit, -70);
  assert.equal(result.transactions.find((row) => row.reference === "owner-data").saleAmount, null);
  assert.equal(result.transactions.find((row) => row.reference === "owner-data").classification, "business_account_use");
});

test("business finance authorization is restricted to the configured account ID", () => {
  let allowed = false;
  adminOnly({ user: { _id: "6ab274d7c6cacf9e61d034f6" } }, { status() { return this; }, json() { throw new Error("allowed account was rejected"); } }, () => { allowed = true; });
  assert.equal(allowed, true);
  let status = 0, responseBody;
  adminOnly({ user: { _id: "6ab274d7c6cacf9e61d034f5" } }, { status(code) { status = code; return this; }, json(body) { responseBody = body; } }, () => { allowed = false; });
  assert.equal(status, 403);
  assert.equal(responseBody.success, false);
});


test("legacy service reversal is included as a wallet refund", () => {
  const result = summarizeFinance({ transactions: [{ reference: "old-reversal", type: "data_purchase", amount: 75, status: "reversed", createdAt: "2026-12-15T12:00:00Z", metadata: {} }], now: new Date("2026-12-16T12:00:00Z") });
  assert.equal(result.totals.refunds, 75);
  assert.equal(result.totals.reversals, 75);
});

test("business transaction list contains successful records only", () => {
  const rows = successfulBusinessTransactions([
    { reference: "ok", status: "successful" },
    { reference: "pending", status: "pending" },
    { reference: "failed", status: "failed" },
    { reference: "reversed", status: "reversed" },
  ]);
  assert.deepEqual(rows.map((row) => row.reference), ["ok"]);
});

test("owner purchases are tracked as GSubz debt and observed top-ups repay it", () => {
  const createdAt = "2026-12-16T12:00:00.000Z";
  const result = summarizeFinance({
    transactions: [{ reference: "owner-data", user: adminOnly.ADMIN_USER_ID, type: "data_purchase", amount: 100, status: "successful", createdAt, metadata: { finance: { saleAmount: 100, providerCost: 80, feeAmount: 0 } } }],
    gsubzBaselineAt: "2026-12-16T11:00:00.000Z",
    gsubzFundingEvents: [{ increaseAmount: 50, feeAmount: 50, detectedAt: createdAt }],
    now: new Date(createdAt),
  });
  assert.equal(result.periods.today.businessAccountServiceSpend, 80);
  assert.equal(result.totals.businessAccountSpendSinceBaseline, 80);
  assert.equal(result.totals.ownerGsubzTopups, 50);
  assert.equal(result.totals.ownerOutstandingGsubzDebt, 30);
  assert.equal(result.totals.ownerGsubzAdvance, 0);
});

test("only the configured owner account gets unlimited purchase treatment", () => {
  assert.equal(isOwnerAccount(adminOnly.ADMIN_USER_ID), true);
  assert.equal(isOwnerAccount({ _id: adminOnly.ADMIN_USER_ID }), true);
  assert.equal(isOwnerAccount("000000000000000000000001"), false);
});

test("GSubz balance monitoring records a ₦50 fee only when balance rises", () => {
  assert.deepEqual(calculateGsubzBalanceIncrease(null, 5000), { baseline: true, increased: false, increaseAmount: 0, feeAmount: 0 });
  assert.deepEqual(calculateGsubzBalanceIncrease(5000, 7000), { baseline: false, increased: true, increaseAmount: 2000, feeAmount: 50 });
  assert.deepEqual(calculateGsubzBalanceIncrease(5000, 4000), { baseline: false, increased: false, increaseAmount: 0, feeAmount: 0 });
});

test("detected GSubz top-up fee reduces profit in its Africa/Lagos period", () => {
  const createdAt = "2026-12-16T09:00:00.000Z";
  const result = summarizeFinance({
    transactions: [{ reference: "sale", type: "data_purchase", amount: 100, status: "successful", createdAt, metadata: { finance: { saleAmount: 100, providerCost: 60, feeAmount: 0 } } }],
    gsubzFundingEvents: [{ increaseAmount: 1000, feeAmount: 50, detectedAt: createdAt }],
    now: new Date(createdAt),
  });
  assert.equal(result.periods.today.gsubzFundingFees, 50);
  assert.equal(result.periods.today.knownProfit, -10);
  assert.equal(result.totals.gsubzFundingFees, 50);
  assert.equal(result.totals.gsubzFundingIncreaseAmount, 1000);
});

test("unavailable GSubz balance monitoring marks profit as partial", () => {
  const result = summarizeFinance({ transactions: [], gsubzFundingMonitorAvailable: false, now: new Date("2026-12-16T12:00:00Z") });
  assert.equal(result.periods.today.complete, false);
  assert.equal(result.periods.today.missingGsubzMonitor, 1);
});
