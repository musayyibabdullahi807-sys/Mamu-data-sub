const webPush = require("web-push");

const isConfigured = () => Boolean(
  process.env.WEB_PUSH_VAPID_PUBLIC_KEY &&
  process.env.WEB_PUSH_VAPID_PRIVATE_KEY
);

const sendWebPush = async (subscriptions, payload) => {
  if (!isConfigured()) {
    const error = new Error("Web Push keys are not configured.");
    error.code = "WEB_PUSH_NOT_CONFIGURED";
    throw error;
  }

  webPush.setVapidDetails(
    process.env.WEB_PUSH_VAPID_SUBJECT || "https://mamudatasub.vercel.app",
    process.env.WEB_PUSH_VAPID_PUBLIC_KEY,
    process.env.WEB_PUSH_VAPID_PRIVATE_KEY,
  );

  const result = { delivered: 0, failed: 0, expiredEndpoints: [] };
  const safePayload = JSON.stringify(payload);
  for (let offset = 0; offset < subscriptions.length; offset += 20) {
    const batch = subscriptions.slice(offset, offset + 20);
    const outcomes = await Promise.all(batch.map(async (subscription) => {
      try {
        await webPush.sendNotification(subscription, safePayload, { TTL: 60 * 60 * 24 });
        return { ok: true };
      } catch (error) {
        return {
          ok: false,
          expired: error.statusCode === 404 || error.statusCode === 410,
          endpoint: subscription.endpoint,
        };
      }
    }));
    for (const outcome of outcomes) {
      if (outcome.ok) result.delivered += 1;
      else {
        result.failed += 1;
        if (outcome.expired && outcome.endpoint) result.expiredEndpoints.push(outcome.endpoint);
      }
    }
  }
  result.expiredEndpoints = [...new Set(result.expiredEndpoints)];
  return result;
};

module.exports = { isConfigured, sendWebPush };
