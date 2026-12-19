function providerCostFromResponse(response) {
  for (const value of [response?.amountPaid, response?.content?.amountPaid, response?.data?.amountPaid]) {
    if (value !== undefined && value !== null && value !== "" && Number.isFinite(Number(value))) return Number(value);
  }
  return null;
}

function createFinanceSnapshot({ saleAmount, providerResponse, fallbackProviderCost = null, fallbackProviderCostSource = "provider_price_at_purchase" }) {
  const actual = providerCostFromResponse(providerResponse);
  const fallback = fallbackProviderCost !== null && fallbackProviderCost !== undefined && Number.isFinite(Number(fallbackProviderCost))
    ? Number(fallbackProviderCost) : null;
  return {
    saleAmount: Number(saleAmount),
    providerCost: actual ?? fallback,
    providerCostSource: actual !== null ? "gsubz_amountPaid" : fallback !== null ? fallbackProviderCostSource : null,
    feeAmount: 0,
    feeSource: "no_separate_service_fee_recorded",
    capturedAt: new Date(),
  };
}

module.exports = { providerCostFromResponse, createFinanceSnapshot };
