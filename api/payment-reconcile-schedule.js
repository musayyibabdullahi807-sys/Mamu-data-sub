const connectDB = require("../config/database");
const reconcile = require("../controllers/paymentController").reconcilePendingWalletFundingCron;
const { monitorGsubzBalance } = require("../services/businessFinanceService");

// This function is private: Vercel invokes it only through the schedule/v1beta trigger.
module.exports = async function scheduledWalletFundingReconciliation(req, res) {
  try {
    await connectDB();
    try {
      await monitorGsubzBalance();
    } catch (error) {
      console.error("Scheduled GSubz balance monitoring failed:", error.message);
    }
    req.headers = req.headers || {};
    req.headers.authorization = `Bearer ${process.env.CRON_SECRET || ""}`;
    return await reconcile(req, res);
  } catch (error) {
    console.error("Scheduled wallet funding reconciliation could not connect to MongoDB:", error.message);
    return res.status(503).json({ success: false, message: "Service is temporarily unavailable." });
  }
};
