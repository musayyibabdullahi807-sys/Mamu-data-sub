const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const User = require("../models/User");
const Order = require("../models/Order");
const { getTransactionStatus, getEsimOrders, getRechargePinOrders } = require("./gsubzService");
const { isGsubzReversal } = require("./gsubzStatus");
const { createFinanceSnapshot } = require("./financeSnapshot");
const { isOwnerAccount } = require("./ownerAccount");

const normalizeProviderStatus = (result) => String(
  result?.status || result?.content?.status || result?.transaction?.status || ""
).trim().toLowerCase();

const reconcileGsubzTransaction = async (transaction) => {
  const current = transaction?._id ? transaction : await Transaction.findById(transaction);
  if (!current) return { status: "missing" };
  if (!["pending", "successful"].includes(current.status)) return { status: current.status };
  const category = String(current.metadata?.category || "").toLowerCase();
  if (category === "games") return { status: current.status, unsupported: true };
  if (!["data_purchase", "airtime_purchase", "bill_payment", "gsubz_purchase"].includes(current.type)) {
    return { status: current.status, unsupported: true };
  }

  const requestID = current.metadata?.requestID || current.reference;
  let providerResponse;
  try {
    if (category === "esim") {
      const result = await getEsimOrders(requestID);
      const order = (result.orders || [])[0];
      if (!order) return { status: "pending", providerResponse: result };
      providerResponse = order;
    } else if (category === "recharge") {
      if (!current.metadata?.historySnapshotComplete) return { status: "pending", unsupported: true };
      const history = await getRechargePinOrders();
      const knownIds = new Set(current.metadata?.knownOrderIds || []);
      const relatedTransactions = await Transaction.find({
        _id: { $ne: current._id },
        type: "gsubz_purchase",
        "metadata.category": "recharge",
        "metadata.network": current.metadata?.network,
        "metadata.value": current.metadata?.value,
        "metadata.count": current.metadata?.count,
      }).select("status metadata.providerResponse").sort({ createdAt: -1 }).limit(25).lean();
      for (const related of relatedTransactions) {
        const matchedId = related.metadata?.providerResponse?.id || related.metadata?.providerResponse?.order_id;
        if (matchedId) knownIds.add(String(matchedId));
        else if (related.status === "pending") return { status: "pending", ambiguous: true };
      }
      const createdAtSeconds = Math.floor(new Date(current.createdAt).getTime() / 1000) - 2;
      const candidateOrders = (history.orders || []).filter((order) =>
        !knownIds.has(String(order.id || order.order_id || "")) &&
        String(order.network || "").toLowerCase() === String(current.metadata?.network || "").toLowerCase() &&
        Number(order.value) === Number(current.metadata?.value) &&
        Number(order.requested) === Number(current.metadata?.count) &&
        Number(order.timestamp) >= createdAtSeconds
      );
      if (candidateOrders.length !== 1) return { status: "pending", ambiguous: candidateOrders.length > 1 };
      providerResponse = candidateOrders[0];
    } else {
      providerResponse = await getTransactionStatus(requestID);
    }
  } catch (error) {
    return { status: "pending", checkError: error.response?.data?.message || error.message };
  }
  const providerStatus = category === "esim"
    ? String(providerResponse.esimStatus || "").toLowerCase()
    : category === "recharge"
      ? String(providerResponse.status || "").toLowerCase()
      : normalizeProviderStatus(providerResponse);
  const delivered = Number(providerResponse?.delivered || 0);
  const requested = Number(providerResponse?.requested || current.metadata?.count || 0);
  const rechargePartialRefund = category === "recharge" && providerStatus === "partial" && delivered > 0 && requested > delivered
    ? (requested - delivered) * Number(current.metadata?.value || 0)
    : 0;
  const isRechargeSuccess = category === "recharge" && (providerStatus === "success" || (providerStatus === "partial" && delivered > 0));
  const finalStatus = isGsubzReversal(providerResponse)
    ? "reversed"
    : (category === "esim" ? providerStatus === "active" : category === "recharge" ? isRechargeSuccess : ["successful", "success", "transaction_successful"].includes(providerStatus))
      ? "successful"
      : (category === "esim" ? ["failed", "refunded"].includes(providerStatus) : category === "recharge" ? providerStatus === "failed" : ["failed", "fail", "transaction_failed", "transaction_fail", "declined", "transaction_declined"].includes(providerStatus))
        ? "failed"
        : "pending";
  if (finalStatus === "pending" || (current.status === "successful" && finalStatus !== "reversed")) {
    return { status: current.status === "successful" ? "successful" : "pending", providerResponse };
  }

  const session = await mongoose.startSession();
  let changed = false;
  let walletBalance;
  try {
    await session.withTransaction(async () => {
      const allowedStatuses = finalStatus === "reversed" ? ["pending", "successful"] : ["pending"];
      const latest = await Transaction.findOne({ _id: current._id, status: { $in: allowedStatuses } }).session(session);
      if (!latest) return;
      latest.status = finalStatus;
      if (category === "recharge" && providerStatus === "partial" && rechargePartialRefund > 0) {
        latest.amount = Math.max(0, Number(latest.amount) - rechargePartialRefund);
      }
      latest.metadata = {
        ...(latest.metadata || {}),
        providerStatus,
        providerResponse,
        finance: {
          ...(latest.metadata?.finance || {}),
          ...createFinanceSnapshot({ saleAmount: latest.amount, providerResponse, fallbackProviderCost: latest.metadata?.finance?.providerCost }),
          ...(["failed", "reversed"].includes(finalStatus) ? { refundedAmount: isOwnerAccount(latest.user) ? 0 : Number(current.amount) } : {}),
        },
        statusCheckedAt: new Date(),
      };
      await latest.save({ session });
      changed = true;

      const refundAmount = ["failed", "reversed"].includes(finalStatus) ? Number(current.amount) : rechargePartialRefund;
      if (refundAmount > 0 && !isOwnerAccount(latest.user)) {
        const user = await User.findByIdAndUpdate(
          latest.user,
          { $inc: { walletBalance: refundAmount } },
          { new: true, session }
        );
        if (!user) throw new Error("Wallet owner not found while refunding failed purchase");
        walletBalance = user.walletBalance;
      }

      const orderId = latest.metadata?.orderId;
      if (orderId) {
        await Order.findByIdAndUpdate(orderId, {
          $set: {
            status: finalStatus,
            providerResponse,
            ...(providerResponse?.content?.transactionID || providerResponse?.transactionID
              ? { providerReference: String(providerResponse.content?.transactionID || providerResponse.transactionID) }
              : {}),
          },
        }, { session });
      }
    });
  } finally {
    await session.endSession();
  }

  const updated = await Transaction.findById(current._id).lean();
  return { status: updated?.status || finalStatus, changed, walletBalance, refundedAmount: ["failed", "reversed"].includes(finalStatus) ? Number(current.amount) : rechargePartialRefund, transaction: updated, providerResponse };
};

module.exports = { reconcileGsubzTransaction };
