const crypto = require("crypto");
const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");
const User = require("../models/User");
const Order = require("../models/Order");

const safeEqual = (left, right) => {
  const a = Buffer.from(String(left || ""));
  const b = Buffer.from(String(right || ""));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

const gsubzWebhook = async (req, res) => {
  const secret = process.env.GSUBZ_WEBHOOK_SECRET;
  const timestamp = String(req.headers["x-gsubz-timestamp"] || "");
  const supplied = String(req.headers["x-gsubz-signature"] || "");
  if (!secret || !/^\d{9,12}$/.test(timestamp) || !req.rawBody || !supplied.startsWith("sha256=")) {
    return res.status(401).json({ success: false });
  }

  const expected = `sha256=${crypto.createHmac("sha256", secret).update(`${timestamp}.`).update(req.rawBody).digest("hex")}`;
  if (!safeEqual(supplied, expected)) return res.status(401).json({ success: false });

  const event = req.body || {};
  const isGameEvent = event.event === "games.order.updated";
  if (event.event !== "transaction.updated" && !isGameEvent) return res.status(200).json({ success: true, ignored: true });
  const providerTransaction = isGameEvent ? (event.data?.order || {}) : (event.data?.transaction || {});
  const requestID = String(providerTransaction.requestID || "").trim();
  const status = String(isGameEvent ? providerTransaction.orderStatus || "" : providerTransaction.status || "").toLowerCase();
  const changeType = String(event.data?.change?.type || "").toUpperCase();
  const finalStatus = isGameEvent
    ? status === "completed" ? "successful" : status === "refunded" ? "reversed" : ""
    : changeType === "REFUNDED" || ["reversed", "refunded", "transaction_reversed", "transaction_refunded"].includes(status) || /transaction_reversed|transaction_refunded/i.test(String(providerTransaction.description || ""))
      ? "reversed"
      : ["successful", "success"].includes(status) ? "successful" : ["failed", "fail"].includes(status) ? "failed" : "";
  if (!requestID || !finalStatus) return res.status(200).json({ success: true, ignored: true });

  const transaction = await Transaction.findOne({ reference: requestID, type: { $in: ["data_purchase", "airtime_purchase", "bill_payment", "gsubz_purchase"] } });
  if (!transaction) return res.status(200).json({ success: true, ignored: true });

  const eventAt = new Date(event.createdAt || Date.now());
  if (!Number.isFinite(eventAt.getTime())) return res.status(400).json({ success: false });
  const oldEventAt = transaction.metadata?.gsubzEventAt ? new Date(transaction.metadata.gsubzEventAt) : null;
  if (oldEventAt && oldEventAt > eventAt) return res.status(200).json({ success: true, stale: true });
  if (event.eventId && transaction.metadata?.gsubzEventId === String(event.eventId)) {
    return res.status(200).json({ success: true, duplicate: true });
  }
  const isRefund = changeType === "REFUNDED" || finalStatus === "reversed";
  if (isGameEvent && transaction.metadata?.category !== "games") return res.status(200).json({ success: true, ignored: true });
  if (transaction.status !== "pending" && !(isRefund && transaction.status === "successful" && ["failed", "reversed"].includes(finalStatus))) {
    return res.status(200).json({ success: true, duplicate: true });
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const allowedStatuses = isRefund ? ["pending", "successful"] : ["pending"];
      const current = await Transaction.findOne({ _id: transaction._id, status: { $in: allowedStatuses } }).session(session);
      if (!current || (isRefund && current.status === "successful" && !["failed", "reversed"].includes(finalStatus))) return;
      current.status = finalStatus;
      current.metadata = {
        ...(current.metadata || {}),
        providerStatus: status,
        providerResponse: providerTransaction,
        gsubzEventAt: eventAt,
        gsubzEventId: String(event.eventId || req.headers["x-gsubz-delivery"] || ""),
        statusCheckedAt: new Date(),
      };
      await current.save({ session });
      if (finalStatus === "failed" || finalStatus === "reversed") {
        const user = await User.findByIdAndUpdate(current.user, { $inc: { walletBalance: Number(current.amount) } }, { new: true, session });
        if (!user) throw new Error("Wallet owner not found for GSUBZ refund");
      }
      if (current.metadata?.orderId) {
        await Order.findByIdAndUpdate(current.metadata.orderId, { $set: { status: finalStatus, providerResponse: providerTransaction } }, { session });
      }
    });
  } catch (error) {
    console.error("GSUBZ webhook reconciliation error:", error.message);
    return res.status(500).json({ success: false });
  } finally {
    await session.endSession();
  }
  return res.status(200).json({ success: true });
};

module.exports = { gsubzWebhook };
