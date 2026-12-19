const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");

const {
  initializePayment,
  initializeBankTransfer,
  verifyPayment,
  paystackWebhook,
  reconcilePendingWalletFundingCron,
  listPaymentReviews,
  approvePaymentReview,
} = require("../controllers/paymentController");

router.post("/initialize", protect, initializePayment);
router.post("/bank-transfer/initialize", protect, initializeBankTransfer);
router.get("/verify/:reference", protect, verifyPayment);
router.post("/webhook", paystackWebhook);

// Protected by CRON_SECRET inside the controller.
router.get("/reconcile-cron", reconcilePendingWalletFundingCron);
router.get("/admin/reviews", protect, adminOnly, listPaymentReviews);
router.post("/admin/reviews/:reference/approve", protect, adminOnly, approvePaymentReview);

module.exports = router;
