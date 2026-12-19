var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
(() => {
  const productsNode = document.getElementById("marketProducts");
  if (!productsNode) return;
  const token = () => localStorage.getItem("mamu_token");
  let visibleProducts = [];
  let selectedProductImages = [];
  let selectedProductVideo = null;
  let blobClientLoading = null;
  const escapeHtml = (value) => String(value != null ? value : "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (kobo) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2 }).format(kobo / 100);
  const authHeaders = (json = false) => __spreadValues(__spreadValues({}, json ? { "Content-Type": "application/json" } : {}), token() ? { Authorization: "Bearer ".concat(token()) } : {});
  function ensureBlobClient() {
    if (typeof window.uploadMarketplaceBlob === "function") return Promise.resolve();
    if (!blobClientLoading) {
      blobClientLoading = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "/js/marketplace-blob-client.bundle.js?v=vercel-blob-1";
        script.onload = resolve;
        script.onerror = () => {
          blobClientLoading = null;
          reject(new Error("Vercel upload support did not load. Refresh and try again."));
        };
        document.head.appendChild(script);
      });
    }
    return blobClientLoading;
  }
  const prepareMarketplacePhoto = async (file) => {
    var _a;
    if (file.size <= 4 * 1024 * 1024) return file;
    if (typeof createImageBitmap !== "function") throw new Error("This photo is too large for upload. Choose a smaller photo.");
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2e3 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    (_a = bitmap.close) == null ? void 0 : _a.call(bitmap);
    for (const quality of [0.86, 0.76, 0.66, 0.56]) {
      const compressed = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality));
      if (compressed && compressed.size <= 4 * 1024 * 1024) return compressed;
    }
    throw new Error("This photo is too large to upload. Choose a smaller photo.");
  };
  const uploadMarketplacePhoto = (file, onProgress) => new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/marketplace/product-images");
    request.setRequestHeader("Content-Type", file.type);
    if (token()) request.setRequestHeader("Authorization", "Bearer ".concat(token()));
    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && onProgress) onProgress(Math.round(event.loaded / event.total * 100));
    });
    request.addEventListener("load", () => {
      let data;
      try {
        data = JSON.parse(request.responseText);
      } catch (_) {
        return reject(new Error("The server returned an invalid upload response."));
      }
      if (request.status < 200 || request.status >= 300 || !data.success) return reject(new Error(data.message || "Could not upload product photo."));
      resolve(data.mediaUrl);
    });
    request.addEventListener("error", () => reject(new Error("Network error while uploading the photo. Check your connection and retry.")));
    request.addEventListener("timeout", () => reject(new Error("Photo upload timed out. Check your connection and retry.")));
    request.timeout = 12e4;
    request.send(file);
  });
  async function refreshMarketplace() {
    document.getElementById("marketSearchSection").hidden = false;
    productsNode.hidden = false;
    document.getElementById("marketShopPanel").hidden = true;
    document.getElementById("marketMyProductsPanel").hidden = true;
    const query = document.getElementById("marketSearch").value.trim();
    productsNode.innerHTML = '<div class="market-status">Loading products...</div>';
    try {
      const response = await fetch("/api/marketplace/products".concat(query ? "?q=".concat(encodeURIComponent(query)) : ""));
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Could not load products.");
      if (!data.products.length) {
        productsNode.innerHTML = '<div class="market-status">No products have been posted yet. Products will appear here once sellers list them.</div>';
        return;
      }
      visibleProducts = data.products;
      productsNode.innerHTML = visibleProducts.map((product) => {
        var _a;
        return '<article class="market-product" data-product-id="'.concat(escapeHtml(product.id), '" role="button" tabindex="0" aria-label="View ').concat(escapeHtml(product.name), '">').concat(((_a = product.imageUrls) == null ? void 0 : _a[0]) ? '<img src="'.concat(escapeHtml(product.imageUrls[0]), '" alt="').concat(escapeHtml(product.name), '" loading="lazy">') : product.videoUrl ? '<div class="market-video-cover">\u25B6</div>' : '<div class="market-no-image">View product</div>', '<div class="market-product-body"><h3>').concat(escapeHtml(product.name), '</h3><div class="market-price">').concat(money(product.priceKobo), '</div><p class="market-meta">').concat(escapeHtml(product.shop.businessName), " \xB7 ").concat(escapeHtml(product.shop.city), ", ").concat(escapeHtml(product.shop.state), '</p><p class="market-meta">').concat(escapeHtml(product.category), "</p></div></article>");
      }).join("");
    } catch (error) {
      productsNode.innerHTML = '<div class="market-status">'.concat(escapeHtml(error.message), "</div>");
    }
  }
  window.refreshMarketplace = refreshMarketplace;
  const openProductCard = (card) => {
    var _a;
    const product = visibleProducts.find((item) => String(item.id) === (card == null ? void 0 : card.dataset.productId));
    if (product) (_a = window.openMarketplaceProductDetail) == null ? void 0 : _a.call(window, product);
  };
  productsNode.addEventListener("click", (event) => openProductCard(event.target.closest("[data-product-id]")));
  productsNode.addEventListener("keydown", (event) => {
    const card = event.target.closest("[data-product-id]");
    if (card && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openProductCard(card);
    }
  });
  async function loadSellerStatus() {
    const area = document.getElementById("marketSellerStatus"), list = document.getElementById("marketBusinesses");
    if (!token()) {
      area.textContent = "Sign in to view or register your businesses.";
      list.innerHTML = "";
      return [];
    }
    try {
      const response = await fetch("/api/marketplace/seller/me", { headers: authHeaders() });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load your businesses.");
      const sellers = data.sellers || (data.seller ? [data.seller] : []);
      area.textContent = sellers.length ? "Business approval status:" : "You have no registered businesses yet.";
      document.getElementById("marketSellerForm").hidden = sellers.length > 0;
      const approved = sellers.filter((seller) => seller.status === "approved");
      const select = document.getElementById("marketBusinessSelect");
      select.innerHTML = approved.map((seller) => '<option value="'.concat(escapeHtml(seller.id), '">').concat(escapeHtml(seller.businessName), "</option>")).join("");
      document.getElementById("marketListingSection").hidden = !approved.length;
      list.innerHTML = sellers.map((seller) => {
        const status = seller.status === "approved" ? "Approved" : seller.status === "pending" ? "Pending review" : seller.status[0].toUpperCase() + seller.status.slice(1);
        return '<article class="market-business-card"><div class="market-business-head"><strong>'.concat(escapeHtml(seller.businessName), '</strong><span class="market-business-status ').concat(escapeHtml(seller.status), '">').concat(status, "</span></div><p>").concat(escapeHtml(seller.address), ", ").concat(escapeHtml(seller.city), ", ").concat(escapeHtml(seller.state), "</p>").concat(seller.reviewNote ? "<p>".concat(escapeHtml(seller.reviewNote), "</p>") : "", "</article>");
      }).join("");
      return sellers;
    } catch (error) {
      area.textContent = error.message;
      return [];
    }
  }
  async function loadAdminApplications() {
    const section = document.getElementById("marketAdminSection"), area = document.getElementById("marketAdminList");
    if (!token()) {
      section.hidden = true;
      return;
    }
    try {
      const response = await fetch("/api/marketplace/admin/seller-applications", { headers: authHeaders() });
      const data = await response.json();
      if (!response.ok) {
        section.hidden = true;
        return;
      }
      section.hidden = false;
      area.innerHTML = data.sellers.length ? data.sellers.map((seller) => '<div class="market-admin-row"><b>'.concat(escapeHtml(seller.businessName), "</b><br>").concat(escapeHtml(seller.phone), " \xB7 ").concat(escapeHtml(seller.address), ", ").concat(escapeHtml(seller.city), ", ").concat(escapeHtml(seller.state), '<br><button class="market-button" data-review="approved" data-id="').concat(escapeHtml(seller.id), '">Approve</button><button class="market-button secondary" data-review="rejected" data-id="').concat(escapeHtml(seller.id), '">Reject</button></div>')).join("") : "No pending applications.";
    } catch (_) {
      section.hidden = true;
    }
  }
  document.getElementById("marketMenuButton").addEventListener("click", (event) => {
    const menu = document.getElementById("marketMenu");
    menu.hidden = !menu.hidden;
    event.currentTarget.setAttribute("aria-expanded", String(!menu.hidden));
  });
  document.getElementById("marketAdminLink").addEventListener("click", () => {
    window.location.href = "/marketplace-admin.html";
  });
  const settingsAdminButton = document.getElementById("settingsMarketplaceAdminBtn");
  if (settingsAdminButton && token()) {
    let adminAccessChecked = false;
    const checkAdminAccess = async () => {
      if (adminAccessChecked) return;
      adminAccessChecked = true;
      try {
        const response = await fetch("/api/marketplace/admin/seller-applications", { headers: authHeaders() });
        if (response.ok) settingsAdminButton.hidden = false;
        else if (response.status !== 401 && response.status !== 403) adminAccessChecked = false;
      } catch (_) {
        adminAccessChecked = false;
      }
    };
    document.querySelectorAll('[data-page="settingsPage"]').forEach((button) => button.addEventListener("click", checkAdminAccess));
    settingsAdminButton.addEventListener("click", () => {
      window.location.href = "/marketplace-admin.html";
    });
  }
  window.showMarketplaceMyProducts = async () => {
    document.getElementById("marketMenu").hidden = true;
    document.getElementById("marketSearchSection").hidden = true;
    productsNode.hidden = true;
    document.getElementById("marketShopPanel").hidden = true;
    const panel = document.getElementById("marketMyProductsPanel"), list = document.getElementById("marketMyProducts");
    panel.hidden = false;
    list.innerHTML = '<div class="market-status">Loading your products...</div>';
    const sellers = await loadSellerStatus();
    const products = sellers.flatMap((seller) => (seller.products || []).map((product) => __spreadProps(__spreadValues({}, product), { shop: product.shop || { businessName: seller.businessName, city: seller.city, state: seller.state } })));
    list._products = products;
    list.innerHTML = products.length ? products.map((product) => {
      var _a;
      return '<article class="market-product" data-my-product-id="'.concat(escapeHtml(product.id), '" role="button" tabindex="0">').concat(((_a = product.imageUrls) == null ? void 0 : _a[0]) ? '<img src="'.concat(escapeHtml(product.imageUrls[0]), '" alt="').concat(escapeHtml(product.name), '" loading="lazy">') : product.videoUrl ? '<div class="market-video-cover">\u25B6</div>' : '<div class="market-no-image">No image</div>', '<div class="market-product-body"><h3>').concat(escapeHtml(product.name), '</h3><div class="market-price">').concat(money(product.priceKobo), '</div><p class="market-meta">').concat(escapeHtml(product.shop.businessName), '</p><p class="market-meta">').concat(escapeHtml(product.category), " \xB7 Stock: ").concat(product.stock, "</p></div></article>");
    }).join("") : '<div class="market-status">You have not listed any products yet.</div>';
  };
  document.getElementById("marketMyProductsButton").addEventListener("click", () => {
    document.getElementById("marketMenu").hidden = true;
    window.showMarketplaceMyProducts();
  });
  document.getElementById("marketMyProducts").addEventListener("click", (event) => {
    var _a, _b;
    const card = event.target.closest("[data-my-product-id]");
    if (!card) return;
    const item = (_a = document.getElementById("marketMyProducts")._products) == null ? void 0 : _a.find((entry) => String(entry.id) === card.dataset.myProductId);
    if (item) (_b = window.openMarketplaceProductDetail) == null ? void 0 : _b.call(window, item, { allowDelete: true, returnToMyProducts: true });
  });
  document.getElementById("marketBrowseProducts").addEventListener("click", () => {
    document.getElementById("marketMenu").hidden = true;
    document.getElementById("marketMenuButton").setAttribute("aria-expanded", "false");
    refreshMarketplace();
  });
  document.getElementById("marketOpenShop").addEventListener("click", async () => {
    document.getElementById("marketMenu").hidden = true;
    document.getElementById("marketMenuButton").setAttribute("aria-expanded", "false");
    document.getElementById("marketSearchSection").hidden = true;
    productsNode.hidden = true;
    document.getElementById("marketMyProductsPanel").hidden = true;
    document.getElementById("marketShopPanel").hidden = false;
    document.getElementById("marketBusinesses").hidden = false;
    document.getElementById("marketSellerStatus").hidden = false;
    document.getElementById("marketSellerForm").hidden = true;
    document.getElementById("marketListingSection").hidden = true;
    await Promise.all([loadSellerStatus(), loadAdminApplications()]);
  });
  document.getElementById("marketAddBusiness").addEventListener("click", async () => {
    document.getElementById("marketMenu").hidden = true;
    document.getElementById("marketSearchSection").hidden = true;
    productsNode.hidden = true;
    document.getElementById("marketMyProductsPanel").hidden = true;
    document.getElementById("marketShopPanel").hidden = false;
    document.getElementById("marketBusinesses").hidden = true;
    document.getElementById("marketSellerStatus").hidden = true;
    document.getElementById("marketSellerForm").hidden = false;
    document.getElementById("marketAdminSection").hidden = true;
    const sellers = await loadSellerStatus();
    document.getElementById("marketListingSection").hidden = true;
    if (sellers.length) {
      document.getElementById("marketSellerStatus").hidden = false;
      document.getElementById("marketSellerStatus").textContent = "Each user can register only one business. Your existing application is shown under My businesses.";
    }
  });
  document.getElementById("marketAddProduct").addEventListener("click", async () => {
    document.getElementById("marketMenu").hidden = true;
    document.getElementById("marketSearchSection").hidden = true;
    productsNode.hidden = true;
    document.getElementById("marketMyProductsPanel").hidden = true;
    document.getElementById("marketShopPanel").hidden = false;
    document.getElementById("marketBusinesses").hidden = true;
    document.getElementById("marketSellerStatus").hidden = true;
    document.getElementById("marketSellerForm").hidden = true;
    document.getElementById("marketAdminSection").hidden = true;
    const sellers = await loadSellerStatus();
    const approved = sellers.filter((seller) => seller.status === "approved");
    if (!approved.length) {
      const status = document.getElementById("marketSellerStatus");
      status.hidden = false;
      status.textContent = sellers.length ? "No business is approved yet. Products become available after approval." : "Register a business first, then wait for approval to add products.";
      return;
    }
    document.getElementById("marketListingSection").hidden = false;
  });
  document.getElementById("marketRefresh").addEventListener("click", refreshMarketplace);
  let searchTimer;
  document.getElementById("marketSearch").addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(refreshMarketplace, 250);
  });
  document.getElementById("marketAdminRefresh").addEventListener("click", loadAdminApplications);
  document.getElementById("marketSellerForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = document.getElementById("marketSellerMessage"), button = event.currentTarget.querySelector("button[type=submit]");
    if (!token()) {
      status.className = "market-message error";
      status.textContent = "Please sign in to your MAMU account first.";
      return;
    }
    button.disabled = true;
    status.className = "market-message";
    status.textContent = "Submitting...";
    try {
      const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
      const response = await fetch("/api/marketplace/seller-applications", { method: "POST", headers: authHeaders(true), body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not submit your application.");
      status.className = "market-message success";
      status.textContent = "Application submitted. We will notify you after review.";
      await loadSellerStatus();
      event.currentTarget.reset();
    } catch (error) {
      status.className = "market-message error";
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
  const mediaStatus = document.getElementById("marketMediaStatus");
  const clearMediaSelection = () => {
    selectedProductImages = [];
    selectedProductVideo = null;
    ["marketProductPhotos", "marketCameraPhoto", "marketProductVideo", "marketCameraVideo"].forEach((id) => {
      document.getElementById(id).value = "";
    });
    mediaStatus.textContent = "Photos: max 9, 5 MB each. Video: max 1, 50 MB.";
  };
  const addPhotos = (files) => {
    const incoming = Array.from(files);
    const valid = incoming.filter((file) => ["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size <= 5 * 1024 * 1024);
    const remaining = 9 - selectedProductImages.length;
    selectedProductImages = [...selectedProductImages, ...valid.slice(0, remaining)];
    mediaStatus.textContent = "".concat(selectedProductImages.length, "/9 photos selected").concat(incoming.length > valid.length ? " \xB7 Some files were unsupported or over 5 MB" : "").concat(valid.length > remaining ? " \xB7 Maximum is 9" : "");
  };
  ["marketChoosePhotos", "marketTakePhoto", "marketChooseVideo", "marketRecordVideo"].forEach((id, index) => {
    document.getElementById(id).addEventListener("click", () => document.getElementById(["marketProductPhotos", "marketCameraPhoto", "marketProductVideo", "marketCameraVideo"][index]).click());
  });
  ["marketProductPhotos", "marketCameraPhoto"].forEach((id) => document.getElementById(id).addEventListener("change", (event) => {
    addPhotos(event.target.files);
    event.target.value = "";
  }));
  ["marketProductVideo", "marketCameraVideo"].forEach((id) => document.getElementById(id).addEventListener("change", (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (!["video/mp4", "video/quicktime", "video/webm", "video/3gpp"].includes(file.type) || file.size > 50 * 1024 * 1024) {
      mediaStatus.textContent = "Choose an MP4, MOV, WebM or 3GP video up to 50 MB.";
      return;
    }
    selectedProductVideo = file;
    mediaStatus.textContent = "".concat(selectedProductImages.length, "/9 photos and 1 video selected: ").concat(escapeHtml(file.name));
  }));
  document.getElementById("marketListingForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget, status = document.getElementById("marketListingMessage"), button = form.querySelector("button[type=submit]");
    const values = Object.fromEntries(new FormData(form).entries());
    const toKobo = (value) => Math.round(Number(value) * 100);
    button.disabled = true;
    status.className = "market-message";
    status.textContent = "Adding product...";
    try {
      const imageUrls = [];
      let videoUrl = "";
      const files = [...selectedProductImages.map((file) => ({ file, kind: "photo" })), ...selectedProductVideo ? [{ file: selectedProductVideo, kind: "video" }] : []];
      let storage = "local";
      if (files.length) {
        const modeResponse = await fetch("/api/marketplace/media-upload-mode", { headers: authHeaders() });
        const modeData = await modeResponse.json();
        if (!modeResponse.ok || !modeData.success) throw new Error(modeData.message || "Could not check media storage.");
        storage = modeData.storage;
        if (storage === "unconfigured") throw new Error("Product media storage is not configured on this Vercel site yet.");
      }
      for (let index = 0; index < files.length; index += 1) {
        const { file: mediaFile, kind } = files[index];
        status.textContent = kind === "video" ? "Uploading video..." : "Uploading photo ".concat(index + 1, "/").concat(selectedProductImages.length, "...");
        let mediaUrl;
        if (storage === "vercel-blob") {
          if (kind === "photo") {
            status.textContent = "Preparing photo ".concat(index + 1, "/").concat(selectedProductImages.length, "...");
            const preparedPhoto = await prepareMarketplacePhoto(mediaFile);
            mediaUrl = await uploadMarketplacePhoto(preparedPhoto, (percentage) => {
              status.textContent = "Uploading photo ".concat(index + 1, "/").concat(selectedProductImages.length, "... ").concat(percentage, "%");
            });
          } else {
            await ensureBlobClient();
            if (typeof window.uploadMarketplaceBlob !== "function") throw new Error("Vercel upload support did not load. Refresh and try again.");
            mediaUrl = await window.uploadMarketplaceBlob(mediaFile, values.sellerId, (percentage) => {
              status.textContent = "Uploading ".concat(kind, "... ").concat(Math.round(percentage), "%");
            });
          }
        } else {
          const uploadResponse = await fetch("/api/marketplace/product-images", { method: "POST", headers: __spreadProps(__spreadValues({}, authHeaders()), { "Content-Type": mediaFile.type }), body: mediaFile });
          const uploadData = await uploadResponse.json();
          if (!uploadResponse.ok || !uploadData.success) throw new Error(uploadData.message || "Could not upload product media.");
          mediaUrl = uploadData.mediaUrl;
        }
        if (kind === "video") videoUrl = mediaUrl;
        else imageUrls.push(mediaUrl);
      }
      const payload = { sellerId: values.sellerId, name: values.name, description: values.description, category: values.category, basePriceKobo: toKobo(values.basePriceNaira), sellerProfitKobo: toKobo(values.profitNaira), stock: Number(values.stock), imageUrls, videoUrl };
      status.textContent = "Saving product...";
      const response = await fetch("/api/marketplace/products", { method: "POST", headers: authHeaders(true), body: JSON.stringify(payload) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not add product.");
      status.className = "market-message success";
      status.textContent = "Product added to your shop.";
      form.reset();
      clearMediaSelection();
      await Promise.all([refreshMarketplace(), loadSellerStatus()]);
    } catch (error) {
      status.className = "market-message error";
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
  document.getElementById("marketAdminList").addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-review]");
    if (!button) return;
    button.disabled = true;
    try {
      const response = await fetch("/api/marketplace/admin/seller-applications/".concat(encodeURIComponent(button.dataset.id)), { method: "PATCH", headers: authHeaders(true), body: JSON.stringify({ status: button.dataset.review }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not update application.");
      await loadAdminApplications();
    } catch (error) {
      button.disabled = false;
      window.alert(error.message);
    }
  });
})();
