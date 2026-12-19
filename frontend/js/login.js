const API_BASE = "/api";

const loginForm = document.getElementById("loginForm");
const phoneInput = document.getElementById("phone");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const message = document.getElementById("message");
const togglePassword = document.getElementById("togglePassword");
const twoFactorStep = document.getElementById("twoFactorLoginStep");
const verifyOtpButton = document.getElementById("verifyLoginTwoFactorBtn");
const resendOtpButton = document.getElementById("resendLoginTwoFactorCodeBtn");
const otpInput = document.getElementById("loginTwoFactorCode");
const otpGroup = document.getElementById("loginTwoFactorCodeGroup");
const challengeHint = document.getElementById("twoFactorLoginEmailHint");
let twoFactorChallenge = null;
let resendTimer = null;

if (localStorage.getItem("mamu_token")) window.location.href = "./index.html";

if (togglePassword && passwordInput) {
  const eye = document.getElementById("passwordEye");
  const setPasswordVisibility = (visible) => {
    passwordInput.type = visible ? "text" : "password";
    if (eye) eye.innerHTML = visible
      ? '<path d="m3 3 18 18M10.6 6.2A10.8 10.8 0 0 1 12 6c6.1 0 9.5 6 9.5 6a16 16 0 0 1-3.1 3.7M6.2 6.3C3.8 8 2.5 12 2.5 12s3.4 6 9.5 6a10 10 0 0 0 3.6-.7"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'
      : '<path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.7"/>';
    togglePassword.setAttribute("aria-label", visible ? "Hide password" : "Show password");
    togglePassword.setAttribute("aria-pressed", String(visible));
  };
  setPasswordVisibility(passwordInput.type === "text");
  togglePassword.addEventListener("click", () => setPasswordVisibility(passwordInput.type === "password"));
}

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
  message.style.display = "block";
}

function setLoginLoading(loading, text = "Login") {
  loginBtn.disabled = loading;
  loginBtn.textContent = loading ? "Logging in..." : text;
}

function finishLogin(data) {
  localStorage.setItem("mamu_token", data.token);
  if (data.user) localStorage.setItem("mamu_user", JSON.stringify(data.user));
  showMessage("Login successful. Opening your account...", "success");
  setTimeout(() => { window.location.href = "./index.html"; }, 400);
}

function startResendCooldown(seconds = 60) {
  clearInterval(resendTimer);
  let remaining = Math.max(1, Number(seconds) || 60);
  resendOtpButton.disabled = true;
  resendOtpButton.textContent = `Resend code in ${remaining}s`;
  resendTimer = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(resendTimer);
      resendTimer = null;
      resendOtpButton.disabled = false;
      resendOtpButton.textContent = "Resend code";
      return;
    }
    resendOtpButton.textContent = `Resend code in ${remaining}s`;
  }, 1000);
}

function showTwoFactorStep(data) {
  twoFactorChallenge = data.challengeToken;
  loginForm.hidden = true;
  document.getElementById("loginDivider")?.setAttribute("hidden", "");
  document.querySelector(".signup-text")?.setAttribute("hidden", "");
  twoFactorStep.hidden = false;
  challengeHint.textContent = `We sent a 6-digit login code to ${data.emailHint || "your account email"}. It expires in 10 minutes.`;
  otpGroup.hidden = false;
  verifyOtpButton.hidden = false;
  otpInput.value = "";
  otpInput.focus();
  startResendCooldown(60);
  showMessage("Password accepted. Enter the code from your email to finish logging in.", "success");
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const phone = window.normalizeNigeriaPhone(phoneInput.value, true);
  const password = passwordInput.value;
  if (!phone) {
    showMessage("Enter a valid Nigerian mobile number, such as 08012345678 or +2348012345678.");
    phoneInput.focus();
    return;
  }
  if (!password) {
    showMessage("Please enter your password.");
    passwordInput.focus();
    return;
  }

  setLoginLoading(true);
  message.style.display = "none";
  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, password }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.message || "Login failed.");
    if (data.twoFactorRequired) {
      setLoginLoading(false);
      showTwoFactorStep(data);
      return;
    }
    finishLogin(data);
  } catch (error) {
    showMessage(error.message || "Unable to login. Please try again.");
    setLoginLoading(false);
  }
});

resendOtpButton?.addEventListener("click", async () => {
  if (!twoFactorChallenge) return;
  resendOtpButton.disabled = true;
  resendOtpButton.textContent = "Sending code…";
  try {
    const response = await fetch(`${API_BASE}/auth/login/two-factor/resend`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challengeToken: twoFactorChallenge }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) {
      if (response.status === 429 && data.retryAfterSeconds) startResendCooldown(data.retryAfterSeconds);
      else resendOtpButton.disabled = false;
      throw new Error(data.message || "Could not resend the code.");
    }
    startResendCooldown(60);
    showMessage(data.message || "A new login code was sent to your email.", "success");
  } catch (error) {
    showMessage(error.message || "Could not resend the code.");
  }
});

verifyOtpButton?.addEventListener("click", async () => {
  if (!twoFactorChallenge || !/^\d{6}$/.test(otpInput.value.trim())) {
    showMessage("Enter the 6-digit code sent to your email.");
    otpInput.focus();
    return;
  }
  verifyOtpButton.disabled = true;
  verifyOtpButton.textContent = "Verifying…";
  try {
    const response = await fetch(`${API_BASE}/auth/login/two-factor/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challengeToken: twoFactorChallenge, otp: otpInput.value.trim() }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.message || "Email verification failed.");
    clearInterval(resendTimer);
    finishLogin(data);
  } catch (error) {
    showMessage(error.message || "Could not verify the email code.");
  } finally {
    verifyOtpButton.disabled = false;
    verifyOtpButton.textContent = "Verify and log in";
  }
});

document.getElementById("backToLoginBtn")?.addEventListener("click", () => {
  clearInterval(resendTimer);
  resendTimer = null;
  twoFactorChallenge = null;
  otpInput.value = "";
  otpGroup.hidden = true;
  verifyOtpButton.hidden = true;
  twoFactorStep.hidden = true;
  loginForm.hidden = false;
  document.getElementById("loginDivider")?.removeAttribute("hidden");
  document.querySelector(".signup-text")?.removeAttribute("hidden");
  resendOtpButton.disabled = false;
  resendOtpButton.textContent = "Resend code";
  message.style.display = "none";
});
