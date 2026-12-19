const User = require("../models/User");

let indexPromise;
const ensureFirebaseUidIndex = async () => {
  if (!indexPromise) {
    indexPromise = User.collection.createIndex({ firebaseUid: 1 }, { unique: true, sparse: true })
      .catch((error) => { indexPromise = null; throw error; });
  }
  return indexPromise;
};

module.exports = ensureFirebaseUidIndex;
