const CACHE_NAME = "mamu-data-sub-v62";

const APP_FILES = [
  "/js/compat/gsubz-extras.js",
  "/js/compat/marketplace.js",
  "/js/compat/marketplace-product-detail.js",
  "/js/compat/app.js",
  "/js/compat/firebase-phone-auth.js",
  "/js/compat/firebase-sdk.bundle.js",
  "/js/compat/auth-gate.js",
  "/js/signout-confirm.js",
  "/",
  "/index.html",
  "/entry.html",
  "/js/entry.js",
  "/js/auth-gate.js",
  "/login.html",
  "/js/login.js",
  "/forgot-password.html",
  "/js/forgot-password.js",
  "/reset-password.html",
  "/js/reset-password.js",
  "/signup.html",
  "/manifest.json",
  "/css/style.css",
  "/js/app.js",
  "/js/firebase-sdk.bundle.js",
  "/js/firebase-phone-auth.js",
  "/firebase-config.json",
  "/assets/network-logos/mtn.svg",
  "/assets/network-logos/airtel.svg",
  "/assets/network-logos/glo.svg",
  "/assets/network-logos/9mobile.svg",
  "/assets/payment-logos/opay.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(APP_FILES);
    })
  );

  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

self.addEventListener("push", (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (_) {}
  const title = String(payload.title || "MAMU DATA SUB").slice(0, 80);
  const body = String(payload.body || "You have a new update.").slice(0, 500);
  const target = typeof payload.url === "string" && payload.url.startsWith("/") ? payload.url : "/index.html";
  event.waitUntil(self.registration.showNotification(title, {
    body,
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    data: { url: target },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url;
  const url = typeof target === "string" && target.startsWith("/") ? new URL(target, self.location.origin).href : new URL("/index.html", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
    for (const client of clients) {
      if (new URL(client.url).origin === self.location.origin) {
        if ("navigate" in client) client.navigate(url);
        return client.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
