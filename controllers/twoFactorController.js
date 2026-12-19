const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { normalizeNigeriaPhone, getNigeriaPhoneCandidates } = require("../utils/nigeriaPhone");
const { verifyFirebasePhoneToken, verifyFirebasePhoneIdentity } = require("../services/firebasePhoneAuthService");
const ensureFirebaseUidIndex = require("../services/firebaseUidIndex");
const { generateOtp, hashOtp, safeEqualHex } = require("../services/passwordResetOtp");
const { isEmailJsLoginOtpConfigured, sendLoginTwoFactorOtpEmail } = require("../services/resendEmailService");

const LOGIN_OTP_TTL_MS = 10 * 60 * 1000;
const LOGIN_OTP_RESEND_COOLDOWN_MS = 60 * 1000;
const LOGIN_OTP_MAX_ATTEMPTS = 5;

const generateToken = (user) => jwt.sign(
  { userId: user._id, tokenVersion: user.tokenVersion || 0 },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

const publicUser = (user) => ({
  id: user._id,
  username: user.username || null,
  name: user.name,
  phone: user.phone,
  email: user.email,
  walletBalance: user.walletBalance,
  isVerified: user.isVerified,
  referralCode: user.referralCode,
  referredBy: user.referredBy,
});

const maskEmail = (email) => {
  const [local, domain] = String(email || "").split("@");
  if (!local || !domain) return "your registered email";
  return `${local[0]}${"•".repeat(Math.min(5, Math.max(2, local.length - 1)))}@${domain}`;
};

const clearLoginOtp = async (userId, challengeHash) => User.updateOne(
  { _id: userId, twoFactorLoginChallengeHash: challengeHash },
  { $set: {
    twoFactorLoginChallengeHash: null,
    twoFactorLoginChallengeExpires: null,
    twoFactorLoginOtpHash: null,
    twoFactorLoginOtpExpires: null,
    twoFactorLoginOtpAttempts: 0,
    twoFactorLoginOtpRequestedAt: null,
  } }
);

const createLoginChallenge = async (user) => {
  if (!isEmailJsLoginOtpConfigured()) {
    const error = new Error("Email delivery is not configured.");
    error.code = "EMAIL_NOT_CONFIGURED";
    throw error;
  }
  if (!user.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
    const error = new Error("Add a valid email address to your account before using email two-step verification.");
    error.code = "TWO_FACTOR_EMAIL_MISSING";
    throw error;
  }

  const challengeToken = crypto.randomBytes(32).toString("hex");
  const challengeHash = crypto.createHash("sha256").update(challengeToken).digest("hex");
  const otp = generateOtp();
  const now = new Date();
  user.twoFactorLoginChallengeHash = challengeHash;
  user.twoFactorLoginChallengeExpires = new Date(now.getTime() + LOGIN_OTP_TTL_MS);
  user.twoFactorLoginOtpHash = hashOtp({ otp, userId: user._id, secret: process.env.JWT_SECRET });
  user.twoFactorLoginOtpExpires = new Date(now.getTime() + LOGIN_OTP_TTL_MS);
  user.twoFactorLoginOtpAttempts = 0;
  user.twoFactorLoginOtpRequestedAt = now;
  await user.save();

  try {
    await sendLoginTwoFactorOtpEmail({ to: user.email, otp });
  } catch (error) {
    await clearLoginOtp(user._id, challengeHash);
    throw error;
  }
  return { challengeToken, emailHint: maskEmail(user.email) };
};

const status = async (req, res) => {
  res.json({
    success: true,
    enabled: Boolean(req.user.twoFactorEnabled),
    emailHint: maskEmail(req.user.email),
    hasEmail: Boolean(req.user.email),
  });
};

const enable = async (req, res) => {
  try {
    const password = String(req.body.password || "");
    if (!password) return res.status(400).json({ success: false, message: "Enter your login password to turn this on." });
    if (!req.user.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.user.email)) {
      return res.status(400).json({ success: false, message: "Add a valid email address to your account before enabling email verification." });
    }
    if (!isEmailJsLoginOtpConfigured()) {
      return res.status(503).json({ success: false, message: "Email verification is temporarily unavailable. Please try again later." });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ success: false, message: "Incorrect login password." });
    }
    await User.updateOne({ _id: user._id }, { $set: {
      twoFactorEnabled: true,
      twoFactorEnabledAt: new Date(),
      twoFactorLoginChallengeHash: null,
      twoFactorLoginChallengeExpires: null,
      twoFactorLoginOtpHash: null,
      twoFactorLoginOtpExpires: null,
      twoFactorLoginOtpAttempts: 0,
      twoFactorLoginOtpRequestedAt: null,
    } });
    res.json({ success: true, enabled: true, message: "Email two-step verification is enabled." });
  } catch (error) {
    console.error("Enable email two-step verification error:", error.message);
    res.status(500).json({ success: false, message: "Could not enable email verification." });
  }
};

const disable = async (req, res) => {
  try {
    const password = String(req.body.password || "");
    if (!password) return res.status(400).json({ success: false, message: "Enter your login password to turn this off." });
    const user = await User.findById(req.user._id).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ success: false, message: "Incorrect login password." });
    }
    await User.updateOne({ _id: user._id }, { $set: {
      twoFactorEnabled: false,
      twoFactorEnabledAt: null,
      twoFactorLoginChallengeHash: null,
      twoFactorLoginChallengeExpires: null,
      twoFactorLoginOtpHash: null,
      twoFactorLoginOtpExpires: null,
      twoFactorLoginOtpAttempts: 0,
      twoFactorLoginOtpRequestedAt: null,
    } });
    res.json({ success: true, enabled: false, message: "Email two-step verification is off. Password-only login is enabled." });
  } catch (error) {
    console.error("Disable email two-step verification error:", error.message);
    res.status(500).json({ success: false, message: "Could not turn off email verification." });
  }
};

const resendLoginOtp = async (req, res) => {
  try {
    const challengeToken = String(req.body.challengeToken || "");
    if (!/^[a-f0-9]{64}$/i.test(challengeToken)) {
      return res.status(400).json({ success: false, message: "Log in again to request a new code." });
    }
    if (!isEmailJsLoginOtpConfigured()) {
      return res.status(503).json({ success: false, message: "Email delivery is temporarily unavailable." });
    }
    const challengeHash = crypto.createHash("sha256").update(challengeToken).digest("hex");
    const now = new Date();
    const user = await User.findOne({
      twoFactorLoginChallengeHash: challengeHash,
      twoFactorLoginChallengeExpires: { $gt: now },
      twoFactorEnabled: true,
      accountStatus: "active",
    }).select("+twoFactorLoginChallengeHash +twoFactorLoginChallengeExpires +twoFactorLoginOtpRequestedAt");
    if (!user) return res.status(401).json({ success: false, message: "This login verification expired. Please log in again." });
    if (!user.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
      return res.status(400).json({ success: false, message: "Your account has no valid email address. Contact support." });
    }

    const waitMs = user.twoFactorLoginOtpRequestedAt
      ? LOGIN_OTP_RESEND_COOLDOWN_MS - (now.getTime() - user.twoFactorLoginOtpRequestedAt.getTime())
      : 0;
    if (waitMs > 0) {
      return res.status(429).json({ success: false, retryAfterSeconds: Math.ceil(waitMs / 1000), message: `Wait ${Math.ceil(waitMs / 1000)} seconds before requesting another code.` });
    }

    const otp = generateOtp();
    const nextExpiry = new Date(now.getTime() + LOGIN_OTP_TTL_MS);
    const updated = await User.findOneAndUpdate({
      _id: user._id,
      twoFactorLoginChallengeHash: challengeHash,
      twoFactorLoginChallengeExpires: { $gt: now },
      twoFactorEnabled: true,
      accountStatus: "active",
      $or: [
        { twoFactorLoginOtpRequestedAt: null },
        { twoFactorLoginOtpRequestedAt: { $lte: new Date(now.getTime() - LOGIN_OTP_RESEND_COOLDOWN_MS) } },
      ],
    }, { $set: {
      twoFactorLoginChallengeExpires: nextExpiry,
      twoFactorLoginOtpHash: hashOtp({ otp, userId: user._id, secret: process.env.JWT_SECRET }),
      twoFactorLoginOtpExpires: nextExpiry,
      twoFactorLoginOtpAttempts: 0,
      twoFactorLoginOtpRequestedAt: now,
    } }, { new: true }).select("+twoFactorLoginChallengeHash");
    if (!updated) return res.status(429).json({ success: false, retryAfterSeconds: 60, message: "Wait before requesting another code." });

    try {
      await sendLoginTwoFactorOtpEmail({ to: updated.email, otp });
    } catch (error) {
      await User.updateOne({ _id: updated._id, twoFactorLoginChallengeHash: challengeHash }, { $set: {
        twoFactorLoginOtpHash: null,
        twoFactorLoginOtpExpires: null,
      } });
      throw error;
    }
    res.json({ success: true, message: `A new verification code was sent to ${maskEmail(updated.email)}.` });
  } catch (error) {
    console.error("Resend email two-step code error:", error.message);
    res.status(error.status || 503).json({ success: false, message: "Could not send a new code. Please try again." });
  }
};

const firebasePasswordReset = async (req, res) => {
  try {
    const phone = normalizeNigeriaPhone(req.body.phone, { allowLegacyTenDigit: true });
    const firebaseIdToken = String(req.body.firebaseIdToken || "");
    const password = String(req.body.password || "");
    if (!phone || !firebaseIdToken || password.length < 6) {
      return res.status(400).json({ success: false, message: "Enter a valid phone number, SMS code, and password with at least 6 characters." });
    }
    const verifiedPhone = await verifyFirebasePhoneToken(firebaseIdToken);
    const proofPhone = normalizeNigeriaPhone(verifiedPhone, { allowLegacyTenDigit: true });
    if (!proofPhone || proofPhone !== phone) {
      return res.status(400).json({ success: false, message: "The verified phone does not match the number entered." });
    }
    const user = await User.findOne({ phone: { $in: getNigeriaPhoneCandidates(phone) } });
    if (!user) return res.status(404).json({ success: false, message: "No MAMU account was found for this phone number." });

    await User.updateOne({ _id: user._id }, {
      $set: {
        password: await bcrypt.hash(password, 12),
        passwordResetTokenHash: null,
        passwordResetExpires: null,
        passwordResetRequestedAt: null,
        passwordRecoveryCodeHash: null,
        passwordRecoveryExpires: null,
        passwordRecoveryAttempts: 0,
        passwordRecoveryRequestedAt: null,
        twoFactorLoginChallengeHash: null,
        twoFactorLoginChallengeExpires: null,
        twoFactorLoginOtpHash: null,
        twoFactorLoginOtpExpires: null,
        twoFactorLoginOtpAttempts: 0,
        twoFactorLoginOtpRequestedAt: null,
      },
      $inc: { tokenVersion: 1 },
    });
    res.json({ success: true, message: "Password changed. You can now log in with your new password." });
  } catch (error) {
    console.error("Firebase SMS password reset error:", error.message);
    res.status(error.status || 503).json({ success: false, message: error.publicMessage || "Could not reset the password. Please try again." });
  }
};

const verifyLogin = async (req, res) => {
  try {
    const challengeToken = String(req.body.challengeToken || "");
    const otp = String(req.body.otp || "").trim();
    if (!/^[a-f0-9]{64}$/i.test(challengeToken) || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({ success: false, message: "Enter the 6-digit code sent to your email." });
    }
    const challengeHash = crypto.createHash("sha256").update(challengeToken).digest("hex");
    const now = new Date();
    const user = await User.findOne({
      twoFactorLoginChallengeHash: challengeHash,
      twoFactorLoginChallengeExpires: { $gt: now },
      twoFactorEnabled: true,
      accountStatus: "active",
    }).select("+twoFactorLoginChallengeHash +twoFactorLoginChallengeExpires +twoFactorLoginOtpHash +twoFactorLoginOtpExpires +twoFactorLoginOtpAttempts");
    if (!user || !user.twoFactorLoginOtpHash || !user.twoFactorLoginOtpExpires || user.twoFactorLoginOtpExpires <= now) {
      return res.status(401).json({ success: false, message: "This login code expired. Log in again to get a new one." });
    }
    if (user.twoFactorLoginOtpAttempts >= LOGIN_OTP_MAX_ATTEMPTS) {
      return res.status(429).json({ success: false, message: "Too many incorrect codes. Log in again to request a new code." });
    }

    const candidateHash = hashOtp({ otp, userId: user._id, secret: process.env.JWT_SECRET });
    if (!safeEqualHex(user.twoFactorLoginOtpHash, candidateHash)) {
      const updated = await User.findOneAndUpdate({
        _id: user._id,
        twoFactorLoginChallengeHash: challengeHash,
        twoFactorLoginChallengeExpires: { $gt: now },
        twoFactorLoginOtpHash: user.twoFactorLoginOtpHash,
        twoFactorLoginOtpExpires: { $gt: now },
        twoFactorLoginOtpAttempts: { $lt: LOGIN_OTP_MAX_ATTEMPTS },
      }, { $inc: { twoFactorLoginOtpAttempts: 1 } }, { new: true }).select("+twoFactorLoginOtpAttempts");
      if (!updated) return res.status(401).json({ success: false, message: "This login code expired. Log in again to get a new one." });
      if (updated.twoFactorLoginOtpAttempts >= LOGIN_OTP_MAX_ATTEMPTS) {
        await User.updateOne({ _id: user._id, twoFactorLoginChallengeHash: challengeHash, twoFactorLoginOtpAttempts: { $gte: LOGIN_OTP_MAX_ATTEMPTS } }, { $set: { twoFactorLoginOtpHash: null, twoFactorLoginOtpExpires: null } });
        return res.status(429).json({ success: false, message: "Too many incorrect codes. Log in again to request a new code." });
      }
      return res.status(400).json({ success: false, message: "That code is incorrect. Please try again." });
    }

    const consumedUser = await User.findOneAndUpdate({
      _id: user._id,
      twoFactorLoginChallengeHash: challengeHash,
      twoFactorLoginChallengeExpires: { $gt: now },
      twoFactorLoginOtpHash: user.twoFactorLoginOtpHash,
      twoFactorLoginOtpExpires: { $gt: now },
      twoFactorLoginOtpAttempts: { $lt: LOGIN_OTP_MAX_ATTEMPTS },
      twoFactorEnabled: true,
      accountStatus: "active",
    }, { $set: {
      twoFactorLoginChallengeHash: null,
      twoFactorLoginChallengeExpires: null,
      twoFactorLoginOtpHash: null,
      twoFactorLoginOtpExpires: null,
      twoFactorLoginOtpAttempts: 0,
      twoFactorLoginOtpRequestedAt: null,
    } }, { new: false });
    if (!consumedUser) return res.status(401).json({ success: false, message: "This login code has expired or already been used. Log in again." });
    res.json({ success: true, message: "Login successful", token: generateToken(consumedUser), user: publicUser(consumedUser) });
  } catch (error) {
    console.error("Email two-step login verification error:", error.message);
    res.status(503).json({ success: false, message: "Email verification is temporarily unavailable. Please try again." });
  }
};

module.exports = { status, enable, disable, createLoginChallenge, resendLoginOtp, verifyLogin, firebasePasswordReset };
