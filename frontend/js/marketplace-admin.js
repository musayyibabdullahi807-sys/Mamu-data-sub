(() => {
  const token = () => localStorage.getItem("mamu_token");
  const list = document.getElementById("applications");
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
  const date = (value) => value ? new Date(value).toLocaleString() : "—";
  let allApplications = [];
  let usersPage = 1;
  let usersPages = 1;
  let paymentsPage = 1;
  let paymentsPages = 1;
  let financePage = 1;
  let financePages = 1;
  let financePeriod = "today";
  let usersSearchTimer;

  const money = (value) => value === null || value === undefined || !Number.isFinite(Number(value)) ? "Not available" : "₦" + Number(value).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const financeDate = (value) => value ? new Date(value).toLocaleString("en-NG", { timeZone: "Africa/Lagos" }) : "—";
  const financePeriodLabels = { today: "Today", week: "This week", month: "This month", lifetime: "All time" };

  function renderFinanceDashboard(data) {
    const totals = data.totals || {}, periods = data.summary || {}, providers = data.providers || {};
    const selected = periods[financePeriod] || periods.today || {};
    const lifetime = periods.lifetime || {};
    const settlement = providers.paystack?.settlement || {};
    const providerBalance = providers.gsubz?.available ? money(providers.gsubz.balance) : "Not available";
    const payout = settlement.paidOut?.available ? money(settlement.paidOut.amount) : "Not available";
    const awaiting = settlement.pending?.available ? money(settlement.pending.amount) : "Not available";
    const net = selected.complete ? money(selected.netAfterReferralCommissions) : `Partial · ${money(selected.knownProfitAfterReferralCommissions)}`;
    const expenses = Number(selected.providerCost || 0) + Number(selected.serviceFees || 0) + Number(selected.paystackFees || 0) + Number(selected.gsubzFundingFees || 0) + Number(selected.referralCommissions || 0);
    document.getElementById("finance-main-profit").textContent = net;
    document.getElementById("finance-main-profit-note").textContent = `${Number(selected.profitTransactions || 0)} of ${Number(selected.completedTransactions || 0)} customer sales have known costs; after referral commissions${Number(selected.missingGsubzMonitor || 0) ? "; GSubz fee monitor unavailable" : ""}`;
    document.getElementById("finance-main-sales").textContent = money(selected.sales);
    document.getElementById("finance-main-sales-note").textContent = `${Number(selected.completedTransactions || 0)} completed customer service transactions`;
    const expensesText = `${money(expenses)}${selected.complete ? "" : " · partial"}`;
    document.getElementById("finance-main-expenses").textContent = expensesText;
    document.getElementById("finance-main-gsubz").textContent = providerBalance;
    const gsubzMonitor = providers.gsubz || {};
    const gsubzMonitorNote = !gsubzMonitor.available ? "Provider API balance unavailable" : gsubzMonitor.monitorAvailable === false ? "Live balance available; fee monitor could not save" : gsubzMonitor.baseline ? "Live balance set as baseline; ₦50 applies to later increases" : gsubzMonitor.increased ? `Balance rose by ${money(gsubzMonitor.increaseAmount)}; ₦50 fee recorded` : "Live balance; increases monitored for ₦50 fees";
    document.getElementById("finance-main-gsubz-note").textContent = gsubzMonitorNote;
    document.getElementById("finance-selected-period").textContent = `${financePeriodLabels[financePeriod]} · Africa/Lagos`;
    document.getElementById("finance-selected-period-copy").textContent = `${financePeriodLabels[financePeriod]} · Africa/Lagos`;
    document.getElementById("finance-calc-sales").textContent = money(selected.sales);
    document.getElementById("finance-calc-provider").textContent = money(selected.providerCost);
    document.getElementById("finance-calc-owner-spend").textContent = money(selected.businessAccountServiceSpend);
    document.getElementById("finance-calc-service-fees").textContent = money(selected.serviceFees);
    document.getElementById("finance-calc-paystack-fees").textContent = money(selected.paystackFees);
    document.getElementById("finance-calc-gsubz-fees").textContent = gsubzMonitor.available && gsubzMonitor.monitorAvailable !== false ? money(selected.gsubzFundingFees) : "Not available";
    document.getElementById("finance-calc-referrals").textContent = money(selected.referralCommissions);
    document.getElementById("finance-calc-net").textContent = net;
    document.getElementById("finance-period-coverage").textContent = `${Number(selected.missingProviderCost || 0)} completed or owner-use transactions lack a saved provider cost; ${Number(selected.missingPaystackFees || 0)} Paystack funding fees are missing. Owner account purchases count as business cost, not customer revenue.`;
    const recordedServiceFees = Number(lifetime.serviceFees || 0);
    const recordedPaystackFees = Number(totals.paystackFeesRecorded || 0);
    const recordedGsubzFees = Number(totals.gsubzFundingFees || 0);
    const gsubzIncreaseEvents = Number(totals.gsubzFundingEvents || 0);
    const gsubzFeeMonitorAvailable = gsubzMonitor.available === true && gsubzMonitor.monitorAvailable === true;
    const paystackFeeMissing = Number(totals.paystackFeeMissingTransactions || 0);
    const totalRecordedFees = recordedServiceFees + recordedPaystackFees + recordedGsubzFees;
    const feeDataIncomplete = paystackFeeMissing > 0 || !gsubzFeeMonitorAvailable;
    document.getElementById("finance-fees-total").textContent = totalRecordedFees > 0 ? `${feeDataIncomplete ? "Partial · " : ""}${money(totalRecordedFees)}` : (feeDataIncomplete ? "Incomplete" : money(0));
    document.getElementById("finance-fees-paystack").textContent = paystackFeeMissing ? `Partial · ${money(recordedPaystackFees)}` : money(recordedPaystackFees);
    document.getElementById("finance-fees-service").textContent = money(recordedServiceFees);
    document.getElementById("finance-fees-gsubz").textContent = gsubzFeeMonitorAvailable ? money(recordedGsubzFees) : (recordedGsubzFees > 0 ? `Partial · ${money(recordedGsubzFees)}` : "Not available");
    document.getElementById("finance-fees-note").textContent = [paystackFeeMissing ? `${paystackFeeMissing} older Paystack funding transactions have no saved fee amount.` : "Paystack amounts come from verified records.", gsubzFeeMonitorAvailable ? "GSubz increase fees are tracked since the first balance baseline." : "GSubz balance monitor unavailable; its fee total may be incomplete."].join(" ");
    const gsubzBaselineAt = providers.gsubz?.monitoringBaselineAt ? financeDate(providers.gsubz.monitoringBaselineAt) : "not available";
    const gsubzCoverageNote = providers.gsubz?.available && providers.gsubz?.monitorAvailable ? `${gsubzIncreaseEvents} balance increase(s) detected since ${gsubzBaselineAt}; ₦50 recorded for each observed increase. First balance is only the baseline.` : "GSubz balance monitor unavailable. No fee is estimated while the provider balance cannot be checked.";
    document.getElementById("finance-gsubz-fee-note").textContent = gsubzCoverageNote;
    document.getElementById("finance-balance-gsubz").textContent = providerBalance;
    const knownBalances = [
      providers.paystack?.available ? Number(providers.paystack.balance) : null,
      settlement.pending?.available ? Number(settlement.pending.amount) : null,
      providers.gsubz?.available ? Number(providers.gsubz.balance) : null
    ].filter(Number.isFinite);
    const missingBalanceComponents = 3 - knownBalances.length;
    const connectedFunds = knownBalances.reduce((sum, value) => sum + value, 0);
    const knownFundsLabel = knownBalances.length === 3 ? money(connectedFunds) : knownBalances.length ? `Partial · ${money(connectedFunds)}` : "Not available";
    document.getElementById("finance-balance-total").textContent = knownFundsLabel;
    document.getElementById("finance-total-funds")?.replaceChildren(document.createTextNode(knownFundsLabel));
    const customerLiability = Number(totals.customerWalletLiability || 0);
    const businessOwnedFunds = knownBalances.length ? connectedFunds - customerLiability : null;
    document.getElementById("finance-business-owned-funds").textContent = businessOwnedFunds === null ? "Not available" : `${knownBalances.length === 3 ? "" : "Partial · "}${money(businessOwnedFunds)}`;
    document.getElementById("finance-updated-short").textContent = financeDate(data.updatedAt);
    document.getElementById("finance-paystack-available").textContent = providers.paystack?.available ? money(providers.paystack.balance) : "Not available";
    document.getElementById("finance-paystack-available-row").textContent = providers.paystack?.available ? money(providers.paystack.balance) : "Not available";
    document.getElementById("finance-balance-customers-row").textContent = money(totals.customerWalletLiability);
    document.getElementById("finance-customer-wallets-copy").textContent = money(totals.customerWalletLiability);
    document.getElementById("finance-settlement-pending-card").textContent = settlement.pending?.available ? money(settlement.pending.amount) : "Not available";
    document.getElementById("finance-balance-total-note").textContent = `Paystack available + pending settlement + GSubz live balance. ${missingBalanceComponents ? `${missingBalanceComponents} source(s) unavailable; ` : ""}bank balance is not connected.`;
    document.getElementById("finance-paystack-funding-total").textContent = `All time: ${money(totals.paystackGrossReceived)}`;
    const recordedGsubzSpend = money(totals.gsubzSpend || 0);
    document.getElementById("finance-gsubz-spend-total").textContent = totals.gsubzSpendComplete === false ? `Partial · ${recordedGsubzSpend}` : recordedGsubzSpend;
    document.getElementById("finance-balance-pending").textContent = awaiting;
    document.getElementById("finance-balance-paid").textContent = payout;
    document.getElementById("finance-settlement-paid-card").textContent = payout;
    const paidSettlement = settlement.paidOut || {};
    const paidRange = paidSettlement.firstSettlement && paidSettlement.lastSettlement ? ` · ${financeDate(paidSettlement.firstSettlement).split(",")[0]}–${financeDate(paidSettlement.lastSettlement).split(",")[0]}` : "";
    document.getElementById("finance-balance-paid-note").textContent = paidSettlement.available ? `${Number(paidSettlement.count || 0)} successful settlements${paidRange}` : "Not available from Paystack API";
    document.getElementById("finance-balance-customers").textContent = money(totals.customerWalletLiability);

    const ownerDebtValue = money(totals.ownerOutstandingGsubzDebt);
    const ownerTopupValue = money(totals.ownerGsubzTopups);
    const gsubzMonitorCurrent = providers.gsubz?.available === true && providers.gsubz?.monitorAvailable === true;
    document.getElementById("finance-owner-debt").textContent = totals.ownerOutstandingGsubzDebt === null || totals.ownerOutstandingGsubzDebt === undefined ? "Not available" : (gsubzMonitorCurrent ? ownerDebtValue : `Partial · ${ownerDebtValue}`);
    document.getElementById("finance-owner-topups").textContent = totals.ownerGsubzTopups === null || totals.ownerGsubzTopups === undefined ? "Not available" : (gsubzMonitorCurrent ? ownerTopupValue : `Partial · ${ownerTopupValue}`);
    const incomplete = Number(totals.missingProviderCostTransactions || 0);
    const feeMissing = Number(totals.paystackFeeMissingTransactions || 0);
    document.getElementById("finance-coverage").textContent = `Profit uses completed customer sales only, counted once by transaction reference: sale price minus recorded GSubz cost and fees. The owner wallet is shown separately and excluded from customer wallet liability. Owner account purchases are excluded from customer sales; their recorded GSubz costs reduce business profit and are tracked as owner debt since the first balance baseline. Observed money added to GSubz pays down that tracked debt without being treated as revenue or profit. The current Marketplace product records do not have completed checkout payments, so listing prices are not counted as revenue. ${incomplete} transactions lack provider cost and ${feeMissing} older Paystack funding records lack saved fees. ${gsubzCoverageNote} Customer contact details are not returned.`;
    const dailyBody = document.getElementById("finance-daily-history");
    dailyBody.innerHTML = (data.daily || []).map((day) => {
      const expenses = Number(day.providerCost || 0) + Number(day.serviceFees || 0) + Number(day.paystackFees || 0) + Number(day.gsubzFundingFees || 0) + Number(day.referralCommissions || 0);
      const dailyProfit = day.complete ? money(day.netAfterReferralCommissions) : `Partial · ${money(day.knownProfitAfterReferralCommissions)}`;
      return `<tr><td>${escapeHtml(day.date)}</td><td>${escapeHtml(money(day.sales))}</td><td>${escapeHtml(money(day.providerCost))}</td><td>${escapeHtml(money(day.paystackFees))}</td><td>${escapeHtml(money(day.gsubzFundingFees))}</td><td>${escapeHtml(money(day.referralCommissions))}</td><td>${escapeHtml(money(expenses))}${day.complete ? "" : " · partial"}</td><td>${escapeHtml(dailyProfit)}</td></tr>`;
    }).join("") || '<tr><td colspan="8" class="status">No daily business history available.</td></tr>';
    const chartDays = (data.daily || []).slice(0, 7).reverse();
    const chartValues = chartDays.map((day) => Number(day.complete ? day.netAfterReferralCommissions : day.knownProfitAfterReferralCommissions) || 0);
    const chartScale = Math.max(1, ...chartValues.map((value) => Math.abs(value)));
    document.getElementById("finance-profit-chart").innerHTML = chartDays.map((day, index) => {
      const value = chartValues[index];
      const height = Math.max(2, Math.round(Math.abs(value) / chartScale * 100));
      const color = value < 0 ? "#e05260" : "#635bdb";
      return `<div class="finance-profit-day" title="${escapeHtml(day.date)} · ${escapeHtml(money(value))}"><span class="finance-profit-value">${escapeHtml(money(value))}</span><div class="finance-profit-track"><div class="finance-profit-bar" style="height:${height}%;background:${color}"></div></div><span class="finance-profit-date">${escapeHtml(day.date.slice(5))}</span></div>`;
    }).join("") || '<p class="finance-muted">Daily profit records are not available.</p>';
    const planBody = document.getElementById("finance-plan-analysis");
    planBody.innerHTML = (data.planAnalysis || []).map((plan) => {
      const profit = plan.profitComplete ? money(plan.totalProfitAfterReferrals) : `Partial · ${money(plan.knownProfitAfterReferrals)}`;
      return `<tr><td>${escapeHtml(plan.servicePlan)}</td><td>${escapeHtml(money(plan.averageProviderCost))}</td><td>${escapeHtml(money(plan.averageSalePrice))}</td><td>${escapeHtml(profit)}</td><td>${Number(plan.salesCount || 0)}</td></tr>`;
    }).join("") || '<tr><td colspan="5" class="status">No successful customer transactions with saved plan data.</td></tr>';
    document.getElementById("finance-payment-successful").textContent = money(totals.paystackGrossReceived);
    document.getElementById("finance-payment-pending").textContent = settlement.pending?.available ? money(settlement.pending.amount) : "Not available";
    document.getElementById("finance-payment-paid").textContent = settlement.paidOut?.available ? money(settlement.paidOut.amount) : "Not available";
    document.getElementById("finance-payment-fees").textContent = money(totals.paystackFeesRecorded);
    document.getElementById("finance-payment-refunds").textContent = money(totals.refunds);
    document.getElementById("finance-payment-reversals").textContent = money(totals.reversals);
    document.getElementById("finance-payment-funding-reversals").textContent = money(totals.reversedWalletFunding);
    document.getElementById("finance-referrals-paid").textContent = money(totals.referralRewardsPaid);
    document.getElementById("finance-referrals-paid-copy").textContent = money(totals.referralRewardsPaid);
    document.getElementById("finance-referrals-paid-count").textContent = `${Number(totals.referralRewardsPaidCount || 0)} successful record(s)`;
    document.getElementById("finance-referrals-pending").textContent = money(totals.referralRewardsPending);
    document.getElementById("finance-referrals-pending-count").textContent = `${Number(totals.referralRewardsPendingCount || 0)} pending record(s)`;
    document.getElementById("finance-referrals-reversed").textContent = money(totals.referralRewardsReversed);
    document.getElementById("finance-referrals-reversed-count").textContent = `${Number(totals.referralRewardsReversedCount || 0)} reversed record(s)`;
    document.getElementById("finance-fee-history-note").textContent = `Showing ${Math.min(Number(data.feeHistoryTotal || 0), 200)} of ${Number(data.feeHistoryTotal || 0)} saved fee record(s).`;
    renderFinanceFeeHistory(data.feeHistory || []);
    const body = document.getElementById("finance-transactions");
    body.innerHTML = (data.transactions || []).map((item) => {
      const ownerUse = item.classification === "business_account_use", ownerFunding = item.classification === "business_account_funding";
      const type = ownerUse ? "Business account use" : ownerFunding ? "Business account funding" : String(item.type || "").replace(/_/g, " ");
      return `<tr><td>${escapeHtml(financeDate(item.createdAt))}</td><td>${escapeHtml(item.customerName || "Name not available")}</td><td>${escapeHtml(item.servicePlan || type)}</td><td>${escapeHtml(item.reference || "—")}</td><td>${escapeHtml(item.status || "—")}</td><td>${ownerUse || ownerFunding ? "—" : escapeHtml(money(item.saleAmount ?? item.amount))}</td><td>${escapeHtml(money(item.providerCost))}</td><td>${escapeHtml(money(item.profit))}</td></tr>`;
    }).join("") || '<tr><td colspan="8" class="status">No successful transaction records.</td></tr>';
  }

  let feeHistoryFilter = "all";
  function renderFinanceFeeHistory(items) {
    const body = document.getElementById("finance-fee-history");
    if (!body) return;
    const visible = (items || []).filter((item) => feeHistoryFilter === "all" || String(item.type || "").toLowerCase() === feeHistoryFilter);
    body.innerHTML = visible.map((item) => `<tr><td>${escapeHtml(financeDate(item.date))}</td><td>${escapeHtml(item.reference || "Saved fee record")}</td><td>${escapeHtml(item.type || "Recorded")}</td><td>${escapeHtml(money(item.amount))}</td></tr>`).join("") || '<tr><td colspan="4" class="status">No saved fee records for this category.</td></tr>';
  }

  async function loadBusinessFinance() {
    const body = document.getElementById("finance-transactions");
    const alert = document.getElementById("finance-alert");
    body.innerHTML = '<tr><td colspan="8" class="status">Loading finance data…</td></tr>';
    alert.classList.remove("finance-error");
    alert.textContent = "Loading finance data…";
    try {
      const response = await fetch(`/api/marketplace/admin/business-finance?page=${financePage}&limit=100`, { headers: { Authorization: `Bearer ${token()}` }, cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load finance data.");
      window.financeDashboardData = data;
      renderFinanceDashboard(data);
      financePages = Math.max(1, Number(data.pagination?.pages || 1));
      if (financePage > financePages) { financePage = financePages; return loadBusinessFinance(); }
      document.getElementById("finance-page").textContent = `Page ${financePage} of ${financePages} · ${Number(data.pagination?.total || 0)} transaction(s)`;
      document.getElementById("finance-prev").disabled = financePage <= 1;
      document.getElementById("finance-next").disabled = financePage >= financePages;
      document.getElementById("finance-updated").textContent = `Updated ${financeDate(data.updatedAt)} · ${escapeHtml(data.timezone || "Africa/Lagos")}`;
      alert.textContent = "Finance figures loaded from MAMU records and live provider APIs where available.";
    } catch (error) {
      body.innerHTML = '<tr><td colspan="8" class="status error">Finance data could not be loaded.</td></tr>';
      alert.classList.add("finance-error");
      alert.textContent = error.message || "Finance data could not be loaded.";
    }
  }
  document.querySelectorAll("[data-finance-period]").forEach((button) => button.addEventListener("click", () => {
    financePeriod = button.dataset.financePeriod;
    document.querySelectorAll("[data-finance-period]").forEach((item) => item.classList.toggle("active", item === button));
    if (window.financeDashboardData) renderFinanceDashboard(window.financeDashboardData);
  }));
  document.getElementById("finance-reload").addEventListener("click", () => loadBusinessFinance());
  document.getElementById("finance-view-fees").addEventListener("click", () => document.getElementById("finance-fee-dialog").showModal());
  document.getElementById("finance-close-fees").addEventListener("click", () => document.getElementById("finance-fee-dialog").close());
  document.querySelectorAll("[data-fee-filter]").forEach((button) => button.addEventListener("click", () => {
    feeHistoryFilter = button.dataset.feeFilter;
    document.querySelectorAll("[data-fee-filter]").forEach((item) => item.classList.toggle("active", item === button));
    renderFinanceFeeHistory(window.financeDashboardData?.feeHistory || []);
  }));
  document.getElementById("finance-prev").addEventListener("click", () => { if (financePage > 1) { financePage -= 1; loadBusinessFinance(); } });
  document.getElementById("finance-next").addEventListener("click", () => { if (financePage < financePages) { financePage += 1; loadBusinessFinance(); } });

  async function loadPaymentReviews() {
    const panel = document.getElementById("payment-reviews");
    panel.innerHTML = '<div class="status">Loading payment reviews...</div>';
    try {
      const response = await fetch(`/api/payment/admin/reviews?page=${paymentsPage}&limit=20`, { headers: { Authorization: `Bearer ${token()}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load payment reviews.");
      paymentsPages = Math.max(1, Number(data.pages || 1));
      if (paymentsPage > paymentsPages) { paymentsPage = paymentsPages; return loadPaymentReviews(); }
      document.getElementById("payments-page").textContent = `Page ${data.page} of ${paymentsPages} · ${data.total} review(s)`;
      document.getElementById("payments-prev").disabled = paymentsPage <= 1;
      document.getElementById("payments-next").disabled = paymentsPage >= paymentsPages;
      panel.innerHTML = (data.items || []).map((item) => {
        const user = item.user || {};
        const verified = Number(item.verifiedAmount);
        const canApprove = item.status === "pending" && String(item.reason || "").toLowerCase().includes("mismatch") && Number.isFinite(verified);
        return `<article class="application"><div class="application-head"><h2>₦${Number(item.requestedAmount || item.amount).toLocaleString("en-NG", {minimumFractionDigits:2,maximumFractionDigits:2})} requested</h2><span class="badge pending">${escapeHtml(item.status)}</span></div><div class="details"><b>User:</b> ${escapeHtml(user.name || "Unknown")} · ${escapeHtml(user.phone || user.email || "")}<br><b>Reference:</b> ${escapeHtml(item.reference)}<br><b>Reason:</b> ${escapeHtml(item.reason)}<br><b>Paystack status:</b> ${escapeHtml(item.paystackStatus || "Not recorded")}<br><b>Verified amount:</b> ${Number.isFinite(verified) ? `₦${verified.toLocaleString("en-NG", {minimumFractionDigits:2,maximumFractionDigits:2})}` : "Not available"}<br><b>Updated:</b> ${escapeHtml(date(item.updatedAt))}</div>${canApprove ? `<label>Admin review note <input class="review-note" maxlength="500" placeholder="Why is this amount approved?"></label><div class="actions"><button data-payment-approve="${escapeHtml(item.reference)}" data-verified-kobo="${Math.round(verified * 100)}">Credit Paystack verified amount</button></div>` : '<p class="status">Review only. Reversal cases cannot be credited from this screen.</p>'}</article>`;
      }).join("") || '<div class="status">No payment reviews are waiting.</div>';
    } catch (error) { panel.innerHTML = `<div class="status error">${escapeHtml(error.message)}</div>`; }
  }

  async function loadUsers() {
    const userList = document.getElementById("registered-users");
    const query = document.getElementById("user-search").value.trim();
    if (!token()) { userList.innerHTML = '<div class="status error">Sign in to your MAMU account first.</div>'; return; }
    userList.innerHTML = '<div class="status">Loading registered users...</div>';
    try {
      const params = new URLSearchParams({ page:String(usersPage), limit:"25" });
      if (query) params.set("q", query);
      const response = await fetch(`/api/marketplace/admin/users?${params}`, { headers:{ Authorization:`Bearer ${token()}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load registered users.");
      usersPages = Math.max(1, data.pages || 1);
      if (usersPage > usersPages) { usersPage = usersPages; return loadUsers(); }
      document.getElementById("users-total").textContent = data.total;
      document.getElementById("users-page").textContent = `Page ${data.page} of ${usersPages}`;
      document.getElementById("users-prev").disabled = data.page <= 1;
      document.getElementById("users-next").disabled = data.page >= usersPages;
      userList.innerHTML = data.users.length ? data.users.map((user) => {
        const name = String(user.name || "Unnamed user");
        const initial = escapeHtml(name.trim().charAt(0).toUpperCase() || "U");
        const status = String(user.accountStatus || "active");
        const location = [user.city, user.state].filter(Boolean).join(", ") || "Not provided";
        const fields = [
          ["Account ID", user.id], ["Phone", user.phone], ["Email", user.email || "Not provided"],
          ["Username", user.username || "Not set"], ["Location", location],
          ["Wallet balance", "₦" + Number(user.walletBalance || 0).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })],
          ["Phone notifications", user.pushEnabled ? "Enabled on at least one device" : "Not enabled"],
          ["Registered", date(user.registeredAt)], ["Verified", user.isVerified ? "Yes" : "No"],
        ];
        return `<details class="application user-book-entry"><summary class="user-book-summary"><span class="user-book-initial" aria-hidden="true">${initial}</span><span class="user-book-heading"><strong>${escapeHtml(name)}</strong><small>${escapeHtml(user.username || user.phone || "MAMU account")}</small></span><span class="badge ${escapeHtml(status)}">${escapeHtml(status)}</span><span class="user-book-chevron" aria-hidden="true">+</span></summary><div class="user-book-content"><p class="user-book-caption">ACCOUNT DETAILS</p><dl class="user-record">${fields.map(([label, value]) => `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value || "—")}</dd>`).join("")}</dl><div class="actions"><button data-notify-user="true">Send notification</button><button data-recovery-code="true" data-id="${escapeHtml(user.id)}">Generate Recovery Code</button><button class="suspend" data-user-action="${status === "suspended" ? "active" : "suspended"}" data-id="${escapeHtml(user.id)}">${status === "suspended" ? "Restore account" : "Suspend account"}</button><button class="reject" data-user-action="delete" data-id="${escapeHtml(user.id)}">Delete permanently</button><button data-user-history="true">View History</button></div><section class="history user-transaction-history" data-history-panel hidden aria-live="polite"></section></div></details>`;
      }).join("") : '<div class="status">No registered users found.</div>';
      if (data.users.length) {
        userList.querySelectorAll(".user-book-entry").forEach((entry, index) => {
          const user = data.users[index];
          entry.dataset.userId = user.id;
          entry.dataset.userName = user.name || "Unnamed user";
          const wallet = document.createElement("span");
          wallet.className = "user-wallet-tag";
          wallet.textContent = "₦" + Number(user.walletBalance || 0).toLocaleString("en-NG", { maximumFractionDigits: 0 });
          entry.querySelector(".user-book-summary .badge")?.after(wallet);
        });
      }
    } catch (error) { userList.innerHTML = `<div class="status error">${escapeHtml(error.message)}</div>`; }
  }

  async function loadUserHistory(card, page = 1, append = false) {
    const panel = card.querySelector("[data-history-panel]");
    const params = new URLSearchParams({ page: String(page), limit: "25" });
    if (!append) panel.innerHTML = '<p class="status">Loading transaction history...</p>';
    try {
      const response = await fetch(`/api/marketplace/admin/users/${encodeURIComponent(card.dataset.userId)}/transactions?${params}`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load transaction history.");

      const rows = (data.transactions || []).map((item) => {
        const status = String(item.status || "unknown").toLowerCase();
        const statusClass = status.replace(/[^a-z0-9_-]/g, "");
        const providerStatus = item.providerStatus
          ? `<p class="user-history-provider">Provider status: ${escapeHtml(item.providerStatus)}</p>`
          : "";
        const type = String(item.type || "transaction").replace(/_/g, " ");
        const amount = Number(item.amount || 0).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return `<article class="user-history-item"><div class="user-history-top"><strong>${escapeHtml(type)}</strong><span class="badge transaction-status-${statusClass}">${escapeHtml(status)}</span></div><p>₦${amount} · ${escapeHtml(date(item.createdAt))}</p><p>Reference: ${escapeHtml(item.reference || "—")}</p>${item.description ? `<p>${escapeHtml(item.description)}</p>` : ""}${providerStatus}</article>`;
      }).join("") || '<p class="status">No transactions found for this user.</p>';

      let list = panel.querySelector(".user-history-list");
      if (append && list) {
        list.insertAdjacentHTML("beforeend", rows);
      } else {
        panel.innerHTML = `<h3>Transaction history (${Number(data.total || 0)})</h3><div class="user-history-list">${rows}</div>`;
      }
      panel.querySelector("[data-history-more]")?.remove();
      if (Number(data.page) < Number(data.pages)) {
        const more = document.createElement("button");
        more.type = "button";
        more.className = "user-history-more";
        more.dataset.historyMore = String(Number(data.page) + 1);
        more.textContent = "Load older transactions";
        panel.append(more);
      }
      panel.dataset.loaded = "true";
    } catch (error) {
      if (!append) panel.innerHTML = `<p class="status error">${escapeHtml(error.message)}</p>`;
      else {
        const more = panel.querySelector("[data-history-more]");
        if (more) { more.disabled = false; more.textContent = "Retry loading older transactions"; }
      }
    }
  }

  async function loadApplications() {
    if (!token()) { list.innerHTML = '<div class="status error">Sign in to your MAMU account first. <a href="/login.html">Login</a></div>'; return; }
    list.innerHTML = '<div class="status">Loading business applications...</div>';
    try {
      const response = await fetch("/api/marketplace/admin/seller-applications?status=all", { headers:{ Authorization:`Bearer ${token()}` } });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load applications.");
      allApplications = data.sellers || [];
      document.getElementById("count-all").textContent = allApplications.length;
      document.getElementById("count-pending").textContent = allApplications.filter((x) => x.status === "pending").length;
      document.getElementById("count-approved").textContent = allApplications.filter((x) => x.status === "approved").length;
      document.getElementById("count-rejected").textContent = allApplications.filter((x) => x.status === "rejected").length;
      renderApplications();
    } catch (error) { list.innerHTML = `<div class="status error">${escapeHtml(error.message)}<br>Make sure this account is configured as the marketplace admin.</div>`; }
  }

  function renderApplications() {
    const filter = document.getElementById("status-filter").value;
    const applications = filter === "all" ? allApplications : allApplications.filter((x) => x.status === filter);
    if (!applications.length) { list.innerHTML = '<div class="status">No applications found for this filter.</div>'; return; }
    list.innerHTML = applications.map((item) => {
      const submissions = (item.applicationHistory || []).map((entry) => `<p>Submitted ${escapeHtml(date(entry.submittedAt))}: ${escapeHtml(entry.businessName)} · ${escapeHtml(entry.city)}, ${escapeHtml(entry.state)}</p>`).join("");
      const reviews = (item.reviewHistory || []).map((entry) => `<p>${escapeHtml(entry.status)} · ${escapeHtml(date(entry.reviewedAt))}${entry.reviewNote ? ` — ${escapeHtml(entry.reviewNote)}` : ""}</p>`).join("");
      const noteField = item.status === "pending" ? `<textarea class="review-note" rows="2" maxlength="500" placeholder="Review note (optional)"></textarea>` : "";
      const controls = `${noteField}<div class="actions">${item.status === "pending" ? `<button data-review="approved" data-id="${escapeHtml(item.id)}">Approve business</button><button class="reject" data-review="rejected" data-id="${escapeHtml(item.id)}">Reject</button>` : item.status === "suspended" || item.status === "rejected" ? `<button data-review="approved" data-id="${escapeHtml(item.id)}">Restore business</button>` : `<button class="suspend" data-review="suspended" data-id="${escapeHtml(item.id)}">Suspend business</button>`}<button class="reject" data-business-delete="${escapeHtml(item.id)}">Delete permanently</button></div>`;
      return `<article class="application"><div class="application-head"><h2>${escapeHtml(item.businessName)}</h2><span class="badge ${escapeHtml(item.status)}">${escapeHtml(item.status)}</span></div><div class="details"><b>Business contact:</b> ${escapeHtml(item.phone)}<br><b>Address:</b> ${escapeHtml(item.address)}, ${escapeHtml(item.city)}, ${escapeHtml(item.state)}<br><b>Latest request:</b> ${escapeHtml(date(item.updatedAt || item.createdAt))}${item.reviewNote ? `<br><b>Latest note:</b> ${escapeHtml(item.reviewNote)}` : ""}</div>${controls}<div class="history"><h3>Application history</h3>${submissions || `<p>First application submitted ${escapeHtml(date(item.createdAt))}</p>`}</div><div class="history"><h3>Review history</h3>${reviews || "<p>No decisions recorded yet.</p>"}</div></article>`;
    }).join("");
  }

  function showAdminPanel(name) {
    document.querySelector(".admin-wrap")?.classList.toggle("finance-wide", name === "finance");
    document.querySelectorAll("[data-admin-panel]").forEach((panel) => { panel.hidden = panel.dataset.adminPanel !== name; });
    document.querySelectorAll("[data-admin-tab]").forEach((tab) => {
      const active = tab.dataset.adminTab === name;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-current", active ? "page" : "false");
    });
  }

  document.querySelectorAll("[data-admin-tab]").forEach((tab) => tab.addEventListener("click", () => { showAdminPanel(tab.dataset.adminTab); if (tab.dataset.adminTab === "finance") loadBusinessFinance(); }));
  const audienceSelect = document.getElementById("notification-audience");
  audienceSelect.addEventListener("change", () => {
    const oneUser = audienceSelect.value === "user";
    document.getElementById("notification-user-target").hidden = !oneUser;
    if (!oneUser) {
      document.getElementById("notification-user-id").value = "";
      document.getElementById("notification-user-label").textContent = "Choose a user from the Users section";
    }
  });

  document.getElementById("adminNotificationForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const sendButton = document.getElementById("notification-send");
    const status = document.getElementById("notification-status");
    const audience = audienceSelect.value;
    const userId = document.getElementById("notification-user-id").value;
    if (audience === "user" && !userId) {
      status.textContent = "Choose a user first from the Users section.";
      status.classList.add("error");
      return;
    }
    sendButton.disabled = true;
    sendButton.textContent = "Sending...";
    status.classList.remove("error");
    status.textContent = "Saving the message to user accounts...";
    try {
      const response = await fetch("/api/marketplace/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
        body: JSON.stringify({
          audience,
          userId: audience === "user" ? userId : undefined,
          title: document.getElementById("notification-title").value.trim(),
          body: document.getElementById("notification-body").value.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not send notification.");
      status.textContent = "Saved in " + data.savedTo + " user accounts. Phone push delivered to " + data.delivered + " of " + data.devices + " enabled devices.";
      document.getElementById("notification-title").value = "";
      document.getElementById("notification-body").value = "";
    } catch (error) {
      status.textContent = error.message;
      status.classList.add("error");
    } finally {
      sendButton.disabled = false;
      sendButton.textContent = "Send notification";
    }
  });

  document.getElementById("registered-users").addEventListener("click", async (event) => {
    const historyButton = event.target.closest("button[data-user-history]");
    if (historyButton) {
      const card = historyButton.closest(".user-book-entry");
      const panel = card.querySelector("[data-history-panel]");
      panel.hidden = !panel.hidden;
      historyButton.textContent = panel.hidden ? "View History" : "Hide History";
      if (!panel.hidden && panel.dataset.loaded !== "true") {
        historyButton.disabled = true;
        await loadUserHistory(card);
        historyButton.disabled = false;
      }
      return;
    }
    const historyMore = event.target.closest("button[data-history-more]");
    if (historyMore) {
      const card = historyMore.closest(".user-book-entry");
      const page = Number(historyMore.dataset.historyMore);
      historyMore.disabled = true;
      historyMore.textContent = "Loading...";
      await loadUserHistory(card, page, true);
      return;
    }
    const notifyButton = event.target.closest("button[data-notify-user]");
    if (notifyButton) {
      const entry = notifyButton.closest(".user-book-entry");
      audienceSelect.value = "user";
      document.getElementById("notification-user-target").hidden = false;
      document.getElementById("notification-user-id").value = entry.dataset.userId;
      document.getElementById("notification-user-label").textContent = entry.dataset.userName;
      showAdminPanel("notifications");
      document.getElementById("notification-title").focus();
      return;
    }
    const recoveryButton = event.target.closest("button[data-recovery-code]");
    if (recoveryButton) {
      const card = recoveryButton.closest(".application");
      const name = card?.querySelector(".user-book-heading strong")?.textContent || card?.querySelector("h2")?.textContent || "this user";

      if (!window.confirm("Have you independently verified " + name + " through the registered contact before generating a recovery code?")) return;

      recoveryButton.disabled = true;
      recoveryButton.textContent = "Generating...";

      try {
        const response = await fetch(
          "/api/marketplace/admin/users/" + encodeURIComponent(recoveryButton.dataset.id) + "/recovery-code",
          { method: "POST", headers: { Authorization: "Bearer " + token() } }
        );
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not generate recovery code.");
        }

        window.alert(
          "Recovery code for " + name + ":\n\n" + data.code +
          "\n\nThis code expires in 10 minutes and can only be used once. Send it privately to the verified account owner."
        );
        recoveryButton.textContent = "Generate Recovery Code";
      } catch (error) {
        window.alert(error.message);
        recoveryButton.textContent = "Retry Recovery Code";
      } finally {
        recoveryButton.disabled = false;
      }
      return;
    }

    const button = event.target.closest("button[data-user-action]"); if (!button) return;
    const action = button.dataset.userAction;
    const card = button.closest(".application");
    const name = card?.querySelector(".user-book-heading strong")?.textContent || card?.querySelector("h2")?.textContent || "this user";
    if (action === "delete" && !window.confirm(`Permanently delete ${name}'s account and marketplace content?`)) return;
    if (action === "suspended" && !window.confirm(`Suspend ${name}'s account?`)) return;
    button.disabled = true;
    try {
      const response = action === "delete"
        ? await fetch(`/api/marketplace/admin/users/${encodeURIComponent(button.dataset.id)}`, { method:"DELETE", headers:{ Authorization:`Bearer ${token()}` } })
        : await fetch(`/api/marketplace/admin/users/${encodeURIComponent(button.dataset.id)}`, { method:"PATCH", headers:{ "Content-Type":"application/json", Authorization:`Bearer ${token()}` }, body:JSON.stringify({ accountStatus:action }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.message || "Could not update user account.");
      await loadUsers();
    } catch (error) { button.disabled = false; window.alert(error.message); }
  });

  document.getElementById("reload").addEventListener("click", loadApplications);
  document.getElementById("users-reload").addEventListener("click", loadUsers);
  document.getElementById("payments-reload").addEventListener("click", loadPaymentReviews);
  document.getElementById("payments-prev").addEventListener("click", () => { if (paymentsPage > 1) { paymentsPage--; loadPaymentReviews(); } });
  document.getElementById("payments-next").addEventListener("click", () => { if (paymentsPage < paymentsPages) { paymentsPage++; loadPaymentReviews(); } });
  document.getElementById("payment-reviews").addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-payment-approve]");
    if (!button) return;
    const card = button.closest(".application");
    const reference = button.dataset.paymentApprove;
    if (!window.confirm(`Paystack verification will be fetched again. Credit only the exact Paystack verified amount for ${reference}?`)) return;
    button.disabled = true;
    try {
      const response = await fetch(`/api/payment/admin/reviews/${encodeURIComponent(reference)}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
        body: JSON.stringify({ verifiedAmountKobo: Number(button.dataset.verifiedKobo), note: card.querySelector(".review-note")?.value || "" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not approve payment review.");
      await loadPaymentReviews();
      window.alert(`Credited ₦${Number(data.amount || 0).toLocaleString("en-NG", {minimumFractionDigits:2,maximumFractionDigits:2})}.`);
    } catch (error) { button.disabled = false; window.alert(error.message); }
  });
  document.getElementById("users-prev").addEventListener("click", () => { if (usersPage > 1) { usersPage--; loadUsers(); } });
  document.getElementById("users-next").addEventListener("click", () => { if (usersPage < usersPages) { usersPage++; loadUsers(); } });
  document.getElementById("user-search").addEventListener("input", () => { clearTimeout(usersSearchTimer); usersSearchTimer = setTimeout(() => { usersPage = 1; loadUsers(); }, 300); });
  document.getElementById("status-filter").addEventListener("change", renderApplications);
  list.addEventListener("click", async (event) => {
    const deleteButton = event.target.closest("button[data-business-delete]");
    if (deleteButton) {
      const card = deleteButton.closest(".application");
      const name = card?.querySelector("h2")?.textContent || "this business";
      if (!window.confirm(`Permanently delete ${name} and all its products and media?`)) return;
      deleteButton.disabled = true;
      try {
        const response = await fetch(`/api/marketplace/admin/seller-applications/${encodeURIComponent(deleteButton.dataset.businessDelete)}`, { method:"DELETE", headers:{ Authorization:`Bearer ${token()}` } });
        const data = await response.json(); if (!response.ok) throw new Error(data.message || "Could not delete business.");
        await loadApplications();
      } catch (error) { deleteButton.disabled = false; window.alert(error.message); }
      return;
    }
    const button = event.target.closest("button[data-review]"); if (!button) return;
    const card = button.closest(".application");
    const reviewNote = card.querySelector(".review-note")?.value || "";
    button.disabled = true; button.textContent = "Saving...";
    try {
      const response = await fetch(`/api/marketplace/admin/seller-applications/${encodeURIComponent(button.dataset.id)}`, { method:"PATCH", headers:{ "Content-Type":"application/json", Authorization:`Bearer ${token()}` }, body:JSON.stringify({ status:button.dataset.review, reviewNote }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.message || "Could not update application.");
      await loadApplications();
    } catch (error) { button.disabled = false; button.textContent = "Retry"; window.alert(error.message); }
  });
  async function initializeAdminPanel() {
    if (!token()) { window.location.replace("/index.html"); return; }
    try {
      const response = await fetch("/api/marketplace/admin/seller-applications?status=all", { headers:{ Authorization:`Bearer ${token()}` } });
      if (!response.ok) { window.location.replace("/index.html"); return; }
      const data = await response.json();
      allApplications = data.sellers || [];
      document.querySelector(".admin-wrap").hidden = false;
      renderApplications();
      await loadUsers();
      await loadPaymentReviews();
      window.setInterval(() => { if (!document.hidden) loadUsers(); }, 30000);
    } catch (_) {
      window.location.replace("/index.html");
    }
  }
  initializeAdminPanel();
})();
