const axios = require("axios");
const crypto = require("crypto");
const mongoose = require("mongoose");

const User = require("../models/User");
const Transaction = require("../models/Transaction");

const initializePayment = async (req, res) => {
  let transaction;
  try {
    const { amount, method } = req.body;
    const numericAmount = Number(amount);
    if (method && method !== "opay") {
      return res.status(400).json({ success: false, message: "Unsupported hosted payment method." });
    }

    if (!req.user.email) {
      return res.status(400).json({
        success: false,
        message: "Please add your email before funding your wallet",
      });
    }

    if (!Number.isFinite(numericAmount) || numericAmount < 100) {
      return res.status(400).json({
        success: false,
        message: "Minimum funding amount is 100",
      });
    }

    const finalAmount = Math.round(numericAmount * 100);
    const amountInNaira = finalAmount / 100;
    const reference = `mamu-${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
    transaction = new Transaction({
      user: req.user._id,
      type: "wallet_funding",
      amount: amountInNaira,
      status: "pending",
      reference,
      description: "Wallet funding via Paystack",
      metadata: {
        paystackReference: reference,
        paymentFlow: "hosted_checkout",
        ...(method ? { selectedPaymentMethod: method } : {}),
      },
    });
    await transaction.save();

    const response = await axios.post(
      "https://api.paystack.co/transaction/initialize",
      {
        email: req.user.email,
        amount: finalAmount,
        currency: "NGN",
        reference,
        ...(method === "opay" ? { channels: ["bank"] } : {}),
        callback_url: (() => {
          const forwardedProto = req.get("x-forwarded-proto");
          const forwardedHost = req.get("x-forwarded-host");
          const protocol = (forwardedProto || req.protocol).split(",")[0].trim();
          const host = (forwardedHost || req.get("host")).split(",")[0].trim();
          const appUrl = process.env.APP_URL || `${protocol}://${host}`;
          return `${appUrl}/?payment=callback`;
        })(),
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const paymentData = response.data?.data;
    if (!paymentData?.authorization_url || paymentData.reference !== reference) {
      await Transaction.updateOne(
        { _id: transaction._id, status: "pending" },
        { $set: { "metadata.initializationError": "Paystack did not return a valid checkout URL" } }
      );
      return res.status(502).json({
        success: false,
        message: "Paystack did not return a valid checkout URL. Please try again.",
      });
    }

    await Transaction.updateOne(
      { _id: transaction._id, status: "pending" },
      { $set: { "metadata.authorizationUrl": paymentData.authorization_url } }
    );

    return res.status(200).json({
      success: true,
      message: "Paystack Pay with Bank is ready",
      reference,
      authorizationUrl: paymentData.authorization_url,
      transactionId: transaction._id,
      transactionStatus: transaction.status,
    });
  } catch (error) {
    console.error(
      "Payment initialization error:",
      error.response?.data || error.message
    );

    if (transaction && transaction.status === "pending") {
      await Transaction.updateOne(
        { _id: transaction._id, status: "pending" },
        { $set: { "metadata.initializationError": "Paystack checkout initialization failed" } }
      ).catch(() => {});
    }
    return res.status(502).json({
      success: false,
      message: error.response?.data?.message || "Unable to start Paystack checkout. Please try again.",
    });
  }
};

const initializeBankTransfer = async (req, res) => {
  let transaction;
  try {
    const numericAmount = Number(req.body.amount);
    if (!req.user.email) {
      return res.status(400).json({ success: false, message: "Please add your email before funding your wallet." });
    }
    if (!Number.isFinite(numericAmount) || numericAmount < 100) {
      return res.status(400).json({ success: false, message: "Minimum funding amount is ₦100." });
    }

    const amountInKobo = Math.round(numericAmount * 100);
    const amountInNaira = amountInKobo / 100;
    const reference = `mamu-${Date.now()}-${crypto.randomBytes(8).toString("hex")}`;
    const requestedExpiry = new Date(Date.now() + 20 * 60 * 1000).toISOString();
    transaction = new Transaction({
      user: req.user._id,
      type: "wallet_funding",
      amount: amountInNaira,
      status: "pending",
      reference,
      description: "Wallet funding via Paystack bank transfer",
      metadata: {
        paystackReference: reference,
        paymentFlow: "bank_transfer_charge",
        requestedAccountExpiresAt: requestedExpiry,
      },
    });
    await transaction.save();

    const response = await axios.post(
      "https://api.paystack.co/charge",
      {
        email: req.user.email,
        amount: amountInKobo,
        currency: "NGN",
        reference,
        bank_transfer: { account_expires_at: requestedExpiry },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const payment = response.data?.data;
    const accountNumber = payment?.account_number;
    const bankName = payment?.bank?.name || payment?.bank_name;
    const accountName = payment?.account_name || "";
    const accountExpiresAt = payment?.account_expires_at || null;
    if (
      !payment ||
      payment.reference !== reference ||
      payment.status !== "pending_bank_transfer" ||
      !accountNumber ||
      !bankName ||
      (accountExpiresAt && !Number.isFinite(Date.parse(accountExpiresAt)))
    ) {
      await Transaction.updateOne(
        { _id: transaction._id, status: "pending" },
        { $set: { "metadata.initializationError": "Paystack did not return a valid bank transfer account" } }
      );
      return res.status(502).json({
        success: false,
        message: "Paystack did not return valid transfer account details. Please try again later.",
      });
    }

    await Transaction.updateOne(
      { _id: transaction._id, status: "pending" },
      {
        $set: {
          "metadata.accountNumber": String(accountNumber),
          "metadata.accountName": accountName,
          "metadata.bankName": bankName,
          "metadata.accountExpiresAt": accountExpiresAt,
        },
      }
    );

    return res.status(200).json({
      success: true,
      reference,
      transfer: {
        bankName,
        accountName,
        accountNumber: String(accountNumber),
        amount: amountInNaira,
        accountExpiresAt,
      },
      paymentStatus: payment.status,
    });
  } catch (error) {
    console.error("Paystack bank transfer initialization error:", error.response?.data || error.message);
    if (transaction && transaction.status === "pending") {
      await Transaction.updateOne(
        { _id: transaction._id, status: "pending" },
        { $set: { "metadata.initializationError": "Paystack bank transfer initialization failed" } }
      ).catch(() => {});
    }
    return res.status(502).json({
      success: false,
      message: error.response?.data?.message || "Unable to generate a Paystack transfer account. Please try again.",
    });
  }
};


const fetchPaystackPayment = async (transaction) => {
  const isBankTransfer =
    transaction.metadata?.paymentFlow === "bank_transfer_charge";

  const endpoint = isBankTransfer
    ? `https://api.paystack.co/charge/${encodeURIComponent(transaction.reference)}`
    : `https://api.paystack.co/transaction/verify/${encodeURIComponent(transaction.reference)}`;

  const response = await axios.get(endpoint, {
    timeout: 7000,
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    },
  });

  const payment = response.data?.data;

  if (!payment || payment.reference !== transaction.reference) {
    throw new Error("Paystack verification returned an invalid reference");
  }

  return payment;
};

const isBankTransferCreditPending = (transaction, payment) => {
  if (transaction.metadata?.paymentFlow !== "bank_transfer_charge") {
    return false;
  }

  const status = String(payment?.status || "").toLowerCase();
  const message = String(payment?.message || "").toLowerCase();

  return (
    ["pending_bank_transfer", "pending", "ongoing", "processing"].includes(status) ||
    /awaiting transfer|awaiting bank transfer|transfer credit request pending|pending bank transfer/i.test(message)
  );
};

const isDefinitivePaymentFailure = (payment) =>
  ["failed", "abandoned"].includes(String(payment?.status || "").toLowerCase());

const isValidPaystackWebhookSignature = (headers, rawBody, now = Date.now()) => {
  if (!rawBody) return false;
  const legacySignature = headers["x-paystack-signature"];
  const legacySecret = process.env.PAYSTACK_SECRET_KEY;
  if (legacySignature && legacySecret && /^[a-f0-9]{128}$/i.test(String(legacySignature))) {
    const expected = crypto.createHmac("sha512", legacySecret).update(rawBody).digest();
    const supplied = Buffer.from(String(legacySignature), "hex");
    if (expected.length === supplied.length && crypto.timingSafeEqual(expected, supplied)) return true;
  }

  const signatureHeader = headers["paystack-signature"];
  const webhookSecret = process.env.PAYSTACK_WEBHOOK_SIGNING_SECRET;
  if (!signatureHeader || !webhookSecret) return false;
  const fields = String(signatureHeader).split(",").map((part) => part.trim());
  const timestampText = fields.find((part) => part.startsWith("t="))?.slice(2);
  const timestamp = Number(timestampText);
  if (!Number.isInteger(timestamp) || Math.abs(Math.floor(now / 1000) - timestamp) > 300) return false;
  const signedValues = fields.filter((part) => part.startsWith("v1=")).map((part) => part.slice(3));
  if (!signedValues.length) return false;
  const expected = crypto.createHmac("sha512", webhookSecret).update(`${timestampText}.`).update(rawBody).digest();
  return signedValues.some((entry) => {
    const colon = entry.indexOf(":");
    const signature = colon >= 0 ? entry.slice(colon + 1) : entry;
    if (!/^[a-f0-9]{128}$/i.test(signature)) return false;
    const supplied = Buffer.from(signature, "hex");
    return supplied.length === expected.length && crypto.timingSafeEqual(expected, supplied);
  });
};



const processSuccessfulPayment = async (payment) => {
  if (
    !payment ||
    payment.status !== "success" ||
    !payment.reference ||
    !Number.isFinite(Number(payment.amount))
  ) {
    throw new Error("Paystack payment is not verified as successful");
  }

  if (payment.currency !== "NGN") {
    throw new Error("Unexpected Paystack payment currency");
  }

  const session = await mongoose.startSession();

  try {
    let result = null;

    await session.withTransaction(async () => {
      const transaction = await Transaction.findOne({
        reference: payment.reference,
        type: "wallet_funding",
      }).session(session);

      if (!transaction) {
        throw new Error("Wallet funding transaction not found");
      }

      if (transaction.status === "successful") {
        const hasSavedFee = transaction.metadata?.paystackFeeAmount !== null
          && transaction.metadata?.paystackFeeAmount !== undefined
          && Number.isFinite(Number(transaction.metadata.paystackFeeAmount));
        const verifiedFeeKobo = Number(payment.fees);
        if (!hasSavedFee && payment.fees !== null && payment.fees !== undefined && Number.isFinite(verifiedFeeKobo) && verifiedFeeKobo >= 0) {
          transaction.metadata = {
            ...transaction.metadata,
            paystackFeeAmount: verifiedFeeKobo / 100,
            paystackFeeCapturedAt: new Date(),
          };
          await transaction.save({ session });
        }
        result = { alreadyProcessed: true, transaction };
        return;
      }

      if (transaction.status === "reversed") {
        throw new Error("Reversed payment cannot fund the wallet");
      }

      const adminApproval = payment.adminReviewApproval === true;
      if (transaction.metadata?.manualReviewRequired === true && !adminApproval) {
        result = { manualReviewRequired: true, transaction };
        return;
      }

      const paymentFlow = transaction.metadata?.paymentFlow;

      if (
        paymentFlow === "bank_transfer_charge" &&
        payment.channel !== "bank_transfer"
      ) {
        throw new Error("Paystack payment channel does not match bank transfer");
      }

      const verifiedKobo = Math.round(Number(payment.amount));
      const expectedKobo = Math.round(Number(transaction.amount) * 100);

      if (verifiedKobo !== expectedKobo && !adminApproval) {
        transaction.status = "pending";
        transaction.metadata = {
          ...transaction.metadata,
          manualReviewRequired: true,
          manualReviewReason: "Paystack amount mismatch",
          webhookError: "Paystack amount mismatch",
          verifiedAmount: verifiedKobo / 100,
          verifiedKobo,
          paystackStatus: payment.status,
          amountMismatchAt: new Date(),
        };

        await transaction.save({ session });

        result = { amountMismatch: true, transaction };
        return;
      }

      if (!["pending", "failed"].includes(transaction.status)) {
        throw new Error("Transaction is not eligible for wallet funding");
      }

      const user = await User.findById(transaction.user).session(session);

      if (!user) {
        throw new Error("Wallet owner not found");
      }

      user.walletBalance = Number(user.walletBalance || 0) + verifiedKobo / 100;
      await user.save({ session });

      const recoveredFromFailedStatus = transaction.status === "failed";
      transaction.status = "successful";
      if (adminApproval) transaction.amount = verifiedKobo / 100;
      transaction.metadata = {
        ...transaction.metadata,
        ...(adminApproval ? {
          manualReviewRequired: false,
          manualReviewReason: undefined,
          reviewedBy: payment.reviewedBy,
          reviewedAt: new Date(),
          reviewNote: payment.reviewNote || "",
          originallyRequestedAmount: expectedKobo / 100,
        } : {}),
        paystackReference: payment.reference,
        ...(payment.fees !== undefined && payment.fees !== null && Number.isFinite(Number(payment.fees))
          ? { paystackFeeAmount: Number(payment.fees) / 100, paystackFeeCapturedAt: new Date() }
          : {}),
        channel: payment.channel,
        paidAt: payment.paid_at,
        verifiedAt: new Date(),
        recoveredFromFailedStatus,
      };

      await transaction.save({ session });

      result = {
        alreadyProcessed: false,
        amountMismatch: false,
        amount: verifiedKobo / 100,
        walletBalance: user.walletBalance,
        transaction,
      };
    });

    return result;
  } finally {
    await session.endSession();
  }
};



const verifyPayment = async (req, res) => {
  try {
    const { reference } = req.params;

    if (!reference) {
      return res.status(400).json({
        success: false,
        message: "Payment reference is required",
      });
    }

    const transaction = await Transaction.findOne({
      reference,
      user: req.user._id,
      type: "wallet_funding",
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: "Payment transaction not found",
      });
    }

    if (transaction.status === "successful") {
      const user = await User.findById(req.user._id);
      return res.json({
        success: true,
        message: "Payment has already been processed",
        amount: transaction.amount,
        walletBalance: user ? user.walletBalance : null,
        transaction,
      });
    }

    const payment = await fetchPaystackPayment(transaction);

    if (payment.status !== "success") {
      if (isBankTransferCreditPending(transaction, payment)) {
        await Transaction.updateOne(
          { _id: transaction._id, status: { $in: ["pending", "failed"] } },
          {
            $set: {
              status: "pending",
              "metadata.paystackStatus": payment.status,
              "metadata.paystackMessage": payment.message,
            },
          }
        );

        const latestTransaction = await Transaction.findById(transaction._id);

        if (latestTransaction?.status === "successful") {
          const user = await User.findById(req.user._id);
          return res.json({
            success: true,
            message: "Payment has already been processed",
            amount: latestTransaction.amount,
            walletBalance: user ? user.walletBalance : null,
            transaction: latestTransaction,
          });
        }

        return res.status(200).json({
          success: true,
          pending: true,
          message: "Paystack is still confirming the bank transfer",
          paymentStatus: "pending_bank_transfer",
        });
      }

      if (payment.status === "reversed") {
        const reversalUpdate = await Transaction.updateOne(
          { _id: transaction._id, status: { $in: ["pending", "failed"] } },
          {
            $set: {
              status: "reversed",
              "metadata.paystackStatus": payment.status,
              "metadata.reversedAt": new Date(),
            },
          }
        );

        if (!reversalUpdate.modifiedCount) {
          await Transaction.updateOne(
            { _id: transaction._id, status: "successful" },
            {
              $set: {
                "metadata.paystackStatus": payment.status,
                "metadata.reversedAt": new Date(),
                "metadata.manualReviewRequired": true,
                "metadata.reversalNeedsManualReview": true,
              },
            }
          );
        }

        return res.status(200).json({
          success: false,
          message: "Paystack reports this payment as reversed",
          paymentStatus: "reversed",
        });
      }

      if (
        isDefinitivePaymentFailure(payment) &&
        transaction.status === "pending"
      ) {
        await Transaction.updateOne(
          { _id: transaction._id, status: "pending" },
          {
            $set: {
              status: "failed",
              "metadata.paystackStatus": payment.status,
              "metadata.failedAt": new Date(),
            },
          }
        );

        return res.status(400).json({
          success: false,
          message: "Payment failed",
          paymentStatus: payment.status,
        });
      }

      return res.status(200).json({
        success: true,
        pending: true,
        message: "Payment is still being processed",
        paymentStatus: payment.status,
      });
    }

    const result = await processSuccessfulPayment(payment);

    if (result.alreadyProcessed) {
      const user = await User.findById(req.user._id);
      return res.json({
        success: true,
        message: "Payment has already been processed",
        amount: transaction.amount,
        walletBalance: user ? user.walletBalance : null,
        transaction: result.transaction,
      });
    }

    if (result.manualReviewRequired || result.amountMismatch) {
      return res.status(409).json({
        success: false,
        pending: true,
        manualReviewRequired: true,
        message: "Payment requires manual review before wallet funding",
      });
    }

    return res.json({
      success: true,
      message: "Payment verified and wallet funded successfully",
      amount: result.amount,
      walletBalance: result.walletBalance,
      transaction: result.transaction,
    });
  } catch (error) {
    console.error(
      "Payment verification error:",
      error.response?.data || error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to verify payment",
    });
  }
};



const paystackWebhook = async (req, res) => {
  try {
    const rawBody = req.rawBody;
    if (!rawBody) return res.status(400).send("Raw request body unavailable");
    if (!isValidPaystackWebhookSignature(req.headers || {}, rawBody)) {
      return res.status(401).send("Invalid signature");
    }

    const event = req.body;
    if (!["charge.success", "charge.failed", "bank.transfer.rejected"].includes(event?.event)) return res.sendStatus(200);
    const reference = event.data?.reference;
    const transaction = reference ? await Transaction.findOne({ reference, type: "wallet_funding" }) : null;
    if (!transaction) return res.sendStatus(200);

    // Fast path: use Paystack's authenticated success event for hosted checkout.
    // Bank transfers continue through the existing API verification flow.
    const webhookPayment = event.data;
    if (
      event.event === "charge.success" &&
      transaction.metadata?.paymentFlow === "hosted_checkout" &&
      webhookPayment?.status === "success" &&
      webhookPayment.reference === transaction.reference &&
      webhookPayment.currency === "NGN" &&
      Number.isSafeInteger(webhookPayment.amount) &&
      webhookPayment.amount > 0
    ) {
      await processSuccessfulPayment({
        status: webhookPayment.status,
        reference: webhookPayment.reference,
        amount: webhookPayment.amount,
        currency: webhookPayment.currency,
        channel: webhookPayment.channel,
        paid_at: webhookPayment.paid_at,
        fees: webhookPayment.fees,
      });
      return res.sendStatus(200);
    }

    if (event.event === "bank.transfer.rejected") {
      if (transaction.metadata?.paymentFlow !== "bank_transfer_charge") return res.sendStatus(200);
      await Transaction.updateOne(
        { _id: transaction._id, status: "pending", "metadata.manualReviewRequired": { $ne: true } },
        { $set: {
          status: "failed",
          "metadata.paystackStatus": "failed",
          "metadata.paystackEvent": "bank.transfer.rejected",
          "metadata.paystackEventAt": new Date(),
          "metadata.failedAt": new Date(),
        } },
      );
      return res.sendStatus(200);
    }

    const payment = await fetchPaystackPayment(transaction);
    if (payment.status === "success") {
      await processSuccessfulPayment(payment);
      return res.sendStatus(200);
    }
    if (isBankTransferCreditPending(transaction, payment)) {
      await Transaction.updateOne(
        { _id: transaction._id, status: "pending" },
        { $set: { "metadata.paystackStatus": payment.status, "metadata.paystackMessage": payment.message } },
      );
      // A signed success event must be retried if Paystack's verification API is not yet final.
      return event.event === "charge.success" ? res.status(503).send("Payment verification is not final yet") : res.sendStatus(200);
    }
    if (payment.status === "reversed") {
      const reversed = await Transaction.updateOne(
        { _id: transaction._id, status: "pending" },
        { $set: { status: "reversed", "metadata.paystackStatus": payment.status, "metadata.reversedAt": new Date() } },
      );
      if (!reversed.modifiedCount) {
        await Transaction.updateOne(
          { _id: transaction._id, status: "successful" },
          { $set: { "metadata.paystackStatus": payment.status, "metadata.reversedAt": new Date(), "metadata.manualReviewRequired": true, "metadata.reversalNeedsManualReview": true } },
        );
      }
      return res.sendStatus(200);
    }
    if (isDefinitivePaymentFailure(payment)) {
      await Transaction.updateOne(
        { _id: transaction._id, status: "pending", "metadata.manualReviewRequired": { $ne: true } },
        { $set: { status: "failed", "metadata.paystackStatus": payment.status, "metadata.webhookEvent": event.event, "metadata.webhookFailedAt": new Date(), "metadata.failedAt": new Date() } },
      );
      return res.sendStatus(200);
    }
    return event.event === "charge.success" ? res.status(503).send("Payment verification is not final yet") : res.sendStatus(200);
  } catch (error) {
    console.error("Paystack webhook error:", error.response?.data || error.message);
    return res.sendStatus(500);
  }
};

const reconcilePendingWalletFundingCron = async (req, res) => {
  const configuredSecret = process.env.CRON_SECRET;
  const suppliedAuthorization = String(req.headers.authorization || "");
  const expectedAuthorization = configuredSecret ? `Bearer ${configuredSecret}` : "";
  if (!configuredSecret) return res.status(503).json({ success: false, message: "Cron authentication is not configured" });
  const supplied = Buffer.from(suppliedAuthorization);
  const expected = Buffer.from(expectedAuthorization);
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  const summary = { checked: 0, credited: 0, alreadyProcessed: 0, stillPending: 0, failed: 0, reversed: 0, manualReview: 0, errors: 0, pages: 0, hasMorePending: false };
  const pageSize = 10;
  const maxPages = 6;
  const processedIds = [];
  try {
    for (let page = 0; page < maxPages; page += 1) {
      const transactions = await Transaction.find({
        type: "wallet_funding", status: "pending", "metadata.manualReviewRequired": { $ne: true },
        ...(processedIds.length ? { _id: { $nin: processedIds } } : {}),
      }).sort({ "metadata.lastPaystackCheckAt": 1, createdAt: 1 }).limit(pageSize).lean();
      if (!transactions.length) break;
      summary.pages += 1;
      processedIds.push(...transactions.map((item) => item._id));
      await Promise.all(transactions.map(async (item) => {
        summary.checked += 1;
        try {
          await Transaction.updateOne({ _id: item._id, status: "pending" }, { $set: { "metadata.lastPaystackCheckAt": new Date() } });
          const payment = await fetchPaystackPayment(item);
          if (payment.status === "success") {
            const result = await processSuccessfulPayment(payment);
            if (result.manualReviewRequired || result.amountMismatch) summary.manualReview += 1;
            else if (result.alreadyProcessed) summary.alreadyProcessed += 1;
            else summary.credited += 1;
          } else if (isBankTransferCreditPending(item, payment)) {
            summary.stillPending += 1;
          } else if (payment.status === "reversed") {
            const update = await Transaction.updateOne({ _id: item._id, status: "pending" }, { $set: { status: "reversed", "metadata.paystackStatus": payment.status, "metadata.reversedAt": new Date() } });
            if (update.modifiedCount) summary.reversed += 1;
          } else if (isDefinitivePaymentFailure(payment)) {
            const update = await Transaction.updateOne(
              { _id: item._id, status: "pending", "metadata.manualReviewRequired": { $ne: true } },
              { $set: { status: "failed", "metadata.paystackStatus": payment.status, "metadata.failedAt": new Date() } },
            );
            if (update.modifiedCount) summary.failed += 1;
          } else summary.stillPending += 1;
        } catch (error) {
          summary.errors += 1;
          console.error("Wallet funding reconciliation error:", item.reference, error.response?.data || error.message);
        }
      }));
      if (transactions.length < pageSize) break;
    }
    summary.hasMorePending = Boolean(await Transaction.exists({ type: "wallet_funding", status: "pending", "metadata.manualReviewRequired": { $ne: true }, _id: { $nin: processedIds } }));
    return res.status(200).json({ success: true, message: "Pending wallet funding reconciliation completed", summary });
  } catch (error) {
    console.error("Wallet funding cron error:", error.message);
    return res.status(500).json({ success: false, message: "Unable to reconcile pending wallet funding" });
  }
};

const listPaymentReviews = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const filter = { type: "wallet_funding", $or: [{ "metadata.manualReviewRequired": true }, { "metadata.reversalNeedsManualReview": true }] };
    const [items, total] = await Promise.all([
      Transaction.find(filter).sort({ "metadata.amountMismatchAt": -1, updatedAt: -1 }).skip((page - 1) * limit).limit(limit).populate("user", "name email phone").lean(),
      Transaction.countDocuments(filter),
    ]);
    return res.json({ success: true, items: items.map((t) => ({ id: String(t._id), reference: t.reference, status: t.status, amount: t.amount, requestedAmount: t.metadata?.originallyRequestedAmount ?? t.amount, verifiedAmount: t.metadata?.verifiedAmount ?? null, paystackStatus: t.metadata?.paystackStatus || "", reason: t.metadata?.manualReviewReason || (t.metadata?.reversalNeedsManualReview ? "Paystack reversal" : "Manual review required"), paymentFlow: t.metadata?.paymentFlow || "", user: t.user ? { name: t.user.name || "", email: t.user.email || "", phone: t.user.phone || "" } : null, updatedAt: t.updatedAt })), total, page, pages: Math.ceil(total / limit), limit });
  } catch (_) { return res.status(500).json({ success: false, message: "Could not load payment reviews" }); }
};

const approvePaymentReview = async (req, res) => {
  try {
    const { reference } = req.params;
    const note = typeof req.body?.note === "string" ? req.body.note.trim().slice(0, 500) : "";
    const transaction = await Transaction.findOne({ reference, type: "wallet_funding", "metadata.manualReviewRequired": true });
    if (!transaction) return res.status(404).json({ success: false, message: "Reviewable payment not found" });
    const payment = await fetchPaystackPayment(transaction);
    if (payment.status !== "success" || payment.currency !== "NGN" || payment.reference !== reference || !Number.isFinite(Number(payment.amount))) {
      return res.status(409).json({ success: false, message: "Paystack has not confirmed a successful NGN payment. No wallet change was made." });
    }
    if (transaction.metadata?.paymentFlow === "bank_transfer_charge" && payment.channel !== "bank_transfer") {
      return res.status(409).json({ success: false, message: "Verified payment channel does not match this transfer." });
    }
    const expectedKobo = Math.round(Number(transaction.amount) * 100);
    const verifiedKobo = Math.round(Number(payment.amount));
    if (Number(req.body?.verifiedAmountKobo) !== verifiedKobo) return res.status(409).json({ success: false, message: "Paystack amount changed; refresh the review before approving." });
    const result = await processSuccessfulPayment({ ...payment, adminReviewApproval: true, reviewedBy: String(req.user._id), reviewNote: note });
    if (result.alreadyProcessed) return res.json({ success: true, alreadyProcessed: true, transaction: result.transaction });
    if (!result.amount) return res.status(409).json({ success: false, message: "Payment was not credited. Refresh the review and retry." });
    return res.json({ success: true, amount: result.amount, requestedAmount: expectedKobo / 100, walletBalance: result.walletBalance, transaction: result.transaction });
  } catch (error) {
    console.error("Payment review approval error:", error.response?.data || error.message);
    return res.status(500).json({ success: false, message: "Could not approve payment review" });
  }
};



module.exports = {
  initializePayment,
  initializeBankTransfer,
  verifyPayment,
  paystackWebhook,
  reconcilePendingWalletFundingCron,
  listPaymentReviews,
  approvePaymentReview,
  processSuccessfulPayment,
  paystackWebhook,
  isValidPaystackWebhookSignature,
};
