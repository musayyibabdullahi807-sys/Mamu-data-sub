const { cert, getApps, initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const firebaseConfig = require("../frontend/firebase-config.json");
const { normalizeNigeriaPhone } = require("../utils/nigeriaPhone");
const ensureFirebaseUidIndex = require("./firebaseUidIndex");

let cachedAuth;

const getFirebaseAdminAuth = () => {
  if (cachedAuth) return cachedAuth;
  const rawCredentials = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!rawCredentials) {
    const error = new Error("Firebase Admin credentials are not configured.");
    error.code = "FIREBASE_ADMIN_NOT_CONFIGURED";
    throw error;
  }

  let serviceAccount;
  try {
    serviceAccount = JSON.parse(rawCredentials);
  } catch (_) {
    const error = new Error("Firebase Admin credentials are invalid.");
    error.code = "FIREBASE_ADMIN_INVALID_CONFIG";
    throw error;
  }

  if (!serviceAccount.project_id || serviceAccount.project_id !== firebaseConfig.projectId) {
    const error = new Error("Firebase Admin credentials do not match the configured Firebase project.");
    error.code = "FIREBASE_ADMIN_PROJECT_MISMATCH";
    throw error;
  }

  const appName = "mamu-password-reset-admin";
  const app = getApps().find((candidate) => candidate.name === appName)
    || initializeApp({ credential: cert(serviceAccount), projectId: serviceAccount.project_id }, appName);
  cachedAuth = getAuth(app);
  return cachedAuth;
};

const lookupOrNull = async (lookup) => {
  try {
    return await lookup();
  } catch (error) {
    if (error.code === "auth/user-not-found") return null;
    throw error;
  }
};

const updateFirebasePasswordWithAuth = async (auth, { email, phone, firebaseUid, password }) => {
  const byEmail = await lookupOrNull(() => auth.getUserByEmail(email));
  const byUid = firebaseUid ? await lookupOrNull(() => auth.getUser(firebaseUid)) : null;
  if (firebaseUid && !byUid) {
    const error = new Error("The linked Firebase account no longer exists.");
    error.code = "FIREBASE_ACCOUNT_MISMATCH";
    throw error;
  }
  const nationalPhone = normalizeNigeriaPhone(phone, { allowLegacyTenDigit: true });
  if (!nationalPhone) throw new Error("MAMU phone number is invalid for Firebase account matching.");
  const normalizedPhone = `+234${nationalPhone.slice(1)}`;
  const byPhone = await lookupOrNull(() => auth.getUserByPhoneNumber(normalizedPhone));

  if (byEmail && byPhone && byEmail.uid !== byPhone.uid) {
    const error = new Error("Firebase email and phone belong to different accounts.");
    error.code = "FIREBASE_ACCOUNT_MISMATCH";
    throw error;
  }

  if (byUid && ((byEmail && byEmail.uid !== byUid.uid) || (byPhone && byPhone.uid !== byUid.uid))) {
    const error = new Error("Stored Firebase UID conflicts with the MAMU email or phone.");
    error.code = "FIREBASE_ACCOUNT_MISMATCH";
    throw error;
  }
  const target = byUid || byEmail || byPhone;
  if (target) {
    if (target.email && target.email.toLowerCase() !== email.toLowerCase()) {
      const error = new Error("Firebase phone is already linked to a different email.");
      error.code = "FIREBASE_ACCOUNT_MISMATCH";
      throw error;
    }
    if (target.phoneNumber && target.phoneNumber !== normalizedPhone) {
      const error = new Error("Firebase phone does not match the MAMU account.");
      error.code = "FIREBASE_ACCOUNT_MISMATCH";
      throw error;
    }
    const properties = { password, emailVerified: true };
    if (!target.email) {
      properties.email = email;
      properties.emailVerified = true;
    }
    if (!target.phoneNumber) {
      if (byPhone && byPhone.uid !== target.uid) {
        const error = new Error("Firebase phone belongs to another account.");
        error.code = "FIREBASE_ACCOUNT_MISMATCH";
        throw error;
      }
      properties.phoneNumber = normalizedPhone;
    }
    await auth.updateUser(target.uid, properties);
    return target.uid;
  }

  const error = new Error("No existing Firebase account matches this MAMU user.");
  error.code = "FIREBASE_ACCOUNT_NOT_LINKED";
  throw error;
};

const updateFirebasePassword = async (options) => {
  const auth = getFirebaseAdminAuth();
  await ensureFirebaseUidIndex();
  return updateFirebasePasswordWithAuth(auth, options);
};

const verifyFirebaseEmailIdToken = async (idToken) => {
  const auth = getFirebaseAdminAuth();
  const decoded = await auth.verifyIdToken(idToken, true);
  if (!decoded.email || decoded.email_verified !== true) {
    const error = new Error("Firebase account email is not verified.");
    error.code = "FIREBASE_EMAIL_NOT_VERIFIED";
    throw error;
  }
  return { uid: decoded.uid, email: decoded.email.toLowerCase() };
};

module.exports = { getFirebaseAdminAuth, updateFirebasePassword, updateFirebasePasswordWithAuth, verifyFirebaseEmailIdToken };
