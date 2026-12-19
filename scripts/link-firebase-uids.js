require("dotenv").config();
const mongoose = require("mongoose");
mongoose.set("autoIndex", false);
const connectDB = require("../config/database");
const User = require("../models/User");
const { getFirebaseAdminAuth } = require("../services/firebaseAdminAuthService");
const { normalizeNigeriaPhone } = require("../utils/nigeriaPhone");

const run = async () => {
  const apply = process.argv.includes("--apply");
  if (apply && process.env.CONFIRM_FIREBASE_UID_LINK !== "yes") {
    throw new Error("Set CONFIRM_FIREBASE_UID_LINK=yes to confirm the MongoDB UID migration.");
  }
  await connectDB();
  const auth = getFirebaseAdminAuth();
  if (apply) await User.collection.createIndex({ firebaseUid: 1 }, { unique: true, sparse: true });
  const stats = { examined: 0, linked: 0, alreadyLinked: 0, skipped: 0, conflicts: 0 };
  const cursor = User.find({ email: { $type: "string", $ne: "" }, $or: [{ firebaseUid: null }, { firebaseUid: { $exists: false } }] }).select("email phone").cursor();
  for await (const user of cursor) {
    stats.examined += 1;
    try {
      const email = String(user.email).trim().toLowerCase();
      const phoneDigits = normalizeNigeriaPhone(user.phone, { allowLegacyTenDigit: true });
      if (!phoneDigits) { stats.skipped += 1; continue; }
      const phoneNumber = `+234${phoneDigits.slice(1)}`;
      const byEmail = await auth.getUserByEmail(email);
      const byPhone = await auth.getUserByPhoneNumber(phoneNumber);
      if (!byEmail.emailVerified || String(byEmail.email || "").toLowerCase() !== email || byEmail.uid !== byPhone.uid) {
        stats.conflicts += 1;
        continue;
      }
      if (apply) {
        const result = await User.updateOne({ _id: user._id, $or: [{ firebaseUid: null }, { firebaseUid: { $exists: false } }] }, { $set: { firebaseUid: byEmail.uid } });
        if (result.modifiedCount) stats.linked += 1;
        else stats.alreadyLinked += 1;
      } else {
        stats.linked += 1;
      }
    } catch (error) {
      if (error.code === "auth/user-not-found") stats.skipped += 1;
      else if (error.code === 11000) stats.conflicts += 1;
      else throw error;
    }
  }
  console.log(JSON.stringify({ mode: apply ? "apply" : "dry-run", ...stats }));
  process.exitCode = stats.conflicts ? 2 : 0;
};
run().catch((error) => { console.error("Firebase UID migration failed:", String(error.code || "MIGRATION_FAILED")); process.exitCode = 1; }).finally(async () => { await mongoose.disconnect(); });
