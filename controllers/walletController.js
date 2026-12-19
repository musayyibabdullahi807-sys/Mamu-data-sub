const User = require("../models/User");
const Transaction = require("../models/Transaction");
const crypto = require("crypto");
const { reconcileGsubzTransaction } = require("../services/gsubzTransactionReconciler");
const { isOwnerAccount } = require("../services/ownerAccount");

const generateReference = () => {
  return `MDS-FUND-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
};

const getWallet = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "walletBalance"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      walletBalance: user.walletBalance,
      walletUnlimited: isOwnerAccount(user._id),
    });
  } catch (error) {
    console.error("Get wallet error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while getting wallet",
    });
  }
};

const getTransactions = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("transactionHistoryClearedAt").lean();
    const historyVisibility = user?.transactionHistoryClearedAt
      ? { $or: [{ createdAt: { $gte: user.transactionHistoryClearedAt } }, { status: "pending" }] }
      : {};
    const [recent, pending, recentlyResolved] = await Promise.all([
      Transaction.find({ user: req.user._id, ...historyVisibility }).sort({ createdAt: -1 }).limit(50),
      Transaction.find({ user: req.user._id, status: "pending" }).sort({ createdAt: 1 }).limit(10),
      Transaction.find({
        user: req.user._id,
        ...historyVisibility,
        status: { $in: ["failed", "reversed"] },
        updatedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }).sort({ updatedAt: -1 }).limit(10),
    ]);
    const byId = new Map();
    for (const item of [...recent, ...pending, ...recentlyResolved]) byId.set(String(item._id), item);
    const transactions = [...byId.values()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ success: true, transactions });
  } catch (error) {
    console.error("Get transactions error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while getting transactions",
    });
  }
};

const clearTransactionHistory = async (req, res) => {
  try {
    const clearedAt = new Date();
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { transactionHistoryClearedAt: clearedAt } },
      { new: true }
    ).select("transactionHistoryClearedAt");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.json({ success: true, clearedAt: user.transactionHistoryClearedAt });
  } catch (error) {
    console.error("Clear transaction history error:", error.message);
    return res.status(500).json({ success: false, message: "Could not clear transaction history" });
  }
};

const reconcilePendingTransactions = async (req, res) => {
  try {
    const pending = await Transaction.find({
      user: req.user._id,
      status: "pending",
      type: { $in: ["data_purchase", "airtime_purchase", "bill_payment", "gsubz_purchase"] },
      "metadata.category": { $ne: "games" },
      "metadata.historySnapshotComplete": { $ne: false },
    }).sort({ createdAt: 1 }).limit(5);
    const results = await Promise.all(pending.map(async (transaction) => ({
      reference: transaction.reference,
      ...(await reconcileGsubzTransaction(transaction)),
    })));
    const wallet = await User.findById(req.user._id).select("walletBalance").lean();
    return res.json({ success: true, results, walletBalance: wallet?.walletBalance ?? null, walletUnlimited: isOwnerAccount(req.user._id) });
  } catch (error) {
    console.error("Pending transaction reconciliation error:", error.message);
    return res.status(500).json({ success: false, message: "Could not check pending transactions" });
  }
};

const reconcileTransactionStatus = async (req, res) => {
  try {
    const reference = String(req.params.reference || "").trim();
    if (!reference) return res.status(400).json({ success: false, message: "Transaction reference is required" });
    const transaction = await Transaction.findOne({ user: req.user._id, reference });
    if (!transaction) return res.status(404).json({ success: false, message: "Transaction not found" });
    if (transaction.type === "wallet_funding") {
      return res.status(400).json({ success: false, message: "Use payment verification for wallet funding" });
    }
    const result = await reconcileGsubzTransaction(transaction);
    return res.json({ success: true, ...result });
  } catch (error) {
    console.error("Transaction reconciliation error:", error.message);
    return res.status(500).json({ success: false, message: "Could not check transaction status" });
  }
};

// Atomically deduct wallet balance
const deductWallet = async (userId, amount) => {
  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      walletBalance: { $gte: amount },
    },
    {
      $inc: { walletBalance: -amount },
    },
    {
      new: true,
    }
  );

  return user;
};

// TEST ONLY — Add money to wallet
const testFundWallet = async (req, res) => {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
    return res.status(404).json({ success: false, message: "Not found" });
  }
  try {
    const { amount } = req.body;

    const fundingAmount = Number(amount);

    if (!Number.isFinite(fundingAmount) || fundingAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid funding amount",
      });
    }

    if (fundingAmount > 100000) {
      return res.status(400).json({
        success: false,
        message: "Test funding amount cannot exceed ₦100,000",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $inc: {
          walletBalance: fundingAmount,
        },
      },
      {
        new: true,
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const reference = generateReference();

    const transaction = await Transaction.create({
      user: user._id,
      type: "wallet_funding",
      amount: fundingAmount,
      status: "successful",
      reference,
      description: "TEST wallet funding",
      metadata: {
        testFunding: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "TEST wallet funded successfully",
      amount: fundingAmount,
      walletBalance: user.walletBalance,
      transaction: {
        id: transaction._id,
        reference: transaction.reference,
        status: transaction.status,
      },
    });
  } catch (error) {
    console.error("Test fund wallet error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while funding wallet",
    });
  }
};

module.exports = {
  getWallet,
  getTransactions,
  clearTransactionHistory,
  reconcileTransactionStatus,
  reconcilePendingTransactions,
  deductWallet,
  testFundWallet,
};
