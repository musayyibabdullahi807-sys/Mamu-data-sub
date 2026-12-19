const API_BASE = "/api";

const signupForm = document.getElementById("signupForm");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const referralInput = document.getElementById("referralCode");
const signupBtn = document.getElementById("signupBtn");
const message = document.getElementById("message");

const referralFromLink = new URLSearchParams(window.location.search).get("ref") || new URLSearchParams(window.location.search).get("referralCode");
if (referralInput && referralFromLink && /^[A-Z0-9_-]{3,30}$/i.test(referralFromLink.trim())) {
  referralInput.value = referralFromLink.trim().toUpperCase();
}

function eyeOpen() {
  return `<path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.7"/>`;
}

function eyeClosed() {
  return `<path d="m3 3 18 18M10.6 6.2A10.8 10.8 0 0 1 12 6c6.1 0 9.5 6 9.5 6a16 16 0 0 1-3.1 3.7M6.2 6.3C3.8 8 2.5 12 2.5 12s3.4 6 9.5 6a10 10 0 0 0 3.6-.7"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>`;
}

function setupEyeButton(buttonId, input, eyeId) {
  const button = document.getElementById(buttonId);
  const eye = document.getElementById(eyeId);

  if (!button || !input || !eye) return;

  const setPasswordVisibility = (visible) => {
    input.type = visible ? "text" : "password";
    eye.innerHTML = visible ? eyeClosed() : eyeOpen();
    button.setAttribute("aria-label", visible ? "Hide password" : "Show password");
    button.setAttribute("aria-pressed", String(visible));
  };

  setPasswordVisibility(input.type === "text");
  button.addEventListener("click", () => setPasswordVisibility(input.type === "password"));
}

setupEyeButton(
  "togglePassword",
  passwordInput,
  "passwordEye"
);

function showMessage(text, type = "error") {
  if (!message) return;

  message.textContent = text;
  message.className = `message ${type}`;
  message.style.display = "block";
}

if (signupForm) {
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const phone = window.normalizeNigeriaPhone(phoneInput.value, false);
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const referralCode = referralInput.value.trim();

    if (!name) {
      showMessage("Please enter your name.");
      nameInput.focus();
      return;
    }

    if (!phone) {
      showMessage("Enter a valid Nigerian mobile number with exactly 11 digits, for example 08012345678.");
      phoneInput.focus();
      return;
    }

    if (password.length < 6) {
      showMessage("Password must contain at least 6 characters.");
      passwordInput.focus();
      return;
    }

    signupBtn.disabled = true;
    signupBtn.innerHTML =
      '<span class="spinner"></span>Creating account...';

    message.style.display = "none";

    try {
      const requestBody = {
        name,
        phone,
        password
      };

      if (email) {
        requestBody.email = email;
      }

      if (referralCode) {
        requestBody.referralCode =
          referralCode.toUpperCase();
      }

      const response = await fetch(
        `${API_BASE}/auth/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(requestBody)
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to create account."
        );
      }

      if (data.token) {
        localStorage.setItem(
          "mamu_token",
          data.token
        );
      }

      if (data.user) {
        localStorage.setItem(
          "mamu_user",
          JSON.stringify(data.user)
        );
      }

      showMessage(
        "Account created successfully. Opening your account...",
        "success"
      );

      setTimeout(() => {
        window.location.href = "./index.html";
      }, 500);

    } catch (error) {
      console.error("Signup error:", error);

      showMessage(
        error.message ||
        "Unable to create account. Please try again."
      );

      signupBtn.disabled = false;
      signupBtn.textContent = "Create account";
    }
  });
}
