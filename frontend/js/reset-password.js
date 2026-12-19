const firebaseParams = new URLSearchParams(window.location.search);
const firebaseMode = firebaseParams.get("mode");
const firebaseCode = firebaseParams.get("oobCode");
const firebaseApiKey = firebaseParams.get("apiKey");
const firebaseContinueUrl = firebaseParams.get("continueUrl");
const form = document.getElementById("resetPasswordForm");
const message = document.getElementById("message");
const button = document.getElementById("submitButton");
const params = new URLSearchParams(window.location.search);
const token = params.get("token") || "";
const recoveryMode = params.get("recovery") === "1";
const firebaseResetMode = firebaseMode === "resetPassword" && Boolean(firebaseCode);

const recoveryFields = document.getElementById("recoveryFields");
const recoveryPhone = document.getElementById("recoveryPhone");
const recoveryCode = document.getElementById("recoveryCode");

if (firebaseResetMode) {
  document.querySelector("main h1").textContent = "Reset your MAMU password";
  document.querySelector("main > p").textContent = "Choose a new password. It will update your Firebase and MAMU login passwords.";
  window.history.replaceState({}, document.title, window.location.pathname);
} else if (recoveryMode) {
  recoveryFields.hidden = false;
  recoveryPhone.required = true;
  recoveryCode.required = true;
  document.querySelector("main h1").textContent = "Reset password with recovery code";
  document.querySelector("main > p").textContent =
    "Enter your registered phone number and the one-time code provided by the administrator.";
} else if (!token) {
  message.textContent = "This reset link is missing or invalid. Request a new recovery code.";
  message.style.display = "block";
  button.disabled = true;
} else {
  window.history.replaceState({}, document.title, window.location.pathname);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  if (password.length < 6) {
    message.textContent = "Password must contain at least 6 characters.";
    message.style.display = "block";
    return;
  }

  if (password !== confirmPassword) {
    message.textContent = "The passwords do not match.";
    message.style.display = "block";
    return;
  }

  let endpoint;
  let body;

  if (firebaseResetMode) {
    try {
      const configResponse = await fetch("/firebase-config.json", { cache: "no-store" });
      if (!configResponse.ok) throw new Error("Firebase is not configured.");
      const config = await configResponse.json();
      const sdk = window.MamuFirebaseSDK;
      if (!sdk) throw new Error("Firebase did not load. Refresh and try again.");
      const app = sdk.appSdk.getApps().length ? sdk.appSdk.getApp() : sdk.appSdk.initializeApp(config);
      const auth = sdk.authSdk.getAuth(app);
      const email = await sdk.authSdk.verifyPasswordResetCode(auth, firebaseCode);
      await sdk.authSdk.confirmPasswordReset(auth, firebaseCode, password);
      const credential = await sdk.authSdk.signInWithEmailAndPassword(auth, email, password);
      const idToken = await credential.user.getIdToken(true);
      const response = await fetch("/api/auth/password/firebase-reset-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken, password, apiKey: config.apiKey }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) throw new Error(result.message || "Firebase password changed, but MAMU password could not be updated.");
      form.hidden = true;
      message.textContent = "Password changed. You can now log in to MAMU with your phone number and new password.";
      message.style.display = "block";
      if (firebaseContinueUrl) {
        try { const next = new URL(firebaseContinueUrl); if (next.origin === window.location.origin) setTimeout(() => { window.location.href = next.href; }, 2500); } catch (_) {}
      }
      return;
    } catch (error) {
      const friendly = {
        "auth/expired-action-code": "This reset link has expired. Request a new one.",
        "auth/invalid-action-code": "This reset link is invalid or already used. Request a new one.",
        "auth/weak-password": "Choose a stronger password (at least 6 characters).",
      };
      message.textContent = friendly[error.code] || error.message || "Unable to reset your password.";
      message.style.display = "block";
      button.disabled = false;
      button.textContent = "Reset password";
      return;
    }
  }

  if (recoveryMode) {
    const phone = recoveryPhone.value.trim();
    const code = recoveryCode.value.trim().toUpperCase();
    const digits = phone.replace(/[\s()+-]/g, "");

    if (!/^(0[789]\d{9}|234[789]\d{9})$/.test(digits)) {
      message.textContent = "Enter a valid Nigerian phone number.";
      message.style.display = "block";
      return;
    }

    if (!/^[A-F0-9]{8}$/.test(code)) {
      message.textContent = "Enter the 8-character recovery code.";
      message.style.display = "block";
      return;
    }

    endpoint = "/api/auth/password/recovery-reset";
    body = { phone, code, password };
  } else {
    endpoint = "/api/auth/password/reset";
    body = { token, password };
  }

  button.disabled = true;
  button.textContent = "Updating...";
  message.style.display = "none";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to reset password.");
    }

    form.hidden = true;
    message.textContent = data.message || "Password changed successfully. Please log in.";
    message.style.display = "block";
  } catch (error) {
    message.textContent = error.message || "Unable to reset password. Please try again.";
    message.style.display = "block";
  } finally {
    button.disabled = false;
    button.textContent = "Reset password";
  }
});
