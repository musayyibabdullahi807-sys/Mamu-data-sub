const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");
const MongoRateLimitStore = require("../services/mongoRateLimitStore");

const {
  signup,
  login,
  requestPasswordReset,
  requestPasswordResetOtp,
  resetPasswordFromFirebase,
  verifyPasswordResetOtp,
  completePasswordResetOtp,
  resetPassword,
  resetPasswordWithRecoveryCode,
  setTransactionPin,
  resetTransactionPin,
  reconcilePasswordResetOperationsCron,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const twoFactor = require("../controllers/twoFactorController");

router.post("/signup", signup);
router.post("/login", login);

// Verify an existing browser token before the app chooses the dashboard.
router.get("/session", protect, (req, res) => {
  res.json({ success: true });
});

const passwordResetIpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  store: new MongoRateLimitStore("password-reset-ip"),
  message: { success: false, message: "Too many password recovery attempts. Please try again later." },
});
const passwordResetOtpIpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  store: new MongoRateLimitStore("password-reset-otp-ip"),
  message: { success: false, message: "Too many code requests. Please try again later." },
});
const passwordResetOtpEmailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.body?.email || "").trim().toLowerCase() || "invalid-email",
  store: new MongoRateLimitStore("password-reset-otp-email"),
  message: { success: false, message: "Too many code requests. Please try again later." },
});
const passwordResetVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  store: new MongoRateLimitStore("password-reset-verify-ip"),
  message: { success: false, message: "Too many code attempts. Please try again later." },
});
const loginTwoFactorResendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  store: new MongoRateLimitStore("two-factor-login-resend-ip"),
  message: { success: false, message: "Too many login code requests. Please try again later." },
});

router.post("/login/two-factor/verify", passwordResetIpLimiter, passwordResetVerifyLimiter, twoFactor.verifyLogin);
router.post("/login/two-factor/resend", passwordResetIpLimiter, loginTwoFactorResendLimiter, twoFactor.resendLoginOtp);
router.post("/password/firebase-reset", passwordResetIpLimiter, twoFactor.firebasePasswordReset);
router.post("/password/forgot", passwordResetIpLimiter, requestPasswordReset);
router.post("/password/firebase-reset-sync", passwordResetIpLimiter, resetPasswordFromFirebase);
router.post("/password/otp/request", passwordResetIpLimiter, passwordResetOtpIpLimiter, passwordResetOtpEmailLimiter, requestPasswordResetOtp);
router.post("/password/otp/verify", passwordResetIpLimiter, passwordResetVerifyLimiter, verifyPasswordResetOtp);
router.post("/password/otp/complete", passwordResetIpLimiter, completePasswordResetOtp);
router.post("/password/reset", passwordResetIpLimiter, resetPassword);
router.post("/password/recovery-reset", passwordResetIpLimiter, resetPasswordWithRecoveryCode);
router.get("/password/reconcile-cron", reconcilePasswordResetOperationsCron);

router.post("/transaction-pin", protect, setTransactionPin);
router.post("/transaction-pin/reset", protect, resetTransactionPin);

module.exports = router;
