const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  firebaseUid: { type: String, default: null },
  resetKey: { type: String, required: true, index: true, select: false },
  email: { type: String, required: true, lowercase: true },
  phone: { type: String, required: true },
  status: { type: String, enum: ["pending", "completed", "failed"], default: "pending", index: true },
  encryptedPassword: {
    iv: { type: String, select: false },
    tag: { type: String, select: false },
    ciphertext: { type: String, select: false },
  },
  passwordHash: { type: String, default: null, select: false },
  attempts: { type: Number, default: 0 },
  nextAttemptAt: { type: Date, default: Date.now, index: true },
  leaseUntil: { type: Date, default: null },
  lastErrorCode: { type: String, default: null },
  completedAt: { type: Date, default: null },
}, { timestamps: true });
schema.index({ status: 1, nextAttemptAt: 1, leaseUntil: 1, createdAt: 1 });
schema.index({ resetKey: 1, status: 1 });

module.exports = mongoose.models.PasswordResetOperation || mongoose.model("PasswordResetOperation", schema);
