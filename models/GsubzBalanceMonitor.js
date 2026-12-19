const mongoose = require("mongoose");

const fundingEventSchema = new mongoose.Schema({
  previousBalance: { type: Number, required: true },
  currentBalance: { type: Number, required: true },
  increaseAmount: { type: Number, required: true },
  feeAmount: { type: Number, required: true },
  detectedAt: { type: Date, required: true },
}, { _id: false });

const gsubzBalanceMonitorSchema = new mongoose.Schema({
  _id: { type: String, default: "primary" },
  lastBalance: { type: Number, required: true },
  lastObservedAt: { type: Date, required: true },
  baselineAt: { type: Date, required: true },
  revision: { type: Number, default: 0 },
  totalFees: { type: Number, default: 0 },
  events: { type: [fundingEventSchema], default: [] },
}, { versionKey: false });

module.exports = mongoose.models.GsubzBalanceMonitor || mongoose.model("GsubzBalanceMonitor", gsubzBalanceMonitorSchema);
