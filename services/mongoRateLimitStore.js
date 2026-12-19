const crypto = require("crypto");
const RateLimitBucket = require("../models/RateLimitBucket");
let ttlIndexPromise;
const ensureTtlIndex = () => {
  if (!ttlIndexPromise) {
    ttlIndexPromise = RateLimitBucket.collection.createIndex({ expireAt: 1 }, { expireAfterSeconds: 0 })
      .catch((error) => { ttlIndexPromise = null; throw error; });
  }
  return ttlIndexPromise;
};

class MongoRateLimitStore {
  constructor(namespace) {
    this.namespace = namespace;
    this.windowMs = 15 * 60 * 1000;
  }

  init(options) {
    this.windowMs = options.windowMs;
  }

  async increment(key) {
    await ensureTtlIndex();
    const id = crypto.createHash("sha256").update(`${this.namespace}:${key}`).digest("hex");
    const now = new Date();
    const expires = new Date(now.getTime() + this.windowMs * 2);
    try {
      await RateLimitBucket.collection.updateOne(
        { _id: id },
        { $setOnInsert: { windowStartedAt: new Date(0), count: 0, expireAt: expires } },
        { upsert: true }
      );
    } catch (error) {
      if (error.code !== 11000) throw error;
    }

    const cutoff = new Date(now.getTime() - this.windowMs);
    const expired = { $lte: ["$windowStartedAt", cutoff] };
    const doc = await RateLimitBucket.collection.findOneAndUpdate(
      { _id: id },
      [{ $set: {
        windowStartedAt: { $cond: [expired, now, "$windowStartedAt"] },
        count: { $cond: [expired, 1, { $add: ["$count", 1] }] },
        expireAt: expires,
      } }],
      { returnDocument: "after" }
    );
    if (doc) return { totalHits: doc.count, resetTime: new Date(doc.windowStartedAt.getTime() + this.windowMs) };
    const current = await RateLimitBucket.collection.findOne({ _id: id });
    if (!current) return this.increment(key);
    return { totalHits: current.count, resetTime: new Date(current.windowStartedAt.getTime() + this.windowMs) };
  }

  async decrement(key) {
    const id = crypto.createHash("sha256").update(`${this.namespace}:${key}`).digest("hex");
    await RateLimitBucket.collection.updateOne({ _id: id, count: { $gt: 0 } }, { $inc: { count: -1 } });
  }

  async resetKey(key) {
    const id = crypto.createHash("sha256").update(`${this.namespace}:${key}`).digest("hex");
    await RateLimitBucket.collection.deleteOne({ _id: id });
  }

  async shutdown() {}
}

module.exports = MongoRateLimitStore;
