const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },

    firebaseUid: { type: String, trim: true, unique: true, sparse: true, select: false },
    lastPasswordResetOperationId: { type: mongoose.Schema.Types.ObjectId, default: null, select: false },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    passwordResetTokenHash: { type: String, default: null, select: false },
    passwordResetExpires: { type: Date, default: null, select: false },
    passwordResetRequestedAt: { type: Date, default: null, select: false },
    passwordResetOtpHash: { type: String, default: null, select: false },
    passwordResetOtpExpires: { type: Date, default: null, select: false },
    passwordResetOtpAttempts: { type: Number, default: 0, select: false },
    passwordResetOtpRequestedAt: { type: Date, default: null, select: false },
    passwordResetGrantHash: { type: String, default: null, select: false },
    passwordResetGrantExpires: { type: Date, default: null, select: false },
    passwordResetGrantLockUntil: { type: Date, default: null, select: false },
    passwordRecoveryCodeHash: { type: String, default: null, select: false },
    passwordRecoveryExpires: { type: Date, default: null, select: false },
    passwordRecoveryAttempts: { type: Number, default: 0, select: false },
    passwordRecoveryRequestedAt: { type: Date, default: null, select: false },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorEnabledAt: { type: Date, default: null },
    twoFactorLoginChallengeHash: { type: String, default: null, select: false },
    twoFactorLoginChallengeExpires: { type: Date, default: null, select: false },
    twoFactorLoginOtpHash: { type: String, default: null, select: false },
    twoFactorLoginOtpExpires: { type: Date, default: null, select: false },
    twoFactorLoginOtpAttempts: { type: Number, default: 0, select: false },
    twoFactorLoginOtpRequestedAt: { type: Date, default: null, select: false },
    tokenVersion: { type: Number, default: 0 },

transactionPinHash: {
  type: String,
  default: null,
},

    passkeys: [{
      credentialID: { type: String, required: true },
      publicKey: { type: String, required: true },
      counter: { type: Number, default: 0 },
      transports: { type: [String], default: [] },
      createdAt: { type: Date, default: Date.now },
    }],
    passkeyChallenge: { type: String, default: null },
    passkeyChallengeType: { type: String, default: null },

    address: {
      type: String,
      trim: true,
    },

    state: {
      type: String,
      trim: true,
    },

    city: {
  type: String,
  trim: true,
},

profileLocationEditCount: {
  type: Number,
  default: 0,
  min: 0,
  max: 2,
},

accountType: {
      type: String,
      default: "Smart Earner",
      enum: ["Smart Earner"],
    },

    walletBalance: {
      type: Number,
      default: 0,
      min: 0,
    },

    transactionHistoryClearedAt: {
      type: Date,
      default: null,
    },

    squadVirtualAccount: {
      virtualAccountNumber: { type: String, trim: true },
      bankCode: { type: String, trim: true },
      bankName: { type: String, trim: true },
      accountName: { type: String, trim: true },
      customerIdentifier: { type: String, trim: true },
      createdAt: { type: Date },
    },
    marketplaceBusinessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MarketplaceSeller",
      default: null,
    },

    pushSubscriptions: {
      type: [{
        _id: false,
        endpoint: { type: String, required: true, trim: true },
        expirationTime: { type: Number, default: null },
        keys: {
          p256dh: { type: String, required: true },
          auth: { type: String, required: true },
        },
        updatedAt: { type: Date, default: Date.now },
      }],
      default: [],
      select: false,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    accountStatus: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },

    referralCode: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    referredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    referralEarnings: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
