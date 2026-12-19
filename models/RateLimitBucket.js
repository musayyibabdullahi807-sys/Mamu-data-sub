const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  _id: { type: String },
  windowStartedAt: { type: Date, required: true },
  count: { type: Number, required: true, default: 0 },
  expireAt: { type: Date, required: true },
}, { versionKey: false, collection: "rate_limit_buckets" });
schema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.models.RateLimitBucket || mongoose.model("RateLimitBucket", schema);
