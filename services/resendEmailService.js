const RESEND_EMAILS_URL = "https://api.resend.com/emails";
const EMAILJS_SEND_URL = "https://api.emailjs.com/api/v1.0/email/send";

const isEmailJsOtpConfigured = () => Boolean(
  process.env.EMAILJS_SERVICE_ID && process.env.EMAILJS_TEMPLATE_ID &&
  process.env.EMAILJS_PUBLIC_KEY && process.env.EMAILJS_PRIVATE_KEY
);

const sendEmailJsPasswordResetOtp = async ({ to, otp }) => {
  if (!isEmailJsOtpConfigured()) {
    const error = new Error("EmailJS OTP delivery is not configured");
    error.code = "EMAILJS_NOT_CONFIGURED";
    throw error;
  }
  const response = await fetch(EMAILJS_SEND_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: process.env.EMAILJS_SERVICE_ID,
      template_id: process.env.EMAILJS_TEMPLATE_ID,
      user_id: process.env.EMAILJS_PUBLIC_KEY,
      accessToken: process.env.EMAILJS_PRIVATE_KEY,
      template_params: {
        to_email: to,
        email: to,
        otp,
        otp_code: otp,
        passcode: otp,
        expires_in_minutes: 10,
        time: "10 minutes",
        email_title: "Password Reset Request",
        email_subject: "Your MAMU DATA SUB password reset code",
        otp_intro: "Use this one-time code to reset your password.",
        security_notice: "If you did not request a password reset, ignore this email.",
      },
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    const providerMessage = (await response.text()).slice(0, 500);
    const safeMessage = providerMessage
      .replaceAll(String(to), "[recipient]")
      .replaceAll(String(otp), "[code]")
      .replace(/[\r\n\t]+/g, " ")
      .slice(0, 300);
    const error = new Error(`EmailJS returned HTTP ${response.status}${safeMessage ? `: ${safeMessage}` : ""}`);
    error.code = "EMAILJS_DELIVERY_FAILED";
    throw error;
  }
};

const isResendConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM);

const isEmailConfigured = () =>
  Boolean(
    process.env.RESEND_API_KEY &&
    process.env.RESEND_FROM &&
    process.env.APP_BASE_URL
  );

const getAppBaseUrl = () => {
  const baseUrl = new URL(process.env.APP_BASE_URL);
  const isLocalhost = ["localhost", "127.0.0.1"].includes(baseUrl.hostname);

  if (baseUrl.protocol !== "https:" && !isLocalhost) {
    throw new Error("APP_BASE_URL must use HTTPS");
  }

  return baseUrl;
};

const sendEmail = async ({ to, subject, html, text }) => {
  const response = await fetch(RESEND_EMAILS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.RESEND_FROM,
      to: [to],
      subject,
      html,
      text,
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Email provider returned HTTP ${response.status}`);
  }
};

const sendPasswordResetEmail = async ({ to, token }) => {
  const resetUrl = new URL("/reset-password.html", getAppBaseUrl());
  resetUrl.searchParams.set("token", token);
  const link = resetUrl.toString();

  await sendEmail({
    to,
    subject: "Reset your MAMU DATA SUB password",
    text: `Use this one-time link to reset your password. It expires in 30 minutes: ${link}\n\nIf you did not request this, you can ignore this email.`,
    html: `<p>We received a request to reset your MAMU DATA SUB password.</p><p><a href="${link}">Reset password</a></p><p>This one-time link expires in 30 minutes. If you did not request it, ignore this email.</p>`,
  });
};

const isEmailJsLoginOtpConfigured = () => Boolean(
  process.env.EMAILJS_SERVICE_ID && process.env.EMAILJS_TEMPLATE_ID &&
  process.env.EMAILJS_PUBLIC_KEY && process.env.EMAILJS_PRIVATE_KEY
);

const sendLoginTwoFactorOtpEmail = async ({ to, otp }) => {
  if (!isEmailJsLoginOtpConfigured()) {
    const error = new Error("EmailJS login verification template is not configured");
    error.code = "EMAILJS_TWO_FACTOR_NOT_CONFIGURED";
    throw error;
  }
  const response = await fetch(EMAILJS_SEND_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: process.env.EMAILJS_SERVICE_ID,
      template_id: process.env.EMAILJS_TEMPLATE_ID,
      user_id: process.env.EMAILJS_PUBLIC_KEY,
      accessToken: process.env.EMAILJS_PRIVATE_KEY,
      template_params: {
        to_email: to,
        email: to,
        otp_code: otp,
        verification_code: otp,
        expires_in_minutes: 10,
        email_title: "Login Verification",
        email_subject: "Your MAMU DATA SUB login verification code",
        otp_intro: "Enter this one-time code to finish signing in to your account.",
        security_notice: "If you did not try to log in, change your password and contact MAMU support.",
      },
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    const providerMessage = (await response.text()).slice(0, 500);
    const safeMessage = providerMessage.replaceAll(String(to), "[recipient]").replaceAll(String(otp), "[code]").replace(/[\r\n\t]+/g, " ").slice(0, 300);
    const error = new Error(`EmailJS returned HTTP ${response.status}${safeMessage ? `: ${safeMessage}` : ""}`);
    error.code = "EMAILJS_DELIVERY_FAILED";
    throw error;
  }
};

const sendPasswordResetOtpEmail = async ({ to, otp }) => {
  await sendEmail({
    to,
    subject: "Your MAMU DATA SUB password reset code",
    text: `Your password reset code is ${otp}. It expires in 10 minutes. If you did not request this, ignore this email.`,
    html: `<p>Your MAMU DATA SUB password reset code is:</p><p style="font-size:28px;font-weight:700;letter-spacing:8px">${otp}</p><p>This code expires in 10 minutes. If you did not request it, ignore this email.</p>`,
  });
};

const sendPasswordChangedEmail = async (to) => {
  await sendEmail({
    to,
    subject: "Your MAMU DATA SUB password was changed",
    text: "Your MAMU DATA SUB password was changed. If you did not do this, contact MAMU support immediately.",
    html: "<p>Your MAMU DATA SUB password was changed.</p><p>If you did not do this, contact MAMU support immediately.</p>",
  });
};

module.exports = {
  isEmailConfigured,
  isResendConfigured,
  isEmailJsOtpConfigured,
  isEmailJsLoginOtpConfigured,
  sendEmailJsPasswordResetOtp,
  sendPasswordResetOtpEmail,
  sendLoginTwoFactorOtpEmail,
  sendPasswordResetEmail,
  sendPasswordChangedEmail,
};
