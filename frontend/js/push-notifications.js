(() => {
  const button = document.getElementById("settingsPushNotificationBtn");
  const status = document.getElementById("settingsPushNotificationStatus");
  if (!button || !status) return;

  const token = () => localStorage.getItem("mamu_token");
  const base64ToBytes = (value) => {
    const padded = value + "=".repeat((4 - value.length % 4) % 4);
    const raw = atob(padded.replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(raw, (char) => char.charCodeAt(0));
  };
  const setState = (enabled, message) => {
    button.dataset.enabled = enabled ? "true" : "false";
    const label = button.querySelector(".settings-item-content strong");
    if (label) label.textContent = enabled ? "Phone notifications enabled" : "Phone notifications";
    status.textContent = message;
  };
  const request = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: { Authorization: `Bearer ${token()}`, ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Could not update phone notifications.");
    return data;
  };

  async function refresh() {
    if (!token() || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      button.hidden = !token();
      if (token()) setState(false, "Notifications are not supported by this browser.");
      return;
    }
    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = registration && await registration.pushManager.getSubscription();
      setState(Boolean(subscription), subscription ? "Enabled on this device · tap to turn off" : "Enable notifications on this device");
    } catch (_) { setState(false, "Enable notifications on this device"); }
  }

  button.addEventListener("click", async () => {
    if (button.disabled) return;
    button.disabled = true;
    try {
      if (!token()) throw new Error("Sign in to enable phone notifications.");
      const registration = await navigator.serviceWorker.register("/sw.js");
      let subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await request("/api/marketplace/push/subscribe", { method: "DELETE", body: JSON.stringify({ endpoint: subscription.endpoint }) });
        await subscription.unsubscribe();
        setState(false, "Notifications are disabled on this device.");
        return;
      }
      if (Notification.permission === "denied") throw new Error("Notifications are blocked in your device or browser settings.");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("Allow notifications to receive MAMU updates.");
      const { publicKey } = await request("/api/marketplace/push/public-key");
      subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64ToBytes(publicKey) });
      await request("/api/marketplace/push/subscribe", { method: "POST", body: JSON.stringify(subscription) });
      setState(true, "Enabled on this device · tap to turn off");
    } catch (error) {
      status.textContent = error.message || "Could not enable phone notifications.";
    } finally { button.disabled = false; }
  });

  window.addEventListener("load", refresh);
  window.addEventListener("storage", (event) => { if (event.key === "mamu_token") refresh(); });
})();
