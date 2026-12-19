const isGsubzReversal = (result) => {
  const status = String(
    result?.status || result?.content?.status || result?.transaction?.status || ""
  ).trim().toLowerCase();
  const description = [
    result?.description,
    result?.api_response,
    result?.content?.description,
    result?.content?.api_response,
    result?.transaction?.description,
  ].filter(Boolean).join(" ").toLowerCase();
  const changeType = String(result?.change?.type || result?.data?.change?.type || "").toUpperCase();
  return changeType === "REFUNDED" ||
    ["reversed", "refunded", "transaction_reversed", "transaction_refunded"].includes(status) ||
    /transaction[_ ]reversed|transaction[_ ]refunded|\breversed\b|\brefunded\b/.test(description);
};

module.exports = { isGsubzReversal };
