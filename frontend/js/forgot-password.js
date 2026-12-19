const requestForm = document.getElementById("requestOtpForm");
const verifyForm = document.getElementById("verifyOtpForm");
const newPasswordForm = document.getElementById("newPasswordForm");
const emailInput = document.getElementById("email");
const otpInput = document.getElementById("otp");
const message = document.getElementById("message");
const title = document.getElementById("pageTitle");
const description = document.getElementById("pageDescription");
let verifiedEmail = "";
let resetGrant = "";

function showMessage(text, success = false) {
  message.textContent = text;
  message.style.display = "block";
  message.style.border = success ? "1px solid #b7e1c5" : "1px solid #e2c1c1";
}

async function postJson(path, body) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.success) throw new Error(result.message || "Request failed. Please try again.");
  return result;
}

function setBusy(button, busy, label) {
  button.disabled = busy;
  button.textContent = busy ? "Please wait..." : label;
}

requestForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = emailInput.value.trim().toLowerCase();
  if (!emailInput.checkValidity() || !email) {
    showMessage("Enter the valid email address saved on your account.");
    emailInput.focus();
    return;
  }

  const button = document.getElementById("requestOtpButton");
  setBusy(button, true, "Send Email Code");
  message.style.display = "none";
  try {
    await postJson("/api/auth/password/otp/request", { email });
    verifiedEmail = email;
    requestForm.hidden = true;
    verifyForm.hidden = false;
    title.textContent = "Check your email";
    description.textContent = "Enter the 6-digit code we sent. The code expires in 10 minutes.";
    showMessage("If an account with that email exists, a reset code has been sent.", true);
    otpInput.focus();
  } catch (error) {
    showMessage(error.message || "Unable to send a code right now.");
  } finally {
    setBusy(button, false, "Send Email Code");
  }
});

verifyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const otp = otpInput.value.trim();
  if (!/^\d{6}$/.test(otp)) {
    showMessage("Enter the 6-digit code from your email.");
    otpInput.focus();
    return;
  }
  const button = document.getElementById("verifyOtpButton");
  setBusy(button, true, "Verify Code");
  message.style.display = "none";
  try {
    const result = await postJson("/api/auth/password/otp/verify", { email: verifiedEmail, otp });
    resetGrant = result.resetGrant;
    verifyForm.hidden = true;
    newPasswordForm.hidden = false;
    title.textContent = "Choose a new password";
    description.textContent = "Your email is verified. Your wallet and account history will remain unchanged.";
    showMessage("Email verified. Set your new password.", true);
    document.getElementById("newPassword").focus();
  } catch (error) {
    showMessage(error.message || "The code could not be verified.");
  } finally {
    setBusy(button, false, "Verify Code");
  }
});

newPasswordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = document.getElementById("newPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;
  if (password.length < 6 || password.length > 72) {
    showMessage("Password must be between 6 and 72 characters.");
    return;
  }
  if (password !== confirmPassword) {
    showMessage("The passwords do not match.");
    return;
  }
  const button = document.getElementById("resetPasswordButton");
  setBusy(button, true, "Save New Password");
  message.style.display = "none";
  try {
    const result = await postJson("/api/auth/password/otp/complete", { resetGrant, password });
    if (result.pending) {
      newPasswordForm.hidden = true;
      title.textContent = "Password sync in progress";
      description.textContent = "Your verified password change is securely queued. Please try logging in shortly.";
      showMessage("Your password update is still syncing with Firebase and MAMU. Do not submit another reset request yet.", true);
      resetGrant = "";
      return;
    }
    newPasswordForm.hidden = true;
    title.textContent = "Password updated";
    description.textContent = "Your MAMU and Firebase passwords have been updated. Your account data is unchanged.";
    showMessage("Password changed successfully. You can now log in with your phone number and new password.", true);
    resetGrant = "";
  } catch (error) {
    showMessage(error.message || "Unable to update your password. Please retry.");
  } finally {
    setBusy(button, false, "Save New Password");
  }
});
