const GsubzBalanceMonitor = require("../models/GsubzBalanceMonitor");

const FUNDING_FEE_NGN = 50;
const money = (amount) => Math.round((Number(amount) + Number.EPSILON) * 100) / 100;

function calculateGsubzBalanceIncrease(previousBalance, currentBalance) {
  const current = money(currentBalance);
  if (previousBalance === null || previousBalance === undefined) return { baseline: true, increased: false, increaseAmount: 0, feeAmount: 0 };
  const previous = money(previousBalance);
  const increaseAmount = money(current - previous);
  const increased = increaseAmount > 0;
  return { baseline: false, increased, increaseAmount: increased ? increaseAmount : 0, feeAmount: increased ? FUNDING_FEE_NGN : 0 };
}

async function recordGsubzBalance(balance, observedAt = new Date()) {
  const currentBalance = money(balance);
  if (!Number.isFinite(currentBalance) || currentBalance < 0) throw new TypeError("GSubz balance must be a non-negative amount.");

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const existing = await GsubzBalanceMonitor.findById("primary").lean();
    if (!existing) {
      try {
        await GsubzBalanceMonitor.create({ _id: "primary", lastBalance: currentBalance, lastObservedAt: observedAt, baselineAt: observedAt, revision: 0, totalFees: 0, events: [] });
        return { baseline: true, increased: false, increaseAmount: 0, feeAmount: 0 };
      } catch (error) {
        if (error.code === 11000) continue;
        throw error;
      }
    }

    const previousBalance = money(existing.lastBalance);
    const change = calculateGsubzBalanceIncrease(previousBalance, currentBalance);
    const event = change.increased ? {
      previousBalance,
      currentBalance,
      increaseAmount: change.increaseAmount,
      feeAmount: change.feeAmount,
      detectedAt: observedAt,
    } : null;
    const update = {
      $set: { lastBalance: currentBalance, lastObservedAt: observedAt },
      $inc: { revision: 1 },
    };
    if (event) {
      update.$inc.totalFees = FUNDING_FEE_NGN;
      update.$push = { events: event };
    }
    const result = await GsubzBalanceMonitor.updateOne({ _id: "primary", revision: existing.revision || 0 }, update);
    if (result.matchedCount === 1) return change;
  }
  throw new Error("Could not safely record the latest GSubz balance observation.");
}

async function getGsubzFundingEvents() {
  const monitor = await GsubzBalanceMonitor.findById("primary").select("events lastBalance lastObservedAt baselineAt totalFees").lean();
  return monitor || { events: [], lastBalance: null, lastObservedAt: null, baselineAt: null, totalFees: 0 };
}

module.exports = { FUNDING_FEE_NGN, calculateGsubzBalanceIncrease, recordGsubzBalance, getGsubzFundingEvents };
