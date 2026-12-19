const express = require("express");
const mongoose = require("mongoose");
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const { put: putBlob } = require("@vercel/blob");
const { handleUpload } = require("@vercel/blob/client");
const { del: deleteBlob } = require("@vercel/blob");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminOnly");
const MARKETPLACE_ADMIN_USER_ID = adminOnly.ADMIN_USER_ID;
const Seller = require("../models/MarketplaceSeller");
const Product = require("../models/MarketplaceProduct");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const UserNotification = require("../models/UserNotification");
const webPush = require("../services/webPushService");
const { loadBusinessFinance } = require("../services/businessFinanceService");

const router = express.Router();

router.get("/admin/business-finance", protect, adminOnly, async (req, res) => {
  res.set("Cache-Control", "private, no-store, max-age=0");
  try {
    const data = await loadBusinessFinance({ page: req.query.page, limit: req.query.limit });
    return res.json(data);
  } catch (error) {
    console.error("Business finance dashboard error:", error.message);
    return res.status(500).json({ success: false, message: "Could not load business finance data." });
  }
});
const text = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
const isAllowedMediaUrl = (value, sellerId) => {
  if (typeof value !== "string") return false;
  if (/^\/uploads\/marketplace\/[a-f0-9-]+\.(?:jpg|png|webp|mp4|mov|webm|3gp)$/i.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.endsWith(".public.blob.vercel-storage.com") && url.pathname.startsWith(sellerId ? `/marketplace/${sellerId}/` : "/marketplace/");
  } catch (_) { return false; }
};
async function deleteSellerProducts(sellerIds) {
  if (!sellerIds.length) return;
  const products = await Product.find({ seller: { $in: sellerIds } }).select("imageUrls videoUrl").lean();
  await Product.deleteMany({ seller: { $in: sellerIds } });
  const mediaUrls = products.flatMap((product) => [...(product.imageUrls || []), product.videoUrl]).filter(Boolean);
  await Promise.allSettled(mediaUrls.map(async (url) => {
    if (url.startsWith("https://") && isAllowedMediaUrl(url) && process.env.BLOB_READ_WRITE_TOKEN) {
      await deleteBlob(url);
      return;
    }
    const match = /^\/uploads\/marketplace\/([a-f0-9-]+\.(?:jpg|png|webp|mp4|mov|webm|3gp))$/i.exec(url);
    if (!match) return;
    const filePath = path.join(__dirname, "..", "frontend", "uploads", "marketplace", path.basename(match[1]));
    try { await fs.unlink(filePath); } catch (error) { if (error.code !== "ENOENT") throw error; }
  }));
}
const sellerView = (seller) => ({
  id: seller._id, businessName: seller.businessName, phone: seller.phone,
  address: seller.address, city: seller.city, state: seller.state,
  status: seller.status, reviewNote: seller.reviewNote, reviewedAt: seller.reviewedAt,
  createdAt: seller.createdAt, updatedAt: seller.updatedAt,
  applicationHistory: seller.applicationHistory || [], reviewHistory: seller.reviewHistory || [],
});

router.get("/products", async (req, res) => {
  try {
    const filter = { active: true };
    if (req.query.category) filter.category = text(req.query.category, 80);
    if (req.query.q) { const query = text(req.query.q, 80).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); filter.name = { $regex: query, $options: "i" }; }
    const products = await Product.find(filter).sort({ createdAt: -1 }).limit(60).populate({ path: "seller", match: { status: "approved" }, select: "businessName city state" });
    return res.json({ success: true, products: products.filter((p) => p.seller).map((p) => ({ id: p._id, name: p.name, description: p.description, category: p.category, imageUrls: p.imageUrls, videoUrl: p.videoUrl || "", priceKobo: p.basePriceKobo + p.sellerProfitKobo, stock: p.stock, shop: p.seller })) });
  } catch (error) { return res.status(500).json({ success: false, message: "Could not load products" }); }
});

router.post("/seller-applications", protect, async (req, res) => {
  try {
    const details = { businessName: text(req.body.businessName, 120), phone: text(req.body.phone, 20), address: text(req.body.address, 300), city: text(req.body.city, 80), state: text(req.body.state, 80) };
    if (Object.values(details).some((v) => !v)) return res.status(400).json({ success: false, message: "Business name, phone, full address, city and state are required" });
    if (await Seller.exists({ owner: req.user._id })) {
      return res.status(409).json({ success: false, message: "Each user can register only one business." });
    }
    const seller = new Seller({ ...details, owner: req.user._id, status: "pending", applicationHistory: [{ ...details, submittedAt: new Date() }] });
    const claimedUser = await User.findOneAndUpdate(
      { _id: req.user._id, marketplaceBusinessId: null },
      { $set: { marketplaceBusinessId: seller._id } },
      { new: true },
    ).select("_id");
    if (!claimedUser) return res.status(409).json({ success: false, message: "Each user can register only one business." });
    try {
      await seller.save();
    } catch (error) {
      await User.updateOne({ _id: req.user._id, marketplaceBusinessId: seller._id }, { $unset: { marketplaceBusinessId: 1 } });
      throw error;
    }
    return res.status(201).json({ success: true, seller: sellerView(seller) });
  } catch (error) { return res.status(500).json({ success: false, message: "Could not submit seller application" }); }
});

router.get("/seller/me", protect, async (req, res) => {
  try {
    const sellers = await Seller.find({ owner: req.user._id }).sort({ createdAt: -1 });
    const products = await Product.find({ seller: { $in: sellers.map((seller) => seller._id) } }).sort({ createdAt: -1 });
    const sellerMap = new Map(sellers.map((seller) => [String(seller._id), seller]));
    const grouped = new Map(sellers.map((seller) => [String(seller._id), []]));
    for (const product of products) {
      const shop = sellerMap.get(String(product.seller));
      grouped.get(String(product.seller))?.push({ id: product._id, name: product.name, description: product.description, category: product.category, imageUrls: product.imageUrls, videoUrl: product.videoUrl || "", priceKobo: product.basePriceKobo + product.sellerProfitKobo, stock: product.stock, active: product.active, shop: shop ? { businessName: shop.businessName, city: shop.city, state: shop.state } : {} });
    }
    const result = sellers.map((seller) => ({ ...sellerView(seller), products: grouped.get(String(seller._id)) || [] }));
    return res.json({ success: true, seller: result[0] || null, sellers: result });
  } catch (_) { return res.status(500).json({ success: false, message: "Could not load your businesses" }); }
});

router.get("/admin/users", protect, adminOnly, async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
    const search = text(req.query.q, 100);
    const filter = { _id: { $ne: MARKETPLACE_ADMIN_USER_ID } };
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
      ];
    }
    const [users, total] = await Promise.all([
      User.find(filter).select("name phone email username city state accountStatus isVerified createdAt walletBalance +pushSubscriptions").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      User.countDocuments(filter),
    ]);
    return res.json({ success: true, users: users.map((user) => ({ id: String(user._id), name: user.name, phone: user.phone, email: user.email || "", username: user.username || "", city: user.city || "", state: user.state || "", accountStatus: user.accountStatus, isVerified: user.isVerified, walletBalance: Number(user.walletBalance || 0), pushEnabled: Boolean(user.pushSubscriptions?.length), registeredAt: user.createdAt })), total, page, pages: Math.ceil(total / limit), limit });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Could not load registered users" });
  }
});


router.get("/admin/users/:id/transactions", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid user id." });
    }
    if (String(req.params.id).toLowerCase() === MARKETPLACE_ADMIN_USER_ID) return res.status(404).json({ success: false, message: "User not found." });
    if (!(await User.exists({ _id: req.params.id }))) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 25));
    const filter = { user: req.params.id };
    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .select("type amount status reference description createdAt metadata.paystackStatus metadata.paystackRefundStatus")
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Transaction.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      transactions: transactions.map((item) => ({
        type: item.type,
        amount: Number(item.amount || 0),
        status: item.status,
        reference: item.reference,
        description: item.description || "",
        createdAt: item.createdAt,
        providerStatus: item.metadata?.paystackRefundStatus || item.metadata?.paystackStatus || "",
      })),
      total,
      page,
      pages: Math.ceil(total / limit),
      limit,
    });
  } catch (error) {
    console.error("Admin user transaction history error:", error.message);
    return res.status(500).json({ success: false, message: "Could not load this user's transaction history." });
  }
});

router.get("/notifications", protect, async (req, res) => {
  try {
    const notifications = await UserNotification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(50).select("title body createdAt").lean();
    return res.json({ success: true, notifications });
  } catch (_) {
    return res.status(500).json({ success: false, message: "Could not load in-app notifications." });
  }
});

router.get("/push/public-key", protect, (req, res) => {
  if (!process.env.WEB_PUSH_VAPID_PUBLIC_KEY) {
    return res.status(503).json({ success: false, message: "Phone notifications are not configured yet." });
  }
  return res.json({ success: true, publicKey: process.env.WEB_PUSH_VAPID_PUBLIC_KEY });
});

router.post("/push/subscribe", protect, async (req, res) => {
  try {
    const value = req.body?.subscription || req.body;
    const endpoint = text(value?.endpoint, 2048);
    const p256dh = text(value?.keys?.p256dh, 256);
    const auth = text(value?.keys?.auth, 256);
    let endpointUrl;
    try { endpointUrl = new URL(endpoint); } catch (_) {}
    if (!endpointUrl || endpointUrl.protocol !== "https:" || !p256dh || !auth) {
      return res.status(400).json({ success: false, message: "A valid phone notification subscription is required." });
    }
    const subscription = {
      endpoint,
      expirationTime: Number.isFinite(Number(value.expirationTime)) ? Number(value.expirationTime) : null,
      keys: { p256dh, auth },
      updatedAt: new Date(),
    };
    await User.updateMany(
      { _id: { $ne: req.user._id }, pushSubscriptions: { $elemMatch: { endpoint } } },
      { $pull: { pushSubscriptions: { endpoint } } },
    );
    await User.updateOne({ _id: req.user._id }, { $pull: { pushSubscriptions: { endpoint } } });
    await User.updateOne(
      { _id: req.user._id },
      { $push: { pushSubscriptions: { $each: [subscription], $slice: -5 } } },
    );
    return res.json({ success: true, message: "Phone notifications are enabled on this device." });
  } catch (error) {
    console.error("Push subscription error:", error.message);
    return res.status(500).json({ success: false, message: "Could not enable phone notifications." });
  }
});

router.delete("/push/subscribe", protect, async (req, res) => {
  const endpoint = text(req.body?.endpoint, 2048);
  if (!endpoint) return res.status(400).json({ success: false, message: "Notification endpoint is required." });
  await User.updateOne({ _id: req.user._id }, { $pull: { pushSubscriptions: { endpoint } } });
  return res.json({ success: true, message: "Phone notifications are disabled on this device." });
});

router.post("/admin/notifications", protect, adminOnly, async (req, res) => {
  try {
    const title = text(req.body?.title, 80);
    const body = text(req.body?.body, 500);
    const audience = req.body?.audience;
    if (!title || !body) return res.status(400).json({ success: false, message: "Enter a title and message." });
    if (!["all", "user"].includes(audience)) return res.status(400).json({ success: false, message: "Choose one user or all users." });
    let users;
    if (audience === "user") {
      if (!mongoose.isValidObjectId(req.body?.userId)) return res.status(400).json({ success: false, message: "Choose a valid user." });
      if (String(req.body.userId).toLowerCase() === MARKETPLACE_ADMIN_USER_ID) return res.status(404).json({ success: false, message: "Active user not found." });
      const user = await User.findOne({ _id: req.body.userId, accountStatus: "active" }).select("_id +pushSubscriptions").lean();
      if (!user) return res.status(404).json({ success: false, message: "Active user not found." });
      users = [user];
    } else {
      users = await User.find({ _id: { $ne: MARKETPLACE_ADMIN_USER_ID }, accountStatus: "active" }).select("_id +pushSubscriptions").lean();
    }
    const createdAt = new Date();
    const rows = users.map((user) => ({ recipient: user._id, sentBy: req.user._id, title, body, createdAt, updatedAt: createdAt }));
    for (let offset = 0; offset < rows.length; offset += 500) {
      await UserNotification.insertMany(rows.slice(offset, offset + 500), { ordered: true });
    }
    const subscriptions = users.flatMap((user) => (user.pushSubscriptions || []).map((subscription) => ({ ...subscription, _ownerId: String(user._id) })));
    let delivery = { delivered: 0, failed: 0, expiredEndpoints: [] };
    if (subscriptions.length && webPush.isConfigured()) {
      try {
        delivery = await webPush.sendWebPush(subscriptions, { title, body, url: "/index.html", sentAt: createdAt.toISOString() });
        if (delivery.expiredEndpoints.length) {
          await User.updateMany(
            { pushSubscriptions: { $elemMatch: { endpoint: { $in: delivery.expiredEndpoints } } } },
            { $pull: { pushSubscriptions: { endpoint: { $in: delivery.expiredEndpoints } } } },
          );
        }
      } catch (pushError) {
        console.error("Admin push notification delivery error:", pushError.message);
      }
    }
    return res.json({
      success: true, audience, savedTo: users.length,
      recipientUsers: new Set(subscriptions.map((item) => item._ownerId)).size,
      devices: subscriptions.length, delivered: delivery.delivered, failed: delivery.failed,
      message: "Notification saved in recipient accounts; push was attempted for enabled devices.",
    });
  } catch (error) {
    console.error("Admin notification error:", error.message);
    return res.status(500).json({ success: false, message: "Could not save this notification." });
  }
});

// Generate a short-lived password recovery code after the administrator
// has independently verified the account owner.
router.post("/admin/users/:id/recovery-code", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid user id." });
    }

    if (String(req.params.id).toLowerCase() === MARKETPLACE_ADMIN_USER_ID) {
      return res.status(403).json({ success: false, message: "Recovery code cannot be generated for the administrator account." });
    }

    const user = await User.findById(req.params.id).select("+passwordRecoveryRequestedAt");
    if (!user) return res.status(404).json({ success: false, message: "User not found." });

    if (user.passwordRecoveryRequestedAt &&
        Date.now() - user.passwordRecoveryRequestedAt.getTime() < 60000) {
      return res.status(429).json({ success: false, message: "Please wait before generating another recovery code." });
    }

    const code = crypto.randomBytes(4).toString("hex").toUpperCase();

    user.passwordRecoveryCodeHash = crypto.createHash("sha256").update(code).digest("hex");
    user.passwordRecoveryExpires = new Date(Date.now() + 10 * 60 * 1000);
    user.passwordRecoveryAttempts = 0;
    user.passwordRecoveryRequestedAt = new Date();

    await user.save();

    return res.json({
      success: true,
      code: code,
      expiresInMinutes: 10,
      message: "Send this code privately to the verified account owner. It can only be used once."
    });
  } catch (error) {
    console.error("Admin recovery code error:", error.message);
    return res.status(500).json({ success: false, message: "Could not generate recovery code." });
  }
});

router.patch("/admin/users/:id", protect, adminOnly, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid user id" });
  if (String(req.params.id).toLowerCase() === MARKETPLACE_ADMIN_USER_ID) return res.status(403).json({ success: false, message: "The administrator account cannot be changed here." });
  if (!["active", "suspended"].includes(req.body.accountStatus)) return res.status(400).json({ success: false, message: "Account status must be active or suspended." });
  const user = await User.findByIdAndUpdate(req.params.id, { $set: { accountStatus: req.body.accountStatus } }, { new: true }).select("_id accountStatus");
  if (!user) return res.status(404).json({ success: false, message: "User not found." });
  return res.json({ success: true, user: { id: String(user._id), accountStatus: user.accountStatus } });
});

router.delete("/admin/users/:id", protect, adminOnly, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid user id" });
  if (String(req.params.id).toLowerCase() === MARKETPLACE_ADMIN_USER_ID) return res.status(403).json({ success: false, message: "The administrator account cannot be deleted here." });
  const user = await User.findById(req.params.id).select("_id");
  if (!user) return res.status(404).json({ success: false, message: "User not found." });
  const sellers = await Seller.find({ owner: user._id }).select("_id");
  const sellerIds = sellers.map((seller) => seller._id);
  await deleteSellerProducts(sellerIds);
  await Seller.deleteMany({ _id: { $in: sellerIds } });
  await User.deleteOne({ _id: user._id });
  return res.json({ success: true, message: "User account and marketplace businesses were permanently deleted." });
});

router.get("/admin/seller-applications", protect, adminOnly, async (req, res) => {
  const status = ["pending", "approved", "rejected", "suspended", "all"].includes(req.query.status) ? req.query.status : "pending";
  const filter = status === "all" ? {} : { status };
  const sellers = await Seller.find(filter).sort({ updatedAt: -1 }).limit(200).populate("owner", "name phone username");
  return res.json({ success: true, sellers: sellers.map((seller) => ({
    ...sellerView(seller),
    owner: seller.owner ? { id: String(seller.owner._id), name: seller.owner.name, phone: seller.owner.phone, username: seller.owner.username || "" } : null,
  })) });
});

router.patch("/admin/seller-applications/:id", protect, adminOnly, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid application id" });
  if (!["approved", "rejected", "suspended"].includes(req.body.status)) return res.status(400).json({ success: false, message: "Status must be approved, rejected or suspended" });
  const reviewNote = text(req.body.reviewNote, 500);
  const reviewedAt = new Date();
  const seller = await Seller.findByIdAndUpdate(req.params.id, {
    $set: { status: req.body.status, reviewNote, reviewedAt },
    $push: { reviewHistory: { status: req.body.status, reviewNote, reviewedBy: req.user._id, reviewedAt } },
  }, { new: true, runValidators: true });
  if (!seller) return res.status(404).json({ success: false, message: "Application not found" });
  return res.json({ success: true, seller: sellerView(seller) });
});

router.delete("/admin/seller-applications/:id", protect, adminOnly, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid business id" });
  const seller = await Seller.findById(req.params.id).select("_id owner");
  if (!seller) return res.status(404).json({ success: false, message: "Business not found." });
  await deleteSellerProducts([seller._id]);
  await Seller.deleteOne({ _id: seller._id });
  await User.updateOne({ _id: seller.owner, marketplaceBusinessId: seller._id }, { $unset: { marketplaceBusinessId: 1 } });
  return res.json({ success: true, message: "Business and its products were permanently deleted." });
});

router.get("/media-upload-mode", protect, (req, res) => {
  const storage = process.env.BLOB_READ_WRITE_TOKEN ? "vercel-blob" : process.env.VERCEL ? "unconfigured" : "local";
  return res.json({ success: true, storage });
});

const blobUploadCallbacks = (req) => ({
  onBeforeGenerateToken: async (pathname, clientPayload) => {
    let requestedSellerId = "";
    try { requestedSellerId = JSON.parse(clientPayload || "{}").sellerId || ""; } catch (_) {}
    const seller = await Seller.findOne({ _id: requestedSellerId, owner: req.user._id, status: "approved" }).select("_id");
    if (!seller) throw new Error("An approved business belonging to this account is required");
    if (!pathname.startsWith(`marketplace/${seller._id}/`)) throw new Error("Invalid marketplace upload path");
    return {
      allowedContentTypes: ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/quicktime", "video/webm", "video/3gpp"],
      maximumSizeInBytes: 50 * 1024 * 1024,
      addRandomSuffix: true,
      tokenPayload: String(seller._id),
    };
  },
  onUploadCompleted: async ({ blob, tokenPayload }) => {
    if (!mongoose.isValidObjectId(tokenPayload) || !blob.pathname.startsWith(`marketplace/${tokenPayload}/`)) {
      throw new Error("Marketplace upload did not match the authorized business");
    }
  },
});

// Vercel Blob calls back after a direct client upload; the signed Blob event is verified by handleUpload.
router.post("/product-images", async (req, res, next) => {
  if (!req.is("application/json") || req.body?.type !== "blob.upload-completed") return next();
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ success: false, message: "Vercel Blob storage is not configured" });
  try {
    const result = await handleUpload({ request: req, body: req.body, onBeforeGenerateToken: async () => ({}), onUploadCompleted: async ({ blob, tokenPayload }) => {
      if (!mongoose.isValidObjectId(tokenPayload) || !blob.pathname.startsWith(`marketplace/${tokenPayload}/`)) throw new Error("Invalid marketplace upload callback");
    } });
    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message || "Could not complete media upload" });
  }
});

router.post("/product-images", protect, async (req, res, next) => {
  if (!req.is("application/json")) return next();
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ success: false, message: "Vercel Blob storage is not configured" });
  try {
    const result = await handleUpload({ request: req, body: req.body, ...blobUploadCallbacks(req) });
    return res.status(200).json(result);
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message || "Could not prepare direct upload" });
  }
});

router.post("/product-images", protect, express.raw({ type: ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/quicktime", "video/webm", "video/3gpp"], limit: "50mb" }), async (req, res) => {
  try {
    const seller = await Seller.findOne({ owner: req.user._id, status: "approved" });
    if (!seller) return res.status(403).json({ success: false, message: "An approved business is required to upload product media" });
    const media = req.body;
    if (!Buffer.isBuffer(media) || media.length < 12) return res.status(400).json({ success: false, message: "Choose a supported photo or video" });
    const contentType = req.headers["content-type"];
    let extension, kind;
    if (media[0] === 0xff && media[1] === 0xd8 && media[2] === 0xff) { extension = "jpg"; kind = "image"; }
    else if (media.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) { extension = "png"; kind = "image"; }
    else if (media.toString("ascii", 0, 4) === "RIFF" && media.toString("ascii", 8, 12) === "WEBP") { extension = "webp"; kind = "image"; }
    else if (media.toString("ascii", 4, 8) === "ftyp" && ["video/mp4", "video/quicktime", "video/3gpp"].includes(contentType)) { extension = contentType === "video/quicktime" ? "mov" : contentType === "video/3gpp" ? "3gp" : "mp4"; kind = "video"; }
    else if (media.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])) && contentType === "video/webm") { extension = "webm"; kind = "video"; }
    else return res.status(400).json({ success: false, message: "The selected file is not a supported photo or video" });
    if (kind === "image" && media.length > 5 * 1024 * 1024) return res.status(413).json({ success: false, message: "Each photo must be 5 MB or smaller" });
    const filename = `${crypto.randomUUID()}.${extension}`;
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      if (kind === "image" && media.length > 4 * 1024 * 1024) return res.status(413).json({ success: false, message: "The photo is still too large after compression. Choose a smaller photo." });
      const blob = await putBlob(`marketplace/${seller._id}/${filename}`, media, {
        access: "public",
        addRandomSuffix: true,
        contentType,
      });
      return res.status(201).json({ success: true, mediaUrl: blob.url, kind });
    }
    const directory = path.join(__dirname, "..", "frontend", "uploads", "marketplace");
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(path.join(directory, filename), media, { flag: "wx" });
    return res.status(201).json({ success: true, mediaUrl: `/uploads/marketplace/${filename}`, kind });
  } catch (error) { return res.status(500).json({ success: false, message: "Could not save product media" }); }
});

router.post("/products", protect, async (req, res) => {
  const filter = { owner: req.user._id, status: "approved" };
  if (req.body.sellerId) {
    if (!mongoose.isValidObjectId(req.body.sellerId)) return res.status(400).json({ success: false, message: "Invalid business" });
    filter._id = req.body.sellerId;
  }
  const seller = await Seller.findOne(filter).sort({ createdAt: -1 });
  if (!seller) return res.status(403).json({ success: false, message: "Choose an approved business before listing products" });
  const name = text(req.body.name, 140), description = text(req.body.description, 3000), category = text(req.body.category, 80);
  const basePriceKobo = Number(req.body.basePriceKobo), sellerProfitKobo = Number(req.body.sellerProfitKobo), stock = Number(req.body.stock);
  const submittedImages = Array.isArray(req.body.imageUrls) ? req.body.imageUrls : [];
  const imageUrls = submittedImages.slice(0, 9).map((url) => text(url, 1000));
  const videoUrl = text(req.body.videoUrl, 1000);
  if (submittedImages.length > 9 || !imageUrls.every((url) => isAllowedMediaUrl(url, seller._id)) || (videoUrl && !isAllowedMediaUrl(videoUrl, seller._id))) return res.status(400).json({ success: false, message: "Use uploaded photos and video from approved marketplace storage" });
  if (!name || !description || !category || !Number.isSafeInteger(basePriceKobo) || basePriceKobo < 1 || !Number.isSafeInteger(sellerProfitKobo) || sellerProfitKobo < 0 || !Number.isSafeInteger(stock) || stock < 0) return res.status(400).json({ success: false, message: "Provide product details, price and profit in kobo, and a non-negative stock count" });
  try {
    const product = await Product.create({ seller: seller._id, name, description, category, imageUrls, videoUrl, basePriceKobo, sellerProfitKobo, stock });
    return res.status(201).json({ success: true, product: { id: product._id, name: product.name, priceKobo: basePriceKobo + sellerProfitKobo, stock: product.stock } });
  } catch (error) { return res.status(500).json({ success: false, message: "Could not create product" }); }
});

router.delete("/products/:id", protect, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid product" });
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    const seller = await Seller.findById(product.seller).select("owner");
    if (!seller || String(seller.owner) !== String(req.user._id)) return res.status(404).json({ success: false, message: "Product not found" });
    await Product.deleteOne({ _id: product._id });
    const mediaUrls = [...(product.imageUrls || []), product.videoUrl].filter(Boolean);
    await Promise.all(mediaUrls.map(async (url) => {
      if (url.startsWith("https://") && isAllowedMediaUrl(url) && process.env.BLOB_READ_WRITE_TOKEN) {
        await deleteBlob(url);
        return;
      }
      const match = /^\/uploads\/marketplace\/([a-f0-9-]+\.(?:jpg|png|webp|mp4|mov|webm|3gp))$/i.exec(url);
      if (!match) return;
      const filePath = path.join(__dirname, "..", "frontend", "uploads", "marketplace", path.basename(match[1]));
      try { await fs.unlink(filePath); } catch (error) { if (error.code !== "ENOENT") throw error; }
    }));
    return res.json({ success: true, message: "Product deleted" });
  } catch (_) { return res.status(500).json({ success: false, message: "Could not delete product" }); }
});

module.exports = router;
