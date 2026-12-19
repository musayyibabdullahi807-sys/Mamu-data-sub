const crypto = require("crypto");
const User = require("../models/User");
const PasswordResetOperation = require("../models/PasswordResetOperation");
const { updateFirebasePassword } = require("./firebaseAdminAuthService");

const encryptionKey = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    const error = new Error("JWT_SECRET must contain at least 32 characters for password recovery encryption.");
    error.code = "PASSWORD_RESET_ENCRYPTION_NOT_CONFIGURED";
    throw error;
  }
  return Buffer.from(crypto.hkdfSync("sha256", secret, Buffer.from("mamu-password-reset"), Buffer.from("firebase-mongo-saga-v1"), 32));
};

const encryptPassword = (password) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(password, "utf8"), cipher.final()]);
  return { iv: iv.toString("hex"), tag: cipher.getAuthTag().toString("hex"), ciphertext: ciphertext.toString("hex") };
};

const decryptPassword = (data) => {
  const decipher = crypto.createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(data.iv, "hex"));
  decipher.setAuthTag(Buffer.from(data.tag, "hex"));
  return Buffer.concat([decipher.update(Buffer.from(data.ciphertext, "hex")), decipher.final()]).toString("utf8");
};

const createPasswordResetOperation = async ({ user, password, passwordHash, resetKey }) => {
  const encryptedPassword = encryptPassword(password);
  return PasswordResetOperation.create({
    user: user._id,
    firebaseUid: user.firebaseUid || null,
    email: String(user.email || "").trim().toLowerCase(),
    phone: user.phone,
    encryptedPassword,
    passwordHash,
    resetKey,
    nextAttemptAt: new Date(Date.now() + 120_000),
    leaseUntil: new Date(Date.now() + 120_000),
  });
};

const applyMongoPassword = async (operation, firebaseUid) => {
  const applied = await User.updateOne({
    _id: operation.user,
    lastPasswordResetOperationId: { $ne: operation._id },
  }, {
    $set: {
      password: operation.passwordHash,
      firebaseUid,
      lastPasswordResetOperationId: operation._id,
      passwordResetOtpHash: null,
      passwordResetOtpExpires: null,
      passwordResetOtpAttempts: 0,
      passwordResetTokenHash: null,
      passwordResetExpires: null,
      passwordResetRequestedAt: null,
      passwordResetGrantHash: null,
      passwordResetGrantExpires: null,
      passwordResetGrantLockUntil: null,
      passwordRecoveryCodeHash: null,
      passwordRecoveryExpires: null,
      passwordRecoveryAttempts: 0,
    },
    $inc: { tokenVersion: 1 },
  });
  if (!applied.matchedCount) {
    const alreadyApplied = await User.exists({ _id: operation.user, lastPasswordResetOperationId: operation._id });
    if (!alreadyApplied) throw new Error("PASSWORD_RESET_MONGO_USER_MISSING");
  }
};

const processPasswordResetOperation = async (operationId) => {
  const operation = await PasswordResetOperation.findOne({ _id: operationId, status: "pending" })
    .select("+encryptedPassword.iv +encryptedPassword.tag +encryptedPassword.ciphertext +passwordHash");
  if (!operation) return { completed: false, missing: true };
  const password = decryptPassword(operation.encryptedPassword);
  const firebaseUid = await updateFirebasePassword({
    email: operation.email,
    phone: operation.phone,
    firebaseUid: operation.firebaseUid,
    password,
  });
  await PasswordResetOperation.updateOne({ _id: operation._id, status: "pending" }, { $set: { firebaseUid } });
  operation.firebaseUid = firebaseUid;
  await applyMongoPassword(operation, firebaseUid);
  await PasswordResetOperation.updateOne({ _id: operation._id, status: "pending" }, {
    $set: { status: "completed", firebaseUid, completedAt: new Date(), encryptedPassword: {}, passwordHash: null, leaseUntil: null, lastErrorCode: null },
  });
  return { completed: true, firebaseUid };
};

const runPasswordResetReconciliation = async ({ limit = 10 } = {}) => {
  const summary = { claimed: 0, completed: 0, deferred: 0, errors: 0 };
  for (let i = 0; i < limit; i += 1) {
    const now = new Date();
    const operation = await PasswordResetOperation.findOneAndUpdate({
      status: "pending",
      nextAttemptAt: { $lte: now },
      $or: [{ leaseUntil: null }, { leaseUntil: { $lt: now } }],
    }, { $set: { leaseUntil: new Date(now.getTime() + 120_000) } }, { new: true, sort: { createdAt: 1 } });
    if (!operation) break;
    summary.claimed += 1;
    try {
      await processPasswordResetOperation(operation._id);
      summary.completed += 1;
    } catch (error) {
      summary.errors += 1;
      const attempts = (operation.attempts || 0) + 1;
      const delayMs = Math.min(60 * 60 * 1000, 30_000 * (2 ** Math.min(attempts - 1, 7)));
      const permanent = ["FIREBASE_ACCOUNT_MISMATCH", "FIREBASE_ACCOUNT_NOT_LINKED"].includes(error.code);
      await PasswordResetOperation.updateOne({ _id: operation._id, status: "pending" }, {
        $set: permanent
          ? { status: "failed", leaseUntil: null, encryptedPassword: {}, passwordHash: null, lastErrorCode: String(error.code).slice(0, 100) }
          : {
            leaseUntil: null,
            nextAttemptAt: new Date(Date.now() + delayMs),
            lastErrorCode: String(error.code || error.message || "SYNC_FAILED").slice(0, 100),
          },
        $inc: { attempts: 1 },
      });
      console.error("Password reset reconciliation deferred:", operation._id.toString(), String(error.code || "SYNC_FAILED"));
      summary.deferred += 1;
    }
  }
  return summary;
};

const processImmediatePasswordReset = async (operationId) => {
  try {
    const result = await processPasswordResetOperation(operationId);
    return result;
  } catch (error) {
    const operation = await PasswordResetOperation.findOne({ _id: operationId, status: "pending" });
    if (operation) {
      const permanent = ["FIREBASE_ACCOUNT_MISMATCH", "FIREBASE_ACCOUNT_NOT_LINKED"].includes(error.code);
      await PasswordResetOperation.updateOne({ _id: operationId, status: "pending" }, {
        $set: permanent
          ? { status: "failed", encryptedPassword: {}, passwordHash: null, leaseUntil: null, lastErrorCode: String(error.code).slice(0, 100) }
          : { nextAttemptAt: new Date(Date.now() + 30_000), leaseUntil: null, lastErrorCode: String(error.code || error.message || "SYNC_FAILED").slice(0, 100) },
        $inc: { attempts: 1 },
      });
    }
    throw error;
  }
};

module.exports = { encryptPassword, decryptPassword, createPasswordResetOperation, processImmediatePasswordReset, runPasswordResetReconciliation };
