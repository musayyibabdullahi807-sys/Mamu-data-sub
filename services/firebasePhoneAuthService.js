const firebaseConfig = require("../frontend/firebase-config.json");

const verifyFirebasePhoneIdentity = async (idToken) => {
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
    signal: AbortSignal.timeout(10000),
  });
  const result = await response.json().catch(() => ({}));
  const user = result.users?.[0];
  if (!response.ok || !user?.phoneNumber) {
    const error = new Error("Firebase could not verify the phone token.");
    error.status = 400;
    error.publicMessage = "SMS verification failed or expired. Please try again.";
    throw error;
  }
  return { phone: user.phoneNumber, uid: user.localId };
};

const verifyFirebasePhoneToken = async (idToken) => (await verifyFirebasePhoneIdentity(idToken)).phone;

module.exports = { verifyFirebasePhoneToken, verifyFirebasePhoneIdentity };
