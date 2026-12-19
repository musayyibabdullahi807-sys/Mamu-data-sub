const ADMIN_USER_ID = "6ab274d7c6cacf9e61d034f6";

module.exports = function adminOnly(req, res, next) {
  const userId = String(req.user?._id || "").trim().toLowerCase();
  if (userId !== ADMIN_USER_ID) {
    return res.status(403).json({ success: false, message: "Administrator access required" });
  }
  return next();
};
module.exports.ADMIN_USER_ID = ADMIN_USER_ID;
