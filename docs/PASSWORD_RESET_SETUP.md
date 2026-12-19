# Password recovery setup

Password reset OTP delivery uses EmailJS from the Node.js backend. Configure these four server environment variables in Vercel (or the ignored local `.env`):

- `EMAILJS_SERVICE_ID`
- `EMAILJS_TEMPLATE_ID`
- `EMAILJS_PUBLIC_KEY`
- `EMAILJS_PRIVATE_KEY`

The EmailJS template must send to `{{to_email}}` and include `{{otp}}`. The backend also supplies `{{expires_in_minutes}}` as `10`. The private key is only read by the backend and is sent to EmailJS in the server-to-server request; never add it to frontend code.

MongoDB stores only a keyed hash of the six-digit code and its expiry. Codes expire after 10 minutes, allow at most five failed checks, and OTP requests are limited to one per email every 60 seconds. Existing IP/email rate limits also apply. A valid code is single-use and yields a short-lived reset grant before password change.

Firebase authentication and synchronization remain enabled by the existing recovery flow. The older reset-link and password-change notification paths continue to use `RESEND_API_KEY`, `RESEND_FROM`, and `APP_BASE_URL` when configured; those settings do not control OTP delivery.
