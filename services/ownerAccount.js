const { ADMIN_USER_ID } = require("../middleware/adminOnly");

function isOwnerAccount(userOrId) {
  const id = userOrId?._id || userOrId;
  return String(id || "").toLowerCase() === ADMIN_USER_ID;
}

module.exports = { OWNER_ACCOUNT_ID: ADMIN_USER_ID, isOwnerAccount };
