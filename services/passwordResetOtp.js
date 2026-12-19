const crypto = require("crypto");

const generateOtp = () => String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");

const hashOtp = ({ otp, userId, secret }) =>
  crypto.createHmac("sha256", secret).update(`${userId}:${otp}`).digest("hex");

const hashResetGrant = (grant) => crypto.createHash("sha256").update(grant).digest("hex");

const safeEqualHex = (left, right) => {
  if (!/^[a-f0-9]{64}$/i.test(left || "") || !/^[a-f0-9]{64}$/i.test(right || "")) return false;
  return crypto.timingSafeEqual(Buffer.from(left, "hex"), Buffer.from(right, "hex"));
};

module.exports = { generateOtp, hashOtp, hashResetGrant, safeEqualHex };
