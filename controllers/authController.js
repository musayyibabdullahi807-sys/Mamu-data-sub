const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const { normalizeNigeriaPhone, getNigeriaPhoneCandidates } = require("../utils/nigeriaPhone");
const { generateOtp, hashOtp, hashResetGrant, safeEqualHex } = require("../services/passwordResetOtp");
const { updateFirebasePassword, verifyFirebaseEmailIdToken } = require("../services/firebaseAdminAuthService");
const { createPasswordResetOperation, processImmediatePasswordReset } = require("../services/passwordResetReconciler");
const PasswordResetOperation = require("../models/PasswordResetOperation");
const { runPasswordResetReconciliation } = require("../services/passwordResetReconciler");
const { createLoginChallenge } = require("./twoFactorController");
const {
  isEmailConfigured,
  isEmailJsOtpConfigured,
  sendEmailJsPasswordResetOtp,
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
} = require("../services/resendEmailService");

const generateToken = (userId, tokenVersion = 0) => {
  return jwt.sign(
    { userId, tokenVersion },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Generate unique referral code
const generateReferralCode = async () => {
  for (let i = 0; i < 10; i++) {
    const code = `MAMU${crypto
      .randomBytes(4)
      .toString("hex")
      .toUpperCase()}`;

    const existingUser = await User.findOne({
      referralCode: code,
    });

    if (!existingUser) {
      return code;
    }
  }

  throw new Error("Could not generate unique referral code");
};

// Generate permanent username from full name
const generateUsername = async (name) => {
  const baseUsername = String(name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 24);

  let username = baseUsername || "user";
  let counter = 1;

  while (await User.findOne({ username })) {
    counter += 1;

    const suffix = String(counter);
    const maxBaseLength = 30 - suffix.length;

    username =
      baseUsername.slice(0, maxBaseLength) + suffix;
  }

  return username;
};

// SIGNUP
const signup = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      password,
      referralCode,
    } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, phone and password are required",
      });
    }

    const normalizedPhone = normalizeNigeriaPhone(phone);
    if (!normalizedPhone) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid Nigerian mobile number with exactly 11 digits, for example 08012345678.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const existingPhone = await User.findOne({
      phone: { $in: getNigeriaPhoneCandidates(normalizedPhone) },
    });

    if (existingPhone) {
      return res.status(409).json({
        success: false,
        message: "Phone number already registered",
      });
    }

    if (email) {
      const existingEmail = await User.findOne({ email });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "Email already registered",
        });
      }
    }

    // Find referrer if referral code was provided
    let referredBy = null;

    if (referralCode) {
      const referrer = await User.findOne({
        referralCode: String(referralCode).trim().toUpperCase(),
      });

      if (!referrer) {
        return res.status(400).json({
          success: false,
          message: "Invalid referral code",
        });
      }

      referredBy = referrer._id;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newReferralCode = await generateReferralCode();

    const newUsername = await generateUsername(name);

    const user = await User.create({
      username: newUsername,
      name,
      phone: normalizedPhone,
      email: email || undefined,
      password: hashedPassword,
      referralCode: newReferralCode,
      referredBy,
    });

    const token = generateToken(user._id, user.tokenVersion);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        phone: user.phone,
        email: user.email,
        walletBalance: user.walletBalance,
        isVerified: user.isVerified,
        referralCode: user.referralCode,
        referredBy: user.referredBy,
      },
    });
  } catch (error) {
    console.error("Signup error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error during signup",
    });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Phone and password are required",
      });
    }

    const normalizedPhone = normalizeNigeriaPhone(phone, { allowLegacyTenDigit: true });
    if (!normalizedPhone) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid Nigerian mobile number, such as 08012345678 or +2348012345678.",
      });
    }

    const user = await User.findOne({
      phone: { $in: getNigeriaPhoneCandidates(normalizedPhone) },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid phone or password",
      });
    }

    if (user.accountStatus !== "active") {
      return res.status(403).json({
        success: false,
        message: "Account is suspended",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid phone or password",
      });
    }

    if (user.twoFactorEnabled) {
      try {
        const challenge = await createLoginChallenge(user);
        return res.json({
          success: true,
          twoFactorRequired: true,
          challengeToken: challenge.challengeToken,
          emailHint: challenge.emailHint,
        });
      } catch (error) {
        console.error("Send login email verification code error:", error.message);
        return res.status(503).json({
          success: false,
          message: error.code === "TWO_FACTOR_EMAIL_MISSING"
            ? error.message
            : "Could not send a login verification code. Please try again later.",
        });
      }
    }

    const token = generateToken(user._id, user.tokenVersion);

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        username: user.username || null,
        name: user.name,
        phone: user.phone,
        email: user.email,
        walletBalance: user.walletBalance,
        isVerified: user.isVerified,
        referralCode: user.referralCode,
        referredBy: user.referredBy,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};



const resetPasswordFromFirebase = async (req, res) => {
  try {
    const idToken = String(req.body.idToken || "");
    const password = String(req.body.password || "");
    if (!idToken || idToken.length > 5000 || password.length < 6 || password.length > 72
      || Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({ success: false, message: "Invalid reset request. Please try again." });
    }
    const identity = await verifyFirebaseEmailIdToken(idToken);
    const user = await User.findOne({ email: identity.email }).select("+firebaseUid");
    if (!user) return res.status(404).json({ success: false, message: "This email is not connected to a MAMU account." });
    user.firebaseUid = identity.uid;
    user.password = await bcrypt.hash(password, 12);
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    if (isEmailConfigured()) {
      sendPasswordChangedEmail(user.email).catch((error) => console.error("Password change notification failed:", error.message));
    }
    return res.json({ success: true, message: "Password changed successfully." });
  } catch (error) {
    const notConfigured = error.code?.startsWith("FIREBASE_ADMIN_") || error.code === "PASSWORD_RESET_ENCRYPTION_NOT_CONFIGURED";
    return res.status(notConfigured ? 503 : 401).json({ success: false, message: "Firebase reset verification failed. Request a fresh reset." });
  }
};

const PASSWORD_RESET_OTP_MESSAGE =
  "If an account with that email can be recovered, a reset code will be sent shortly.";
const PASSWORD_RESET_OTP_INVALID = "The code is invalid or expired. Request a new code and try again.";
const PASSWORD_RESET_OTP_LIFETIME_MS = 10 * 60 * 1000;
const PASSWORD_RESET_OTP_COOLDOWN_MS = 60 * 1000;
const PASSWORD_RESET_OTP_MAX_ATTEMPTS = 5;

const normalizeResetEmail = (value) => String(value || "").trim().toLowerCase();
const validResetEmail = (email) => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const requestPasswordResetOtp = async (req, res) => {
  if (!isEmailJsOtpConfigured() || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return res.status(503).json({ success: false, message: "Email password recovery is not configured yet." });
  }
  const email = normalizeResetEmail(req.body.email);
  if (!validResetEmail(email)) return res.json({ success: true, message: PASSWORD_RESET_OTP_MESSAGE });

  try {
    const candidate = await User.findOne({ email }).select("_id email");
    if (candidate && !(await PasswordResetOperation.exists({ user: candidate._id, status: "pending" }))) {
      const now = new Date();
      const otp = generateOtp();
      const otpHash = hashOtp({ otp, userId: String(candidate._id), secret: process.env.JWT_SECRET });
      const user = await User.findOneAndUpdate({
        _id: candidate._id,
        $or: [
          { passwordResetOtpRequestedAt: null },
          { passwordResetOtpRequestedAt: { $exists: false } },
          { passwordResetOtpRequestedAt: { $lte: new Date(now.getTime() - PASSWORD_RESET_OTP_COOLDOWN_MS) } },
        ],
      }, { $set: {
        passwordResetOtpHash: otpHash,
        passwordResetOtpExpires: new Date(now.getTime() + PASSWORD_RESET_OTP_LIFETIME_MS),
        passwordResetOtpAttempts: 0,
        passwordResetOtpRequestedAt: now,
        passwordResetTokenHash: null,
        passwordResetExpires: null,
        passwordResetRequestedAt: null,
        passwordResetGrantHash: null,
        passwordResetGrantExpires: null,
        passwordResetGrantLockUntil: null,
      } }, { new: true }).select("email");
      if (user) {
        try {
          await sendEmailJsPasswordResetOtp({ to: user.email, otp });
        } catch (emailError) {
          await User.updateOne({ _id: user._id, passwordResetOtpHash: otpHash }, {
            $set: { passwordResetOtpHash: null, passwordResetOtpExpires: null },
          });
          console.error("Password reset OTP delivery failed:", String(emailError.code || "EMAILJS_DELIVERY_FAILED"), String(emailError.message || "").slice(0, 350));
        }
      }
    }
    return res.json({ success: true, message: PASSWORD_RESET_OTP_MESSAGE });
  } catch (error) {
    console.error("Password reset OTP request failed:", String(error.code || "REQUEST_FAILED"));
    return res.json({ success: true, message: PASSWORD_RESET_OTP_MESSAGE });
  }
};

const verifyPasswordResetOtp = async (req, res) => {
  const email = normalizeResetEmail(req.body.email);
  const otp = String(req.body.otp || "").trim();
  if (!validResetEmail(email) || !/^\d{6}$/.test(otp) || !process.env.JWT_SECRET) {
    return res.status(400).json({ success: false, message: PASSWORD_RESET_OTP_INVALID });
  }

  try {
    const user = await User.findOne({ email }).select(
      "+passwordResetOtpHash +passwordResetOtpExpires +passwordResetOtpAttempts"
    );
    const now = new Date();
    if (!user || !user.passwordResetOtpHash || !user.passwordResetOtpExpires
      || user.passwordResetOtpExpires <= now || user.passwordResetOtpAttempts >= PASSWORD_RESET_OTP_MAX_ATTEMPTS) {
      return res.status(400).json({ success: false, message: PASSWORD_RESET_OTP_INVALID });
    }

    const submittedHash = hashOtp({ otp, userId: String(user._id), secret: process.env.JWT_SECRET });
    if (!safeEqualHex(user.passwordResetOtpHash, submittedHash)) {
      await User.updateOne({
        _id: user._id,
        passwordResetOtpHash: user.passwordResetOtpHash,
        passwordResetOtpExpires: { $gt: now },
        passwordResetOtpAttempts: { $lt: PASSWORD_RESET_OTP_MAX_ATTEMPTS },
      }, { $inc: { passwordResetOtpAttempts: 1 } });
      return res.status(400).json({ success: false, message: PASSWORD_RESET_OTP_INVALID });
    }

    const resetGrant = crypto.randomBytes(32).toString("hex");
    const claimed = await User.findOneAndUpdate({
      _id: user._id,
      passwordResetOtpHash: user.passwordResetOtpHash,
      passwordResetOtpExpires: { $gt: now },
      passwordResetOtpAttempts: { $lt: PASSWORD_RESET_OTP_MAX_ATTEMPTS },
    }, {
      $set: {
        passwordResetOtpHash: null,
        passwordResetOtpExpires: null,
        passwordResetOtpAttempts: 0,
        passwordResetGrantHash: hashResetGrant(resetGrant),
        passwordResetGrantExpires: new Date(now.getTime() + PASSWORD_RESET_OTP_LIFETIME_MS),
        passwordResetGrantLockUntil: null,
      },
    }, { new: true });

    if (!claimed) return res.status(400).json({ success: false, message: PASSWORD_RESET_OTP_INVALID });
    return res.json({ success: true, resetGrant, message: "Email verified. Choose a new password." });
  } catch (error) {
    console.error("Password reset OTP verification failed:", error.message);
    return res.status(500).json({ success: false, message: "Unable to verify the code right now." });
  }
};

const completePasswordResetOtp = async (req, res) => {
  const resetGrant = String(req.body.resetGrant || "");
  const password = String(req.body.password || "");
  if (!/^[a-f0-9]{64}$/i.test(resetGrant) || password.length < 6 || password.length > 72 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ success: false, message: "Use a valid reset session and a password between 6 and 72 characters." });
  }

  const grantHash = hashResetGrant(resetGrant);
  let user;
  let operation;
  try {
    if (!process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
      const now = new Date();
      const passwordHash = await bcrypt.hash(password, 12);
      user = await User.findOneAndUpdate({
        passwordResetGrantHash: grantHash,
        passwordResetGrantExpires: { $gt: now },
      }, {
        $set: {
          password: passwordHash,
          passwordResetOtpHash: null,
          passwordResetOtpExpires: null,
          passwordResetOtpAttempts: 0,
          passwordResetOtpRequestedAt: null,
          passwordResetGrantHash: null,
          passwordResetGrantExpires: null,
          passwordResetGrantLockUntil: null,
          passwordResetTokenHash: null,
          passwordResetExpires: null,
          passwordResetRequestedAt: null,
          passwordRecoveryCodeHash: null,
          passwordRecoveryExpires: null,
          passwordRecoveryAttempts: 0,
          twoFactorLoginChallengeHash: null,
          twoFactorLoginChallengeExpires: null,
          twoFactorLoginOtpHash: null,
          twoFactorLoginOtpExpires: null,
          twoFactorLoginOtpAttempts: 0,
          twoFactorLoginOtpRequestedAt: null,
        },
        $inc: { tokenVersion: 1 },
      }, { new: true }).select("email");
      if (!user) return res.status(400).json({ success: false, message: "Reset session expired. Request a new code." });
      if (user.email && isEmailConfigured()) sendPasswordChangedEmail(user.email).catch((error) => console.error("Password change notification failed:", String(error.code || "EMAIL_FAILED")));
      return res.json({ success: true, message: "Password changed. Log in with your phone number and new password." });
    }

    const existingOperation = await PasswordResetOperation.findOne({ resetKey: grantHash, status: "pending" }).select("+passwordHash");
    if (existingOperation) {
      if (!existingOperation.passwordHash || !(await bcrypt.compare(password, existingOperation.passwordHash))) {
        return res.status(409).json({ success: false, pending: true, message: "A verified password update is still syncing. Please wait and try logging in shortly." });
      }
      operation = existingOperation;
    } else {
      const now = new Date();
      user = await User.findOneAndUpdate({
        passwordResetGrantHash: grantHash,
        passwordResetGrantExpires: { $gt: now },
        $or: [{ passwordResetGrantLockUntil: null }, { passwordResetGrantLockUntil: { $lt: now } }],
      }, { $set: { passwordResetGrantLockUntil: new Date(now.getTime() + 90 * 1000) } }, { new: true })
        .select("+passwordResetGrantHash +passwordResetGrantExpires +firebaseUid");
      if (!user) return res.status(400).json({ success: false, message: "Reset session expired. Request a new code." });

      const passwordHash = await bcrypt.hash(password, 12);
      operation = await createPasswordResetOperation({ user, password, passwordHash, resetKey: grantHash });
    }

    const result = await processImmediatePasswordReset(operation._id);
    if (!result.completed) return res.status(202).json({ success: true, pending: true, message: "Password synchronization is queued securely. Please try logging in shortly." });
    if (user?.email && isEmailConfigured()) sendPasswordChangedEmail(user.email).catch((error) => console.error("Password change notification failed:", String(error.code || "EMAIL_FAILED")));
    return res.json({ success: true, message: "Password changed. Log in with your phone number and new password." });
  } catch (error) {
    if (user?._id) await User.updateOne({ _id: user._id, passwordResetGrantHash: grantHash }, { $set: { passwordResetGrantLockUntil: null } }).catch(() => {});
    console.error("Email OTP password reset queued:", String(error.code || "SYNC_PENDING"));
    const notConfigured = error.code?.startsWith("FIREBASE_ADMIN_") || error.code === "PASSWORD_RESET_ENCRYPTION_NOT_CONFIGURED";
    if (notConfigured || error.code === "FIREBASE_ACCOUNT_MISMATCH" || error.code === "FIREBASE_ACCOUNT_NOT_LINKED") {
      return res.status(notConfigured ? 503 : 409).json({ success: false, message: "Password synchronization needs support. Your verified recovery request is safely retained." });
    }
    return res.status(202).json({ success: true, pending: true, message: "Password synchronization is queued securely. Please try logging in shortly." });
  }
};

const reconcilePasswordResetOperationsCron = async (req, res) => {
  const configuredSecret = process.env.CRON_SECRET;
  const supplied = Buffer.from(String(req.headers.authorization || ""));
  const expected = Buffer.from(configuredSecret ? `Bearer ${configuredSecret}` : "");
  if (!configuredSecret) return res.status(503).json({ success: false, message: "Cron authentication is not configured" });
  if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
  try {
    const summary = await runPasswordResetReconciliation({ limit: 10 });
    return res.json({ success: true, summary });
  } catch (error) {
    console.error("Password reset reconciliation cron failed:", String(error.code || "RECONCILIATION_FAILED"));
    return res.status(500).json({ success: false, message: "Could not reconcile pending password resets" });
  }
};

const PASSWORD_RESET_MESSAGE =
  "If an account with that email can be recovered, reset instructions will be sent shortly.";

const requestPasswordReset = async (req, res) => {
  if (!isEmailConfigured()) {
    return res.status(503).json({
      success: false,
      message: "Password recovery email is not available yet. Please contact support.",
    });
  }

  const email = String(req.body.email || "").trim().toLowerCase();
  if (!email || email.length > 254) {
    return res.json({ success: true, message: PASSWORD_RESET_MESSAGE });
  }

  try {
    const user = await User.findOne({ email }).select("+passwordResetRequestedAt");
    const cooldownMs = 60 * 1000;
    const lastRequest = user?.passwordResetRequestedAt?.getTime() || 0;

    if (user && user.email && Date.now() - lastRequest >= cooldownMs) {
      const rawToken = crypto.randomBytes(32).toString("hex");
      user.passwordResetTokenHash = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");
      user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000);
      user.passwordResetRequestedAt = new Date();
      await user.save();

      try {
        await sendPasswordResetEmail({ to: user.email, token: rawToken });
      } catch (emailError) {
        user.passwordResetTokenHash = null;
        user.passwordResetExpires = null;
        await user.save();
        console.error("Password reset email delivery failed:", emailError.message);
      }
    }

    return res.json({ success: true, message: PASSWORD_RESET_MESSAGE });
  } catch (error) {
    console.error("Password reset request failed:", error.message);
    return res.json({ success: true, message: PASSWORD_RESET_MESSAGE });
  }
};

const resetPassword = async (req, res) => {
  try {
    const rawToken = String(req.body.token || "");
    const password = String(req.body.password || "");
    if (!/^[a-f0-9]{64}$/i.test(rawToken) || password.length < 6 || password.length > 72 || Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({ success: false, message: "This reset link is invalid or expired, or the password is too long. Request a new one." });
    }
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const resetKey = `legacy-${tokenHash}`;
    let operation = await PasswordResetOperation.findOne({ resetKey, status: "pending" });
    let user;
    if (!operation) {
      user = await User.findOne({ passwordResetTokenHash: tokenHash, passwordResetExpires: { $gt: new Date() } }).select("+firebaseUid");
      if (!user) return res.status(400).json({ success: false, message: "This reset link is invalid or expired. Request a new one." });
      const passwordHash = await bcrypt.hash(password, 12);
      try {
        operation = await createPasswordResetOperation({ user, password, passwordHash, resetKey });
      } catch (error) {
        throw error;
      }
      await User.updateOne({ _id: user._id, passwordResetTokenHash: tokenHash }, { $set: { passwordResetTokenHash: null, passwordResetExpires: null, passwordResetRequestedAt: null } });
    }
    const result = await processImmediatePasswordReset(operation._id);
    if (!result.completed) return res.status(202).json({ success: true, pending: true, message: "Password synchronization is queued securely. Please try logging in shortly." });
    if (user?.email && isEmailConfigured()) sendPasswordChangedEmail(user.email).catch((error) => console.error("Password change notification failed:", String(error.code || "EMAIL_FAILED")));
    return res.json({ success: true, message: "Password changed. Please log in with your new password." });
  } catch (error) {
    console.error("Password reset failed:", String(error.code || "SYNC_PENDING"));
    if (error.code === "FIREBASE_ACCOUNT_MISMATCH" || error.code === "FIREBASE_ACCOUNT_NOT_LINKED") {
      return res.status(409).json({ success: false, message: "This Firebase account needs support to be linked safely." });
    }
    if (error.code === "PASSWORD_RESET_ENCRYPTION_NOT_CONFIGURED") {
      return res.status(503).json({ success: false, message: "Password recovery is not configured. Contact support." });
    }
    return res.status(202).json({ success: true, pending: true, message: "Password synchronization is queued securely. Please try logging in shortly." });
  }
};

// WHATSAPP-ASSISTED PASSWORD RECOVERY
const resetPasswordWithRecoveryCode = async (req, res) => {
  try {
    const phone = String(req.body.phone || "").trim();
    const code = String(req.body.code || "").trim().toUpperCase();
    const password = String(req.body.password || "");

    if (!phone || !/^[A-F0-9]{8}$/.test(code) || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Phone number, valid recovery code, and a password of at least 6 characters are required."
      });
    }

    const normalizedPhone = normalizeNigeriaPhone(phone);
    if (!normalizedPhone) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number or recovery code."
      });
    }
    const candidates = getNigeriaPhoneCandidates(normalizedPhone);
    if (!Array.isArray(candidates) || candidates.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number or recovery code."
      });
    }

    const user = await User.findOne({ phone: { $in: candidates } }).select(
      "+passwordRecoveryCodeHash +passwordRecoveryExpires +passwordRecoveryAttempts"
    );

    const invalid = () => res.status(400).json({
      success: false,
      message: "Invalid or expired recovery code."
    });

    if (!user || !user.passwordRecoveryCodeHash) return invalid();

    if (!user.passwordRecoveryExpires || user.passwordRecoveryExpires.getTime() <= Date.now()) {
      user.passwordRecoveryCodeHash = null;
      user.passwordRecoveryExpires = null;
      user.passwordRecoveryAttempts = 0;
      await user.save();
      return invalid();
    }

    if ((user.passwordRecoveryAttempts || 0) >= 5) return invalid();

    const submittedHash = crypto.createHash("sha256").update(code).digest();
    const storedHash = Buffer.from(user.passwordRecoveryCodeHash, "hex");

    if (storedHash.length !== submittedHash.length ||
        !crypto.timingSafeEqual(storedHash, submittedHash)) {
      user.passwordRecoveryAttempts = (user.passwordRecoveryAttempts || 0) + 1;
      if (user.passwordRecoveryAttempts >= 5) {
        user.passwordRecoveryCodeHash = null;
        user.passwordRecoveryExpires = null;
      }
      await user.save();
      return invalid();
    }

    user.password = await bcrypt.hash(password, 12);
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    user.passwordRecoveryCodeHash = null;
    user.passwordRecoveryExpires = null;
    user.passwordRecoveryAttempts = 0;
    user.passwordRecoveryRequestedAt = null;
    user.passwordResetTokenHash = null;
    user.passwordResetExpires = null;
    user.passwordResetRequestedAt = null;

    await user.save();

    if (isEmailConfigured()) {
      Promise.resolve(sendPasswordChangedEmail(user.email)).catch(() => {});
    }

    return res.json({
      success: true,
      message: "Password changed successfully. Please log in."
    });
  } catch (error) {
    console.error("Recovery password reset error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to reset password right now."
    });
  }
};

// SET TRANSACTION PIN
const setTransactionPin = async (req, res) => {
  try {
    const { pin } = req.body;

    if (!/^\d{4}$/.test(String(pin || ""))) {
      return res.status(400).json({
        success: false,
        message: "Transaction PIN must be exactly 4 digits",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.transactionPinHash) {
      return res.status(400).json({
        success: false,
        message: "Transaction PIN already exists. Use reset PIN.",
      });
    }

    user.transactionPinHash = await bcrypt.hash(String(pin), 12);

    await user.save();

    res.json({
      success: true,
      message: "Transaction PIN set successfully",
    });
  } catch (error) {
    console.error("Set transaction PIN error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to set transaction PIN",
    });
  }
};

// RESET TRANSACTION PIN
const resetTransactionPin = async (req, res) => {
  try {
    const { password, newPin } = req.body;

    if (!password || !newPin) {
      return res.status(400).json({
        success: false,
        message: "Login password and new PIN are required",
      });
    }

    if (!/^\d{4}$/.test(String(newPin))) {
      return res.status(400).json({
        success: false,
        message: "Transaction PIN must be exactly 4 digits",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Incorrect login password",
      });
    }

    user.transactionPinHash = await bcrypt.hash(
      String(newPin),
      12
    );

    await user.save();

    res.json({
      success: true,
      message: "Transaction PIN changed successfully",
    });
  } catch (error) {
    console.error("Reset transaction PIN error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to reset transaction PIN",
    });
  }
};

module.exports = {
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
};
