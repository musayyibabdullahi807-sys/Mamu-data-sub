(() => {
  const configPromise = fetch("/firebase-config.json", { cache: "no-store" }).then((response) => {
    if (!response.ok) throw new Error("Firebase phone verification is not configured.");
    return response.json();
  });
  let firebasePromise;
  const confirmations = new Map();
  const verifiers = new Map();

  async function getFirebase() {
    if (!firebasePromise) {
      firebasePromise = configPromise.then(async (config) => {
        const sdk = window.MamuFirebaseSDK;
        if (!sdk) throw new Error("Firebase verification could not load. Refresh the page and try again.");
        const { appSdk, authSdk } = sdk;
        const app = appSdk.getApps().length ? appSdk.getApp() : appSdk.initializeApp(config);
        const auth = authSdk.getAuth(app);
        auth.languageCode = "en";
        await authSdk.setPersistence(auth, authSdk.inMemoryPersistence);
        return { authSdk, auth };
      });
    }
    return firebasePromise;
  }


  function toE164(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    if (/^0[789]\d{9}$/.test(digits)) return `+234${digits.slice(1)}`;
    if (/^234[789]\d{9}$/.test(digits)) return `+${digits}`;
    if (/^[789]\d{9}$/.test(digits)) return `+234${digits}`;
    throw new Error("Enter a valid Nigerian phone number.");
  }

  async function sendCode(phone, containerId) {
    let stage = "loading Firebase configuration";
    try {
      const config = await configPromise;
      const sdk = window.MamuFirebaseSDK;
      if (!sdk) throw new Error("Firebase verification could not load. Refresh the page and try again.");
      const { appSdk, authSdk } = sdk;
      const app = appSdk.getApps().length ? appSdk.getApp() : appSdk.initializeApp(config);
      const auth = authSdk.getAuth(app);
      auth.languageCode = "en";
      await authSdk.setPersistence(auth, authSdk.inMemoryPersistence);

      stage = "loading Firebase reCAPTCHA";
      const container = document.getElementById(containerId);
      if (!container) throw new Error("SMS verification could not start. Refresh the page and try again.");
      verifiers.get(containerId)?.clear();
      container.replaceChildren();
      const verifier = new authSdk.RecaptchaVerifier(auth, container, { size: "invisible" });
      verifiers.set(containerId, verifier);
      await verifier.render();

      stage = "requesting the SMS code";
      const confirmation = await authSdk.signInWithPhoneNumber(auth, toE164(phone), verifier);
      confirmations.set(containerId, confirmation);
      firebasePromise = Promise.resolve({ authSdk, auth });
      return true;
    } catch (error) {
      console.error(`[MAMU Firebase SMS] Failed while ${stage}:`, error);
      const detail = error?.code ? `${error.code}: ${error.message}` : error.message;
      throw new Error(`Firebase failed while ${stage}. ${detail || "Check the internet connection and try again."}`);
    }
  }

  async function confirmCode(containerId, code) {
    const confirmation = confirmations.get(containerId);
    if (!confirmation) throw new Error("Request a new SMS code first.");
    const credential = await confirmation.confirm(String(code || "").trim());
    return credential.user.getIdToken(true);
  }

  async function clear(containerId) {
    confirmations.delete(containerId);
    verifiers.get(containerId)?.clear();
    verifiers.delete(containerId);
    try {
      const { authSdk, auth } = await getFirebase();
      await authSdk.signOut(auth);
    } catch (_) {}
  }

  window.MamuFirebasePhoneAuth = { sendCode, confirmCode, clear };
})();
