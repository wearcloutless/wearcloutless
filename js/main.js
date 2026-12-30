/* ==========================================================================
   CLOUTLESS — VANILLA JS STORE ENGINE
   --------------------------------------------------------------------------
   Plain ES6+, zero frameworks, CSP-compliant (`script-src 'self'`).
   Powers: header scroll, mobile menu, search overlay, slide-over bag drawer,
   empty/live grids, VIEW 2|4 density toggle, PDP swatches/swipe/pincode,
   size guide modal, full COD checkout (UPI hook via `upiEnabled`), FAQs,
   archive, and contact form.
   ========================================================================== */

(function () {
  "use strict";

  const CART_KEY = "cloutless_bag_v2";
  const COUPON_KEY = "cloutless_coupon_v2";
  const DENSITY_KEY = "cloutless_grid_density_v2";
  const UPDATES_KEY = "cloutless_updates_v2";

  const CATEGORY_LABELS = {
    tees: "Tees",
    oversized: "Oversized",
    hoodies: "Hoodies",
    caps: "Caps",
  };

  /* ------------------------------------------------------------------------
     1. HELPERS
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatINR(amount) {
    return `${STORE_CONFIG.currency}${Number(amount || 0).toLocaleString("en-IN")}`;
  }

  function waUrl(message) {
    const num = String(STORE_CONFIG.whatsappNumber || "").replace(/\D/g, "");
    return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
  }

  function getProductById(id) {
    const n = Number(id);
    if (!Number.isFinite(n)) return null;
    return PRODUCTS.find((p) => Number(p.id) === n) || null;
  }

  function getPrimaryColor(product) {
    if (product && Array.isArray(product.colors) && product.colors.length > 0) {
      return product.colors[0];
    }
    return {
      name: (product && product.color) || "Default",
      hex: "#111111",
      images: product && product.image ? [product.image] : [],
    };
  }

  function getColorByName(product, name) {
    if (product && Array.isArray(product.colors) && product.colors.length > 0) {
      return product.colors.find((c) => c.name === name) || product.colors[0];
    }
    return getPrimaryColor(product);
  }

  function getColorImages(colorObj) {
    if (colorObj && Array.isArray(colorObj.images) && colorObj.images.length > 0) {
      return colorObj.images;
    }
    return [];
  }

  function getAvailableSizes(product) {
    if (!product || product.inStock === false) return [];
    const oos = new Set(product.outOfStockSizes || []);
    return (product.sizes || []).filter((s) => !oos.has(s));
  }

  function getCategoryLabel(cat) {
    return CATEGORY_LABELS[cat] || String(cat || "").toUpperCase();
  }

  function showToast(msg, linkHref, linkLabel) {
    document.querySelectorAll(".toast").forEach((el) => el.remove());
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    const isExternal = linkHref && /^https?:\/\//i.test(linkHref);
    toast.innerHTML = `<span>${escapeHtml(msg)}</span>${
      linkHref
        ? `<a href="${escapeHtml(linkHref)}"${
            isExternal ? ' target="_blank" rel="noopener noreferrer"' : ""
          }>${escapeHtml(linkLabel || "view")}</a>`
        : ""
    }`;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 260);
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     2. COUPONS & CART STATE (localStorage)
     ------------------------------------------------------------------------ */
  function hasCoupons() {
    return typeof COUPONS !== "undefined" && COUPONS && Object.keys(COUPONS).length > 0;
  }

  function getSavedCoupon() {
    try {
      return (localStorage.getItem(COUPON_KEY) || "").trim().toUpperCase();
    } catch {
      return "";
    }
  }

  function saveCoupon(code) {
    try {
      if (code) localStorage.setItem(COUPON_KEY, code.trim().toUpperCase());
      else localStorage.removeItem(COUPON_KEY);
    } catch {
      // ignore storage restrictions
    }
  }

  function calcCoupon(subtotal, rawCode) {
    if (!rawCode || !hasCoupons()) {
      return { valid: false, discount: 0, coupon: null, message: "" };
    }
    const code = rawCode.trim().toUpperCase();
    const c = COUPONS[code];
    if (!c) {
      return { valid: false, discount: 0, coupon: null, message: "Code not found or inactive." };
    }
    if (subtotal < (c.minOrder || 0)) {
      return {
        valid: false,
        discount: 0,
        coupon: null,
        message: `Add ${formatINR((c.minOrder || 0) - subtotal)} more to apply ${c.code}.`,
      };
    }
    const discount =
      c.type === "percent"
        ? Math.round((subtotal * Number(c.value || 0)) / 100)
        : Math.min(subtotal, Number(c.value || 0));
    return { valid: true, discount, coupon: c, message: `${c.code} applied.` };
  }

  function getBag() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item) => getProductById(item.id) && Number(item.qty) > 0);
    } catch {
      return [];
    }
  }

  function saveBag(bag) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(bag));
    } catch {
      // ignore storage restrictions
    }
    updateBagCounts();
    renderBagDrawer();
  }

  function getBagTotals(bag = getBag()) {
    let subtotal = 0;
    let count = 0;
    bag.forEach((item) => {
      const p = getProductById(item.id);
      if (!p) return;
      subtotal += Number(p.price) * Number(item.qty);
      count += Number(item.qty);
    });
    const couponRes = calcCoupon(subtotal, getSavedCoupon());
    const discount = couponRes.valid ? couponRes.discount : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping =
      subtotal === 0 || afterDiscount >= STORE_CONFIG.freeShippingThreshold
        ? 0
        : STORE_CONFIG.shippingCharge;
    return {
      count,
      subtotal,
      discount,
      appliedCoupon: couponRes.valid ? couponRes.coupon : null,
      shipping,
      total: afterDiscount + shipping,
      remainingForFree: Math.max(0, STORE_CONFIG.freeShippingThreshold - afterDiscount),
    };
  }

  function addToBag(productId, size, colorName, qty = 1, openDrawerAfter = true) {
    const p = getProductById(productId);
    if (!p) return false;
    const avail = getAvailableSizes(p);
    if (avail.length === 0) {
      showToast("Sold out");
      return false;
    }
    const chosenSize = size && avail.includes(size) ? size : avail[0];
    const colorObj = getColorByName(p, colorName);
    const chosenColor = colorObj.name;
    const addQty = Math.max(1, Math.min(10, Number(qty) || 1));

    const bag = getBag();
    const existing = bag.find(
      (i) => Number(i.id) === Number(p.id) && i.size === chosenSize && i.color === chosenColor
    );
    if (existing) {
      existing.qty = Math.min(10, Number(existing.qty) + addQty);
    } else {
      bag.push({ id: p.id, size: chosenSize, color: chosenColor, qty: addQty });
    }
    saveBag(bag);
    if (openDrawerAfter) {
      openBagDrawer();
    } else {
      showToast(`Added ${p.name} (${chosenSize})`);
    }
    return true;
  }

  function updateBagQty(id, size, color, delta) {
    const bag = getBag();
    const idx = bag.findIndex(
      (i) => Number(i.id) === Number(id) && i.size === size && i.color === color
    );
    if (idx === -1) return;
    bag[idx].qty = Number(bag[idx].qty) + delta;
    if (bag[idx].qty <= 0) bag.splice(idx, 1);
    else if (bag[idx].qty > 10) bag[idx].qty = 10;
    saveBag(bag);
  }

  function removeBagItem(id, size, color) {
    const bag = getBag().filter(
      (i) => !(Number(i.id) === Number(id) && i.size === size && i.color === color)
    );
    saveBag(bag);
  }

  function updateBagCounts() {
    const { count } = getBagTotals();
    document.querySelectorAll("[data-bag-count]").forEach((el) => {
      el.textContent = String(count);
    });
  }

  /* ------------------------------------------------------------------------
     3. GLOBAL CHROME: HEADER, DRAWERS, SEARCH & BAG
     ------------------------------------------------------------------------ */
  let sharedBackdrop = null;
  let mobileDrawer = null;
  let searchOverlay = null;
  let bagDrawer = null;
  let bagCouponFeedback = { text: "", isError: false };
  let lastFocusedEl = null;
  let revealObserver = null;

  function setPageInert(isInert) {
    ["main", "header", "footer", ".top-bar"].forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        if (isInert) el.setAttribute("inert", "");
        else el.removeAttribute("inert");
      });
    });
  }

  function restoreFocus() {
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function" && document.contains(lastFocusedEl)) {
      try {
        lastFocusedEl.focus({ preventScroll: true });
      } catch {
        // ignore focus errors
      }
    }
    lastFocusedEl = null;
  }

  function ensureOverlays() {
    if (!document.getElementById("cl-backdrop")) {
      sharedBackdrop = document.createElement("div");
      sharedBackdrop.id = "cl-backdrop";
      sharedBackdrop.className = "backdrop";
      document.body.appendChild(sharedBackdrop);
      sharedBackdrop.addEventListener("click", closeAllOverlays);
    } else {
      sharedBackdrop = document.getElementById("cl-backdrop");
    }

    if (!document.getElementById("cl-mobile-drawer")) {
      mobileDrawer = document.createElement("aside");
      mobileDrawer.id = "cl-mobile-drawer";
      mobileDrawer.className = "mobile-drawer";
      mobileDrawer.setAttribute("aria-label", "Navigation menu");
      mobileDrawer.setAttribute("aria-hidden", "true");
      mobileDrawer.innerHTML = `
        <div class="drawer-head">
          <a class="brand-mark" href="index.html" aria-label="Cloutless home">
            <svg class="brand-mark__mono" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <circle cx="32" cy="32" r="20" stroke="currentColor" stroke-width="4.2"/>
              <line x1="14" y1="50" x2="50" y2="14" stroke="currentColor" stroke-width="4.2" stroke-linecap="square"/>
            </svg>
            <span class="brand-mark__sep" aria-hidden="true"></span>
            <span>CLOUTLESS</span>
          </a>
          <button type="button" class="drawer-close" data-close-overlay>close</button>
        </div>
        <nav class="mobile-drawer__links" aria-label="Mobile navigation">
          <a href="shop.html">Shop</a>
          <a href="archive.html">Archive</a>
          <a href="about.html">About</a>
          <a href="contact.html">Contact</a>
          <a href="cart.html">Bag (<span data-bag-count>0</span>)</a>
        </nav>
        <div class="mobile-drawer__foot">
          <a href="${escapeHtml(waUrl(STORE_CONFIG.defaultWhatsAppMessage))}" target="_blank" rel="noopener noreferrer">WhatsApp · ${escapeHtml(STORE_CONFIG.displayPhone)}</a>
          <a href="${escapeHtml(STORE_CONFIG.instagramUrl)}" target="_blank" rel="noopener noreferrer">Instagram · ${escapeHtml(STORE_CONFIG.instagramHandle)}</a>
          <span>India / INR</span>
        </div>
      `;
      document.body.appendChild(mobileDrawer);
    } else {
      mobileDrawer = document.getElementById("cl-mobile-drawer");
    }

    if (!document.getElementById("cl-search-overlay")) {
      searchOverlay = document.createElement("div");
      searchOverlay.id = "cl-search-overlay";
      searchOverlay.className = "search-overlay";
      searchOverlay.setAttribute("role", "dialog");
      searchOverlay.setAttribute("aria-modal", "true");
      searchOverlay.setAttribute("aria-label", "Search products");
      searchOverlay.setAttribute("aria-hidden", "true");
      searchOverlay.innerHTML = `
        <div class="container search-overlay__inner">
          <div class="search-bar">
            <label for="cl-search-input" class="sr-only">Search Cloutless</label>
            <input id="cl-search-input" class="search-input" type="search" placeholder="Search tees, hoodies, caps..." autocomplete="off" />
            <button type="button" class="drawer-close" data-close-overlay>close</button>
          </div>
          <div id="cl-search-results" class="search-results"></div>
        </div>
      `;
      document.body.appendChild(searchOverlay);

      const input = document.getElementById("cl-search-input");
      input.addEventListener("input", () => renderSearchResults(input.value));
      renderSearchResults("");
    } else {
      searchOverlay = document.getElementById("cl-search-overlay");
    }

    if (!document.getElementById("cl-bag-drawer")) {
      bagDrawer = document.createElement("aside");
      bagDrawer.id = "cl-bag-drawer";
      bagDrawer.className = "bag-drawer";
      bagDrawer.setAttribute("role", "dialog");
      bagDrawer.setAttribute("aria-modal", "true");
      bagDrawer.setAttribute("aria-label", "Shopping bag");
      bagDrawer.setAttribute("aria-hidden", "true");
      document.body.appendChild(bagDrawer);
      renderBagDrawer();
    } else {
      bagDrawer = document.getElementById("cl-bag-drawer");
    }

    document.querySelectorAll("[data-close-overlay]").forEach((btn) => {
      if (btn.dataset.bound === "1") return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", closeAllOverlays);
    });
  }

  function closeAllOverlays(restore = true) {
    const hadOpen = [mobileDrawer, searchOverlay, bagDrawer].some(
      (el) => el && el.classList.contains("is-open")
    );
    [mobileDrawer, searchOverlay, bagDrawer].forEach((el) => {
      if (el) {
        el.classList.remove("is-open");
        el.setAttribute("aria-hidden", "true");
      }
    });
    if (sharedBackdrop) sharedBackdrop.classList.remove("is-open");
    const sizeModal = document.getElementById("cl-size-modal");
    if (!sizeModal || !sizeModal.classList.contains("is-open")) {
      document.body.classList.remove("no-scroll");
      setPageInert(false);
    }
    document.querySelectorAll("[data-menu-open]").forEach((b) => b.setAttribute("aria-expanded", "false"));
    if (hadOpen && restore) restoreFocus();
  }

  function openMobileMenu() {
    const trigger = document.activeElement;
    closeAllOverlays(false);
    lastFocusedEl = trigger;
    mobileDrawer.classList.add("is-open");
    mobileDrawer.setAttribute("aria-hidden", "false");
    sharedBackdrop.classList.add("is-open");
    document.body.classList.add("no-scroll");
    setPageInert(true);
    document.querySelectorAll("[data-menu-open]").forEach((b) => b.setAttribute("aria-expanded", "true"));
    const closeBtn = mobileDrawer.querySelector("[data-close-overlay]");
    if (closeBtn) setTimeout(() => closeBtn.focus(), 60);
  }

  function openSearchOverlay() {
    const trigger = document.activeElement;
    closeAllOverlays(false);
    lastFocusedEl = trigger;
    searchOverlay.classList.add("is-open");
    searchOverlay.setAttribute("aria-hidden", "false");
    sharedBackdrop.classList.add("is-open");
    document.body.classList.add("no-scroll");
    setPageInert(true);
    const input = document.getElementById("cl-search-input");
    if (input) setTimeout(() => input.focus(), 80);
  }

  function openBagDrawer() {
    const trigger = document.activeElement;
    closeAllOverlays(false);
    lastFocusedEl = trigger;
    renderBagDrawer();
    bagDrawer.classList.add("is-open");
    bagDrawer.setAttribute("aria-hidden", "false");
    sharedBackdrop.classList.add("is-open");
    document.body.classList.add("no-scroll");
    setPageInert(true);
    const closeBtn = bagDrawer.querySelector("[data-close-overlay]");
    if (closeBtn) setTimeout(() => closeBtn.focus(), 60);
  }

  function renderSearchResults(query) {
    const out = document.getElementById("cl-search-results");
    if (!out) return;
    const q = String(query || "").trim().toLowerCase();

    if (PRODUCTS.length === 0) {
      out.innerHTML = `<p class="search-empty">New collection is currently in production. Check back soon or follow <a href="${escapeHtml(
        STORE_CONFIG.instagramUrl
      )}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">${escapeHtml(
        STORE_CONFIG.instagramHandle
      )}</a>.</p>`;
      return;
    }

    const matches = q
      ? PRODUCTS.filter((p) => {
          const hay = [
            p.name,
            p.sku,
            p.category,
            p.gsm,
            p.fit,
            p.material,
            (p.colors || []).map((c) => c.name).join(" "),
          ]
            .join(" ")
            .toLowerCase();
          return hay.includes(q);
        })
      : PRODUCTS.slice(0, 4);

    if (matches.length === 0) {
      out.innerHTML = `<p class="search-empty">No pieces matched "${escapeHtml(query)}".</p>`;
      return;
    }

    out.innerHTML = `<div class="product-grid">${matches.map(renderProductCard).join("")}</div>`;
    bindProductCardEvents(out);
  }

  function renderBagDrawer() {
    if (!bagDrawer) return;
    const bag = getBag();
    if (bag.length === 0) bagCouponFeedback = { text: "", isError: false };
    const totals = getBagTotals(bag);
    const pct = Math.min(
      100,
      Math.round(((totals.subtotal - totals.discount) / STORE_CONFIG.freeShippingThreshold) * 100)
    );

    const itemsHtml =
      bag.length === 0
        ? `
          <div class="bag-empty">
            <p>${
              PRODUCTS.length === 0
                ? "Your bag is empty. New pieces will be available to shop here soon."
                : "Your bag is currently empty."
            }</p>
            <a class="btn btn--outline btn--sm" href="shop.html">view collection</a>
          </div>
        `
        : bag
            .map((item) => {
              const p = getProductById(item.id);
              if (!p) return "";
              const c = getColorByName(p, item.color);
              const imgs = getColorImages(c);
              const thumb = imgs[0] || "";
              return `
                <div class="bag-item">
                  <a class="bag-item__img-wrap" href="product.html?id=${p.id}">
                    ${thumb ? `<img src="${escapeHtml(thumb)}" alt="${escapeHtml(p.name)}" width="76" height="101" loading="lazy" />` : ""}
                  </a>
                  <div>
                    <div class="bag-item__top">
                      <a class="bag-item__title" href="product.html?id=${p.id}">${escapeHtml(p.name)}</a>
                      <span class="bag-item__price">${formatINR(p.price * item.qty)}</span>
                    </div>
                    <div class="bag-item__meta">${escapeHtml(c.name)} / ${escapeHtml(item.size)}</div>
                    <div class="bag-item__actions">
                      <div class="qty-box">
                        <button type="button" data-bag-dec="${p.id}" data-size="${escapeHtml(item.size)}" data-color="${escapeHtml(c.name)}" aria-label="Decrease quantity">−</button>
                        <span>${item.qty}</span>
                        <button type="button" data-bag-inc="${p.id}" data-size="${escapeHtml(item.size)}" data-color="${escapeHtml(c.name)}" aria-label="Increase quantity">+</button>
                      </div>
                      <button type="button" class="remove-link" data-bag-remove="${p.id}" data-size="${escapeHtml(item.size)}" data-color="${escapeHtml(c.name)}">remove</button>
                    </div>
                  </div>
                </div>
              `;
            })
            .join("");

    const couponBlock =
      bag.length > 0 && hasCoupons()
        ? `
          <form class="coupon-row" id="drawer-coupon-form">
            <input type="text" id="drawer-coupon-input" placeholder="Coupon code" value="${escapeHtml(
              totals.appliedCoupon ? totals.appliedCoupon.code : ""
            )}" ${totals.appliedCoupon ? "readonly" : ""} />
            <button type="submit" class="btn btn--hairline btn--sm">${totals.appliedCoupon ? "remove" : "apply"}</button>
          </form>
          ${
            bagCouponFeedback.text
              ? `<p class="coupon-msg ${bagCouponFeedback.isError ? "is-error" : ""}">${escapeHtml(bagCouponFeedback.text)}</p>`
              : ""
          }
        `
        : "";

    bagDrawer.innerHTML = `
      <div class="bag-drawer__head">
        <span class="micro-label">Bag (${totals.count})</span>
        <button type="button" class="drawer-close" data-close-overlay>close</button>
      </div>
      <div class="bag-shipping">
        <p class="bag-shipping__text">${
          totals.remainingForFree === 0 && totals.count > 0
            ? "Free shipping unlocked."
            : `Add ${formatINR(totals.remainingForFree)} more for free shipping across India.`
        }</p>
        <div class="bag-shipping__track"><div class="bag-shipping__fill" style="width:${Math.max(0, pct)}%;"></div></div>
      </div>
      <div class="bag-drawer__body">${itemsHtml}</div>
      ${
        bag.length > 0
          ? `
            <div class="bag-drawer__foot">
              ${couponBlock}
              <div class="summary-row"><span>Subtotal</span><span>${formatINR(totals.subtotal)}</span></div>
              ${
                totals.discount > 0
                  ? `<div class="summary-row"><span>Discount</span><span>−${formatINR(totals.discount)}</span></div>`
                  : ""
              }
              <div class="summary-row"><span>Shipping</span><span>${totals.shipping === 0 ? "Free" : formatINR(totals.shipping)}</span></div>
              <div class="summary-row summary-row--total"><span>Total</span><span>${formatINR(totals.total)}</span></div>
              <a class="btn btn--full" href="cart.html">checkout</a>
            </div>
          `
          : ""
      }
    `;

    bagDrawer.querySelector("[data-close-overlay]").addEventListener("click", closeAllOverlays);
    bagDrawer.querySelectorAll("[data-bag-dec]").forEach((b) =>
      b.addEventListener("click", () => updateBagQty(b.dataset.bagDec, b.dataset.size, b.dataset.color, -1))
    );
    bagDrawer.querySelectorAll("[data-bag-inc]").forEach((b) =>
      b.addEventListener("click", () => updateBagQty(b.dataset.bagInc, b.dataset.size, b.dataset.color, 1))
    );
    bagDrawer.querySelectorAll("[data-bag-remove]").forEach((b) =>
      b.addEventListener("click", () => removeBagItem(b.dataset.bagRemove, b.dataset.size, b.dataset.color))
    );

    const cForm = document.getElementById("drawer-coupon-form");
    if (cForm) {
      cForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (totals.appliedCoupon) {
          saveCoupon("");
          bagCouponFeedback = { text: "Coupon removed.", isError: false };
        } else {
          const val = (document.getElementById("drawer-coupon-input").value || "").trim().toUpperCase();
          const res = calcCoupon(totals.subtotal, val);
          if (res.valid) {
            saveCoupon(res.coupon.code);
            bagCouponFeedback = { text: res.message, isError: false };
          } else {
            bagCouponFeedback = { text: res.message, isError: true };
          }
        }
        renderBagDrawer();
      });
    }
  }

  function initHeaderChrome() {
    document.querySelectorAll("[data-announcement]").forEach((el) => {
      el.textContent = STORE_CONFIG.announcement;
    });
    document.querySelectorAll("[data-wa-link]").forEach((el) => {
      const msg = el.getAttribute("data-wa-msg") || STORE_CONFIG.defaultWhatsAppMessage;
      el.setAttribute("href", waUrl(msg));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });
    document.querySelectorAll("[data-ig-link]").forEach((el) => {
      el.setAttribute("href", STORE_CONFIG.instagramUrl);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });
    document.querySelectorAll("[data-email-link]").forEach((el) => {
      el.setAttribute("href", `mailto:${STORE_CONFIG.email}`);
    });
    document.querySelectorAll("[data-phone-link]").forEach((el) => {
      el.setAttribute("href", `tel:${STORE_CONFIG.displayPhone.replace(/\s+/g, "")}`);
    });
    document.querySelectorAll("[data-year]").forEach((el) => {
      el.textContent = String(Math.max(2027, new Date().getFullYear()));
    });

    const page = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-link[href]").forEach((link) => {
      if (link.getAttribute("href") === page) link.classList.add("is-active");
    });

    ensureOverlays();
    updateBagCounts();

    document.querySelectorAll("[data-menu-open]").forEach((btn) => {
      btn.addEventListener("click", openMobileMenu);
    });
    document.querySelectorAll("[data-search-open]").forEach((btn) => {
      btn.addEventListener("click", openSearchOverlay);
    });
    document.querySelectorAll("[data-bag-open]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        if (page === "cart.html") return;
        e.preventDefault();
        openBagDrawer();
      });
    });

    // Transparent-to-solid header on homepage hero scroll
    const header = document.querySelector(".site-header");
    if (document.body.classList.contains("has-hero") && header) {
      function onScroll() {
        header.classList.toggle("is-scrolled", window.scrollY > 36);
      }
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllOverlays();
        closeSizeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. PRODUCT CARD & EMPTY GALLERY PLACEHOLDERS
     ------------------------------------------------------------------------ */
  function renderEmptyFrames(message) {
    return `
      <div class="placeholder-grid" aria-label="Upcoming release placeholders">
        ${["01", "02", "03", "04"]
          .map(
            (num, idx) => `
              <div class="placeholder-frame" data-reveal style="--delay:${idx * 70}ms;">
                <span class="placeholder-frame__idx">${num}</span>
                <span class="placeholder-frame__lbl">in production</span>
              </div>
            `
          )
          .join("")}
      </div>
      <div class="empty-note" data-reveal style="--delay:160ms;">
        <p>${message}</p>
        <a class="btn btn--hairline btn--sm" href="${escapeHtml(
          waUrl(STORE_CONFIG.defaultWhatsAppMessage)
        )}" target="_blank" rel="noopener noreferrer">notify on whatsapp</a>
      </div>
    `;
  }

  function renderProductCard(product) {
    const primaryColor = getPrimaryColor(product);
    const imgs = getColorImages(primaryColor);
    const img1 = imgs[0] || "";
    const img2 = imgs[1] || "";
    const avail = getAvailableSizes(product);
    const isSoldOut = product.inStock === false || avail.length === 0;
    const oos = new Set(product.outOfStockSizes || []);
    const tagText = isSoldOut ? "SOLD OUT" : product.badge || "";
    const isAlertTag = tagText === "SOLD OUT" || tagText === "LOW STOCK";
    const metaLine = [primaryColor.name, product.gsm].filter(Boolean).join(" · ");

    const swatchesHtml =
      Array.isArray(product.colors) && product.colors.length > 1
        ? `<div class="swatch-row" aria-label="${product.colors.length} colorways">
            ${product.colors
              .map(
                (c, i) =>
                  `<span class="swatch swatch--sm ${i === 0 ? "is-active" : ""}" style="background:${escapeHtml(c.hex)};" title="${escapeHtml(c.name)}"></span>`
              )
              .join("")}
          </div>`
        : "";

    const sizesStrip =
      !isSoldOut && Array.isArray(product.sizes) && product.sizes.length > 0
        ? `<div class="product-card__sizes" aria-label="Quick add size">
            ${product.sizes
              .map((sz) => {
                const szOos = oos.has(sz);
                return `<button type="button" class="card-size-btn ${szOos ? "is-oos" : ""}" data-quick-add="${product.id}" data-size="${escapeHtml(sz)}" data-color="${escapeHtml(primaryColor.name)}" ${szOos ? "disabled" : ""}>${escapeHtml(sz)}</button>`;
              })
              .join("")}
          </div>`
        : "";

    return `
      <article class="product-card">
        <div class="product-card__media">
          ${tagText ? `<span class="product-card__tag ${isAlertTag ? "product-card__tag--alert" : ""}">${escapeHtml(tagText)}</span>` : ""}
          <a href="product.html?id=${product.id}" aria-label="${escapeHtml(product.name)}" style="display:block;width:100%;height:100%;">
            ${img1 ? `<img class="product-card__img" src="${escapeHtml(img1)}" alt="${escapeHtml(product.name)}" loading="lazy" decoding="async" width="600" height="800" />` : ""}
            ${img2 ? `<img class="product-card__img product-card__img--hover" src="${escapeHtml(img2)}" alt="${escapeHtml(product.name)} alternate view" loading="lazy" decoding="async" width="600" height="800" />` : ""}
          </a>
          ${sizesStrip}
        </div>
        <div class="product-card__meta">
          <div class="product-card__row">
            <a class="product-card__title" href="product.html?id=${product.id}">${escapeHtml(product.name)}</a>
            <span class="product-card__price">
              ${product.compareAtPrice && product.compareAtPrice > product.price ? `<span class="product-card__compare">${formatINR(product.compareAtPrice)}</span>` : ""}
              ${formatINR(product.price)}
            </span>
          </div>
          ${metaLine ? `<div class="product-card__sub">${escapeHtml(metaLine)}</div>` : ""}
          ${swatchesHtml}
        </div>
      </article>
    `;
  }

  function bindProductCardEvents(root) {
    root.querySelectorAll("[data-quick-add]").forEach((btn) => {
      if (btn.dataset.bound === "1") return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToBag(btn.dataset.quickAdd, btn.dataset.size, btn.dataset.color, 1, true);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. HOMEPAGE
     ------------------------------------------------------------------------ */
  function initHome() {
    const slot = document.getElementById("home-latest-slot");
    if (!slot) return;
    if (PRODUCTS.length === 0) {
      slot.innerHTML = renderEmptyFrames(
        `New collection in production. Follow <a class="inline-link" href="${escapeHtml(
          STORE_CONFIG.instagramUrl
        )}" target="_blank" rel="noopener noreferrer">${escapeHtml(
          STORE_CONFIG.instagramHandle
        )}</a> or join updates on WhatsApp.`
      );
      return;
    }
    const items = PRODUCTS.filter((p) => p.featured).slice(0, 4);
    const list = items.length ? items : PRODUCTS.slice(0, 4);
    slot.innerHTML = `<div class="product-grid">${list.map(renderProductCard).join("")}</div>`;
    bindProductCardEvents(slot);
  }

  /* ------------------------------------------------------------------------
     6. SHOP PAGE (Filters + VIEW 2 | 4 density + Sort)
     ------------------------------------------------------------------------ */
  function initShop() {
    const slot = document.getElementById("shop-grid-slot");
    if (!slot) return;

    const allowedCats = ["all", "tees", "oversized", "hoodies", "caps"];
    const params = new URLSearchParams(window.location.search);
    const rawCat = (params.get("category") || "all").toLowerCase();
    let activeCat = allowedCats.includes(rawCat) ? rawCat : "all";
    let density = "4";
    try {
      const saved = localStorage.getItem(DENSITY_KEY);
      if (saved === "2" || saved === "4") density = saved;
    } catch {
      // ignore
    }

    const sortSel = document.getElementById("shop-sort");
    const countEl = document.getElementById("shop-count");
    const filterTabs = document.querySelectorAll("[data-filter]");
    const densityBtns = document.querySelectorAll("[data-density]");

    function render() {
      filterTabs.forEach((t) => {
        const active = t.getAttribute("data-filter") === activeCat;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-pressed", String(active));
      });
      densityBtns.forEach((b) => {
        const active = b.getAttribute("data-density") === density;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      if (PRODUCTS.length === 0) {
        if (countEl) countEl.textContent = "0 items";
        slot.innerHTML = renderEmptyFrames(
          `New collection in production. Follow <a class="inline-link" href="${escapeHtml(
            STORE_CONFIG.instagramUrl
          )}" target="_blank" rel="noopener noreferrer">${escapeHtml(
            STORE_CONFIG.instagramHandle
          )}</a> or message us on WhatsApp for release updates.`
        );
        slot.querySelectorAll("[data-reveal]").forEach((el) => {
          el.classList.add("is-visible");
          el.style.transitionDelay = "0ms";
        });
        return;
      }

      let list = PRODUCTS.slice();
      if (activeCat !== "all") {
        list = list.filter((p) => String(p.category || "").toLowerCase() === activeCat);
      }

      const sortVal = sortSel ? sortSel.value : "featured";
      if (sortVal === "price-asc") list.sort((a, b) => a.price - b.price);
      else if (sortVal === "price-desc") list.sort((a, b) => b.price - a.price);
      else list.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.id - b.id);

      if (countEl) countEl.textContent = `${list.length} ${list.length === 1 ? "item" : "items"}`;

      if (list.length === 0) {
        slot.innerHTML = `
          <div class="empty-note" style="border-top:0;padding-top:12px;">
            <p>No pieces in this category yet.</p>
            <button type="button" class="btn btn--hairline btn--sm" id="reset-filters-btn">reset filters</button>
          </div>
        `;
        document.getElementById("reset-filters-btn").addEventListener("click", () => {
          activeCat = "all";
          render();
        });
        return;
      }

      slot.innerHTML = `<div class="product-grid ${density === "2" ? "product-grid--cols-2" : ""}">${list
        .map(renderProductCard)
        .join("")}</div>`;
      bindProductCardEvents(slot);
    }

    function syncCategoryUrl(cat) {
      try {
        const url = new URL(window.location.href);
        if (cat === "all") url.searchParams.delete("category");
        else url.searchParams.set("category", cat);
        window.history.replaceState({}, "", url.pathname + url.search);
      } catch {
        // ignore history restrictions
      }
    }

    filterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activeCat = tab.getAttribute("data-filter") || "all";
        syncCategoryUrl(activeCat);
        render();
      });
    });

    densityBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        density = btn.getAttribute("data-density") === "2" ? "2" : "4";
        try {
          localStorage.setItem(DENSITY_KEY, density);
        } catch {
          // ignore
        }
        render();
      });
    });

    if (sortSel) sortSel.addEventListener("change", render);
    render();
  }

  /* ------------------------------------------------------------------------
     7. SIZE GUIDE MODAL
     ------------------------------------------------------------------------ */
  function openSizeModal(chartKey) {
    const chart = chartKey && SIZE_CHARTS[chartKey];
    let modal = document.getElementById("cl-size-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "cl-size-modal";
      modal.className = "modal-overlay";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "Size guide");
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeSizeModal();
      });
    }

    let bodyHtml = `<p style="font-size:12px;color:var(--muted);">Measurements for this piece will be added with the release. Message <a href="${escapeHtml(
      waUrl("Hi Cloutless, I need sizing help.")
    )}" target="_blank" rel="noopener noreferrer" style="color:var(--ink);text-decoration:underline;">WhatsApp</a> for sizing help.</p>`;

    if (chart) {
      const ths = (chart.headers || []).map((h) => `<th>${escapeHtml(h)}</th>`).join("");
      const trs = (chart.rows || [])
        .map((r) => `<tr>${r.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
        .join("");
      bodyHtml = `
        ${chart.note ? `<p style="font-size:12px;color:var(--muted);margin-bottom:12px;">${escapeHtml(chart.note)}</p>` : ""}
        ${ths ? `<table class="size-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>` : ""}
        ${chart.image ? `<img class="size-chart-img" src="${escapeHtml(chart.image)}" alt="${escapeHtml(chart.title)}" loading="lazy" />` : ""}
      `;
    }

    modal.innerHTML = `
      <div class="modal-box">
        <div class="modal-head">
          <h2>${escapeHtml(chart ? chart.title : "Size Guide")}</h2>
          <button type="button" class="drawer-close" id="cl-size-close">close</button>
        </div>
        ${bodyHtml}
      </div>
    `;
    modal.querySelector("#cl-size-close").addEventListener("click", closeSizeModal);
    lastFocusedEl = document.activeElement;
    modal.classList.add("is-open");
    document.body.classList.add("no-scroll");
    setPageInert(true);
    setTimeout(() => {
      const btn = modal.querySelector("#cl-size-close");
      if (btn) btn.focus();
    }, 60);
  }

  function closeSizeModal() {
    const modal = document.getElementById("cl-size-modal");
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    if (
      !(mobileDrawer && mobileDrawer.classList.contains("is-open")) &&
      !(searchOverlay && searchOverlay.classList.contains("is-open")) &&
      !(bagDrawer && bagDrawer.classList.contains("is-open"))
    ) {
      document.body.classList.remove("no-scroll");
      setPageInert(false);
      restoreFocus();
    }
  }

  /* ------------------------------------------------------------------------
     8. PRODUCT DETAIL PAGE (50/50 Split, Swatches, Swipe, Pincode Check)
     ------------------------------------------------------------------------ */
  function setMetaTag(selector, attr, value) {
    if (!value) return;
    let el = document.head.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  }

  function injectProductSchema(product, colorObj) {
    const old = document.getElementById("pdp-jsonld");
    if (old) old.remove();
    const productUrl = `${STORE_CONFIG.domain}/product.html?id=${product.id}`;
    const imgs = getColorImages(colorObj).map((src) => `${STORE_CONFIG.domain}/${src}`);
    const desc = product.description || `${product.name} from Cloutless India.`;
    setMetaTag('meta[name="robots"]', "content", "index, follow");
    setMetaTag('meta[name="description"]', "content", desc);
    setMetaTag('link[rel="canonical"]', "href", productUrl);
    setMetaTag('meta[property="og:title"]', "content", `${product.name} — Cloutless`);
    setMetaTag('meta[property="og:description"]', "content", desc);
    setMetaTag('meta[property="og:url"]', "content", productUrl);
    if (imgs[0]) setMetaTag('meta[property="og:image"]', "content", imgs[0]);
    setMetaTag('meta[name="twitter:title"]', "content", `${product.name} — Cloutless`);
    setMetaTag('meta[name="twitter:description"]', "content", desc);
    if (imgs[0]) setMetaTag('meta[name="twitter:image"]', "content", imgs[0]);
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "pdp-jsonld";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Product",
          name: product.name,
          sku: product.sku || String(product.id),
          image: imgs,
          description: desc,
          material: product.material || undefined,
          brand: { "@type": "Brand", name: STORE_CONFIG.brandName },
          offers: {
            "@type": "Offer",
            url: productUrl,
            priceCurrency: "INR",
            price: Number(product.price),
            availability: product.inStock === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
            hasMerchantReturnPolicy: {
              "@type": "MerchantReturnPolicy",
              applicableCountry: "IN",
              returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
            },
            shippingDetails: {
              "@type": "OfferShippingDetails",
              shippingRate: {
                "@type": "MonetaryAmount",
                value: product.price >= STORE_CONFIG.freeShippingThreshold ? 0 : STORE_CONFIG.shippingCharge,
                currency: "INR",
              },
              shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
            },
          },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${STORE_CONFIG.domain}/` },
            { "@type": "ListItem", position: 2, name: "Shop", item: `${STORE_CONFIG.domain}/shop.html` },
            { "@type": "ListItem", position: 3, name: product.name, item: productUrl },
          ],
        },
      ],
    });
    document.head.appendChild(script);
  }

  function initProductPage() {
    const root = document.getElementById("pdp-root");
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");
    const product = idParam ? getProductById(idParam) : PRODUCTS[0] || null;

    if (!product) {
      root.innerHTML = `
        <div class="empty-note" style="border-top:0;padding:72px 0;flex-direction:column;align-items:flex-start;">
          <span class="micro-muted">Unavailable</span>
          <h1 class="page-title">Product not found</h1>
          <p>This piece is not currently available. Browse the collection for live releases.</p>
          <a class="btn btn--outline btn--sm" href="shop.html">back to shop</a>
        </div>
      `;
      const rel = document.getElementById("pdp-related-section");
      if (rel) rel.style.display = "none";
      return;
    }

    document.title = `${product.name} — Cloutless`;
    const colorList =
      Array.isArray(product.colors) && product.colors.length > 0
        ? product.colors
        : [getPrimaryColor(product)];
    let selectedColor = colorList[0];
    const availSizes = getAvailableSizes(product);
    const oosSet = new Set(product.outOfStockSizes || []);
    let selectedSize = availSizes.includes("M") ? "M" : availSizes[0] || "";
    const isSoldOut = product.inStock === false || availSizes.length === 0;

    injectProductSchema(product, selectedColor);

    const crumb = document.getElementById("pdp-crumb-name");
    if (crumb) crumb.textContent = product.name;

    function buildSlides(colorObj) {
      const imgs = getColorImages(colorObj);
      if (imgs.length === 0) {
        return `<div class="pdp-slide"><div class="placeholder-frame" style="border:0;height:100%;"><span class="placeholder-frame__idx">01</span><span class="placeholder-frame__lbl">image pending</span></div></div>`;
      }
      return imgs
        .map(
          (src, idx) => `
            <div class="pdp-slide">
              <img src="${escapeHtml(src)}" alt="${escapeHtml(product.name)} — ${escapeHtml(colorObj.name)} view ${idx + 1}" ${idx === 0 ? 'loading="eager"' : 'loading="lazy"'} decoding="async" />
              ${idx === 0 && product.modelNote ? `<span class="model-note">${escapeHtml(product.modelNote)}</span>` : ""}
            </div>
          `
        )
        .join("");
    }

    const eyebrow = [getCategoryLabel(product.category), product.gsm].filter(Boolean).join(" · ");
    const hasChart = Boolean(product.sizeChartKey && SIZE_CHARTS[product.sizeChartKey]);

    root.innerHTML = `
      <div class="pdp-grid">
        <div class="pdp-gallery">
          <div class="pdp-track" id="pdp-track">${buildSlides(selectedColor)}</div>
          <div class="pdp-progress" aria-hidden="true">
            <div class="pdp-progress__bar" id="pdp-progress-bar" style="width:${100 / Math.max(1, getColorImages(selectedColor).length)}%;"></div>
          </div>
        </div>

        <div class="pdp-buybox">
          <div class="pdp-block">
            <div class="micro-muted">${escapeHtml(eyebrow)}</div>
            <h1 class="pdp-title">${escapeHtml(product.name)}</h1>
            <div class="pdp-price">
              <span>${formatINR(product.price)}</span>
              ${
                product.compareAtPrice && product.compareAtPrice > product.price
                  ? `<span class="compare">${formatINR(product.compareAtPrice)}</span>`
                  : ""
              }
            </div>
          </div>

          ${
            colorList.length > 0
              ? `
                <div class="pdp-block">
                  <div class="pdp-field-head">
                    <span>Color: <span class="val" id="pdp-color-name">${escapeHtml(selectedColor.name)}</span></span>
                  </div>
                  <div class="swatch-row" role="group" aria-label="Select colorway">
                    ${colorList
                      .map(
                        (c, i) =>
                          `<button type="button" class="swatch ${i === 0 ? "is-active" : ""}" style="background:${escapeHtml(c.hex)};" data-color-idx="${i}" aria-label="${escapeHtml(c.name)}" aria-pressed="${i === 0 ? "true" : "false"}"></button>`
                      )
                      .join("")}
                  </div>
                </div>
              `
              : ""
          }

          <div class="pdp-block">
            <div class="pdp-field-head">
              <span>Size: <span class="val" id="pdp-size-name">${escapeHtml(selectedSize || "Sold out")}</span></span>
              <button type="button" class="text-link text-link--lower" id="pdp-size-guide-btn">${hasChart ? "size guide" : "sizing help"}</button>
            </div>
            <div class="size-grid" role="group" aria-label="Select size">
              ${(product.sizes || [])
                .map((sz) => {
                  const szOos = isSoldOut || oosSet.has(sz);
                  const active = !szOos && sz === selectedSize;
                  return `<button type="button" class="size-box ${szOos ? "is-oos" : ""} ${active ? "is-active" : ""}" data-size="${escapeHtml(sz)}" ${szOos ? "disabled" : ""} aria-pressed="${String(active)}">${escapeHtml(sz)}</button>`;
                })
                .join("")}
            </div>

            <div style="margin-top:20px;">
              <button type="button" class="btn btn--full" id="pdp-add-btn" ${isSoldOut ? "disabled" : ""}>
                ${isSoldOut ? "sold out" : "add to bag"}
              </button>
            </div>

            <p class="pdp-note">
              Dispatches in 24–48 hrs · Free shipping ₹1,199+ · Cash on Delivery across India.<br />
              <strong>Final sale</strong> — no returns or exchanges. Check the size guide before ordering.
            </p>
            <p class="pdp-note">
              <a class="text-link" href="${escapeHtml(
                waUrl(`Hi Cloutless, I need sizing help for ${product.name} (${product.sku || ""}).`)
              )}" target="_blank" rel="noopener noreferrer">Need sizing help? Message WhatsApp</a>
            </p>
          </div>

          <div class="pdp-block">
            <div class="pdp-field-head"><span>Delivery Check</span></div>
            <form class="pincode-form" id="pincode-form">
              <label for="pincode-input" class="sr-only">6-digit Indian pincode</label>
              <input id="pincode-input" type="text" inputmode="numeric" maxlength="6" placeholder="Enter 6-digit pincode" />
              <button type="submit" class="btn btn--outline btn--sm">check</button>
            </form>
            <div class="pincode-result" id="pincode-result"></div>
          </div>

          <div>
            <div class="accordion-item is-open">
              <button type="button" class="accordion-trigger" aria-expanded="true">
                <span>Details &amp; Fabric</span>
                <span class="accordion-icon" aria-hidden="true">+</span>
              </button>
              <div class="accordion-panel">
                <p>${escapeHtml(product.description || "")}</p>
                ${
                  product.material || product.printMethod || product.fit
                    ? `<ul>
                        ${product.material ? `<li>Fabric: ${escapeHtml(product.material)}</li>` : ""}
                        ${product.fit ? `<li>Fit: ${escapeHtml(product.fit)}</li>` : ""}
                        ${product.printMethod ? `<li>Finish: ${escapeHtml(product.printMethod)}</li>` : ""}
                        ${(product.details || []).map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
                      </ul>`
                    : ""
                }
              </div>
            </div>

            <div class="accordion-item">
              <button type="button" class="accordion-trigger" aria-expanded="false">
                <span>Size &amp; Fit</span>
                <span class="accordion-icon" aria-hidden="true">+</span>
              </button>
              <div class="accordion-panel">
                <p>${escapeHtml(product.fit || "See size guide for exact flat measurements.")}${product.modelNote ? ` ${escapeHtml(product.modelNote)}.` : ""}</p>
              </div>
            </div>

            <div class="accordion-item">
              <button type="button" class="accordion-trigger" aria-expanded="false">
                <span>Care</span>
                <span class="accordion-icon" aria-hidden="true">+</span>
              </button>
              <div class="accordion-panel">
                <p>${escapeHtml(product.care || "Machine wash cold inside-out with similar colors. Line dry in shade.")}</p>
              </div>
            </div>

            <div class="accordion-item">
              <button type="button" class="accordion-trigger" aria-expanded="false">
                <span>Shipping &amp; Policy</span>
                <span class="accordion-icon" aria-hidden="true">+</span>
              </button>
              <div class="accordion-panel">
                <p>Orders dispatch within 24–48 hours. Shipping is ₹${STORE_CONFIG.shippingCharge} on orders under ${formatINR(
                  STORE_CONFIG.freeShippingThreshold
                )}, and free above that threshold. Cash on Delivery is available across India. All orders are final sale with no returns or exchanges.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Track horizontal slide progress on mobile
    const track = document.getElementById("pdp-track");
    const progBar = document.getElementById("pdp-progress-bar");
    function bindProgress() {
      const count = Math.max(1, getColorImages(selectedColor).length);
      if (progBar) {
        progBar.style.width = `${100 / count}%`;
        progBar.style.transform = "translateX(0%)";
      }
      if (track && progBar) {
        track.scrollLeft = 0;
        track.onscroll = () => {
          const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
          const ratio = track.scrollLeft / maxScroll;
          progBar.style.transform = `translateX(${ratio * (count - 1) * 100}%)`;
        };
      }
    }
    bindProgress();

    // Swatches
    root.querySelectorAll("[data-color-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = colorList[Number(btn.dataset.colorIdx)];
        if (!next) return;
        selectedColor = next;
        document.getElementById("pdp-color-name").textContent = next.name;
        root.querySelectorAll("[data-color-idx]").forEach((b) => {
          const act = b === btn;
          b.classList.toggle("is-active", act);
          b.setAttribute("aria-pressed", String(act));
        });
        track.innerHTML = buildSlides(next);
        bindProgress();
      });
    });

    // Sizes
    root.querySelectorAll("[data-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        selectedSize = btn.dataset.size;
        document.getElementById("pdp-size-name").textContent = selectedSize;
        root.querySelectorAll("[data-size]").forEach((b) => {
          const act = b === btn;
          b.classList.toggle("is-active", act);
          b.setAttribute("aria-pressed", String(act));
        });
      });
    });

    // Add to bag
    const addBtn = document.getElementById("pdp-add-btn");
    if (addBtn && !isSoldOut) {
      addBtn.addEventListener("click", () => {
        addToBag(product.id, selectedSize, selectedColor.name, 1, true);
      });
    }

    // Size guide
    document.getElementById("pdp-size-guide-btn").addEventListener("click", () => {
      openSizeModal(product.sizeChartKey);
    });

    // India Pincode check
    document.getElementById("pincode-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = (document.getElementById("pincode-input").value || "").replace(/\D/g, "");
      const out = document.getElementById("pincode-result");
      if (!/^[1-9][0-9]{5}$/.test(val)) {
        out.textContent = "Enter a valid 6-digit Indian pincode.";
        out.classList.add("is-error");
        return;
      }
      out.classList.remove("is-error");
      const metroPrefixes = ["11", "40", "56", "50", "60", "70", "41", "38"];
      const est = metroPrefixes.includes(val.slice(0, 2)) ? "3–5 working days" : "5–7 working days";
      out.textContent = `Serviceable for COD · Dispatches in 24–48 hrs · Est. delivery ${est}.`;
    });

    initAccordions(root);

    // Complete the look
    const relSec = document.getElementById("pdp-related-section");
    const relSlot = document.getElementById("pdp-related-slot");
    const others = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);
    if (relSec && relSlot) {
      if (others.length === 0) {
        relSec.style.display = "none";
      } else {
        relSlot.innerHTML = `<div class="product-grid">${others.map(renderProductCard).join("")}</div>`;
        bindProductCardEvents(relSlot);
      }
    }
  }

  /* ------------------------------------------------------------------------
     9. FULL-PAGE CHECKOUT (cart.html)
     ------------------------------------------------------------------------ */
  function initCheckoutPage() {
    const root = document.getElementById("checkout-root");
    if (!root) return;

    const upiOn = Boolean(STORE_CONFIG.upiEnabled);
    let payMethod = "COD";
    let lastOrderUrl = "";
    let couponMsg = { text: "", isError: false };
    let formDraft = { name: "", phone: "", pincode: "", address: "", city: "", state: "" };

    function captureDraft() {
      const f = document.getElementById("checkout-form");
      if (!f) return;
      ["name", "phone", "pincode", "address", "city", "state"].forEach((k) => {
        if (f[k]) formDraft[k] = f[k].value;
      });
    }

    function render() {
      captureDraft();
      const bag = getBag();
      if (bag.length === 0) couponMsg = { text: "", isError: false };
      const totals = getBagTotals(bag);

      if (bag.length === 0) {
        root.innerHTML = lastOrderUrl
          ? `
            <div class="empty-note" style="border-top:0;padding:64px 0;flex-direction:column;align-items:flex-start;">
              <span class="micro-muted">Order Prepared</span>
              <h2 class="page-title">Confirm on WhatsApp</h2>
              <p>Your formatted order summary is ready. Send the WhatsApp message to confirm your order.</p>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <a class="btn" href="${escapeHtml(lastOrderUrl)}" target="_blank" rel="noopener noreferrer">open whatsapp</a>
                <a class="btn btn--outline" href="shop.html">back to shop</a>
              </div>
            </div>
          `
          : `
            <div class="empty-note" style="border-top:0;padding:64px 0;flex-direction:column;align-items:flex-start;">
              <span class="micro-muted">Bag</span>
              <h2 class="page-title">Your bag is empty</h2>
              <p>${
                PRODUCTS.length === 0
                  ? `New collection in production. Follow <a class="inline-link" href="${escapeHtml(STORE_CONFIG.instagramUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(STORE_CONFIG.instagramHandle)}</a> or message us on WhatsApp for updates.`
                  : "Add items from the collection to proceed to checkout."
              }</p>
              <a class="btn btn--outline" href="shop.html">view collection</a>
            </div>
          `;
        return;
      }

      root.innerHTML = `
        <div class="checkout-grid">
          <form id="checkout-form" class="form-grid" novalidate>
            <h2 class="micro-label" style="margin-bottom:4px;">Shipping Details</h2>
            <div class="field">
              <label for="co-name">Full Name</label>
              <input class="input" id="co-name" name="name" type="text" autocomplete="name" value="${escapeHtml(formDraft.name)}" required />
            </div>
            <div class="form-row-2">
              <div class="field">
                <label for="co-phone">Mobile / WhatsApp</label>
                <input class="input" id="co-phone" name="phone" type="tel" autocomplete="tel" placeholder="10-digit number" value="${escapeHtml(formDraft.phone)}" required />
              </div>
              <div class="field">
                <label for="co-pincode">Pincode</label>
                <input class="input" id="co-pincode" name="pincode" type="text" inputmode="numeric" maxlength="6" value="${escapeHtml(formDraft.pincode)}" required />
              </div>
            </div>
            <div class="field">
              <label for="co-address">Address</label>
              <input class="input" id="co-address" name="address" type="text" placeholder="House / flat, street, area, landmark" value="${escapeHtml(formDraft.address)}" required />
            </div>
            <div class="form-row-2">
              <div class="field">
                <label for="co-city">City</label>
                <input class="input" id="co-city" name="city" type="text" value="${escapeHtml(formDraft.city)}" required />
              </div>
              <div class="field">
                <label for="co-state">State</label>
                <input class="input" id="co-state" name="state" type="text" value="${escapeHtml(formDraft.state)}" required />
              </div>
            </div>

            <div class="field" style="margin-top:8px;">
              <label>Payment</label>
              <div class="pay-grid ${upiOn ? "pay-grid--two" : ""}">
                <label class="pay-opt ${payMethod === "COD" ? "is-active" : ""}">
                  <input type="radio" name="payMethod" value="COD" ${payMethod === "COD" ? "checked" : ""} />
                  <span>Cash on Delivery (COD)</span>
                </label>
                ${
                  upiOn
                    ? `<label class="pay-opt ${payMethod === "UPI" ? "is-active" : ""}">
                        <input type="radio" name="payMethod" value="UPI" ${payMethod === "UPI" ? "checked" : ""} />
                        <span>UPI</span>
                      </label>`
                    : ""
                }
              </div>
            </div>

            ${
              upiOn && payMethod === "UPI"
                ? `<div class="upi-panel">
                    <span>Scan to pay <strong>${formatINR(totals.total)}</strong>${STORE_CONFIG.upiId ? ` (${escapeHtml(STORE_CONFIG.upiId)})` : ""}, then attach payment screenshot in WhatsApp.</span>
                    <img src="${escapeHtml(STORE_CONFIG.upiQrImage)}" alt="UPI QR code" width="160" height="180" />
                  </div>`
                : ""
            }

            <div class="form-error" id="co-error" role="alert"></div>
            <button type="submit" class="btn btn--full">confirm order on whatsapp · ${formatINR(totals.total)}</button>
            <p class="pdp-note" style="margin-top:0;">Final sale — no returns or exchanges. Dispatches in 24–48 hrs.</p>
          </form>

          <aside class="order-box">
            <h2 class="micro-label" style="margin-bottom:16px;">Order Summary (${totals.count})</h2>
            <div style="margin-bottom:18px;">
              ${bag
                .map((item) => {
                  const p = getProductById(item.id);
                  if (!p) return "";
                  const c = getColorByName(p, item.color);
                  const img = getColorImages(c)[0] || "";
                  return `
                    <div class="bag-item">
                      <div class="bag-item__img-wrap">
                        ${img ? `<img src="${escapeHtml(img)}" alt="${escapeHtml(p.name)}" width="76" height="101" loading="lazy" />` : ""}
                      </div>
                      <div>
                        <div class="bag-item__top">
                          <span class="bag-item__title">${escapeHtml(p.name)}</span>
                          <span class="bag-item__price">${formatINR(p.price * item.qty)}</span>
                        </div>
                        <div class="bag-item__meta">${escapeHtml(c.name)} / ${escapeHtml(item.size)} · Qty ${item.qty}</div>
                        <div class="bag-item__actions">
                          <div class="qty-box">
                            <button type="button" data-co-dec="${p.id}" data-size="${escapeHtml(item.size)}" data-color="${escapeHtml(c.name)}" aria-label="Decrease">−</button>
                            <span>${item.qty}</span>
                            <button type="button" data-co-inc="${p.id}" data-size="${escapeHtml(item.size)}" data-color="${escapeHtml(c.name)}" aria-label="Increase">+</button>
                          </div>
                          <button type="button" class="remove-link" data-co-rem="${p.id}" data-size="${escapeHtml(item.size)}" data-color="${escapeHtml(c.name)}">remove</button>
                        </div>
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>

            ${
              hasCoupons()
                ? `<div class="coupon-row">
                    <input type="text" id="co-coupon-input" placeholder="Coupon code" value="${escapeHtml(
                      totals.appliedCoupon ? totals.appliedCoupon.code : ""
                    )}" ${totals.appliedCoupon ? "readonly" : ""} />
                    <button type="button" class="btn btn--hairline btn--sm" id="co-coupon-btn">${totals.appliedCoupon ? "remove" : "apply"}</button>
                  </div>
                  ${couponMsg.text ? `<p class="coupon-msg ${couponMsg.isError ? "is-error" : ""}">${escapeHtml(couponMsg.text)}</p>` : ""}`
                : ""
            }

            <div class="summary-row"><span>Subtotal</span><span>${formatINR(totals.subtotal)}</span></div>
            ${totals.discount > 0 ? `<div class="summary-row"><span>Discount</span><span>−${formatINR(totals.discount)}</span></div>` : ""}
            <div class="summary-row"><span>Shipping</span><span>${totals.shipping === 0 ? "Free" : formatINR(totals.shipping)}</span></div>
            <div class="summary-row summary-row--total"><span>Total</span><span>${formatINR(totals.total)}</span></div>
          </aside>
        </div>
      `;

      root.querySelectorAll("[data-co-dec]").forEach((b) =>
        b.addEventListener("click", () => {
          updateBagQty(b.dataset.coDec, b.dataset.size, b.dataset.color, -1);
          render();
        })
      );
      root.querySelectorAll("[data-co-inc]").forEach((b) =>
        b.addEventListener("click", () => {
          updateBagQty(b.dataset.coInc, b.dataset.size, b.dataset.color, 1);
          render();
        })
      );
      root.querySelectorAll("[data-co-rem]").forEach((b) =>
        b.addEventListener("click", () => {
          removeBagItem(b.dataset.coRem, b.dataset.size, b.dataset.color);
          render();
        })
      );

      root.querySelectorAll('input[name="payMethod"]').forEach((r) => {
        r.addEventListener("change", () => {
          payMethod = r.value;
          render();
        });
      });

      const cBtn = document.getElementById("co-coupon-btn");
      if (cBtn) {
        cBtn.addEventListener("click", () => {
          if (totals.appliedCoupon) {
            saveCoupon("");
            couponMsg = { text: "Coupon removed.", isError: false };
          } else {
            const val = (document.getElementById("co-coupon-input").value || "").trim().toUpperCase();
            const res = calcCoupon(totals.subtotal, val);
            if (res.valid) {
              saveCoupon(res.coupon.code);
              couponMsg = { text: res.message, isError: false };
            } else {
              couponMsg = { text: res.message, isError: true };
            }
          }
          render();
        });
      }

      document.getElementById("checkout-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const f = e.target;
        const err = document.getElementById("co-error");
        const name = f.name.value.trim();
        let phone = f.phone.value.replace(/\D/g, "");
        if (phone.length === 12 && phone.startsWith("91")) phone = phone.slice(2);
        const pincode = f.pincode.value.replace(/\D/g, "");
        const address = f.address.value.trim();
        const city = f.city.value.trim();
        const state = f.state.value.trim();

        if (name.length < 2) return (err.textContent = "Enter your full name.");
        if (phone.length !== 10) return (err.textContent = "Enter a valid 10-digit mobile number.");
        if (!/^[1-9][0-9]{5}$/.test(pincode)) return (err.textContent = "Enter a valid 6-digit Indian pincode.");
        if (address.length < 5 || !city || !state) return (err.textContent = "Enter complete address, city, and state.");
        err.textContent = "";

        const ref = `CL-${Date.now().toString().slice(-5)}`;
        const lines = bag.map((i, idx) => {
          const p = getProductById(i.id);
          return `${idx + 1}. ${p.name} [${p.sku || p.id}] · ${i.color} · ${i.size} × ${i.qty} = ${formatINR(p.price * i.qty)}`;
        });
        const msg = [
          `NEW ORDER — CLOUTLESS (#${ref})`,
          "",
          ...lines,
          "",
          `Subtotal: ${formatINR(totals.subtotal)}`,
          totals.appliedCoupon ? `Coupon (${totals.appliedCoupon.code}): -${formatINR(totals.discount)}` : null,
          `Shipping: ${totals.shipping === 0 ? "Free" : formatINR(totals.shipping)}`,
          `Total: ${formatINR(totals.total)}`,
          `Payment: ${payMethod === "UPI" && upiOn ? "UPI" : "Cash on Delivery (COD)"}`,
          "",
          `Name: ${name}`,
          `Phone: ${phone}`,
          `Address: ${address}, ${city}, ${state} - ${pincode}`,
        ]
          .filter((x) => x !== null)
          .join("\n");

        lastOrderUrl = waUrl(msg);
        window.open(lastOrderUrl, "_blank", "noopener,noreferrer");
        formDraft = { name: "", phone: "", pincode: "", address: "", city: "", state: "" };
        saveBag([]);
        saveCoupon("");
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     10. ACCORDIONS, FAQs, ARCHIVE, CONTACT & FOOTER UPDATES
     ------------------------------------------------------------------------ */
  function initAccordions(root = document) {
    root.querySelectorAll(".accordion-trigger").forEach((btn) => {
      if (btn.dataset.bound === "1") return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", () => {
        const item = btn.closest(".accordion-item");
        if (!item) return;
        const open = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(open));
      });
    });
  }

  function initFaqs() {
    const slot = document.getElementById("about-faq");
    if (!slot || typeof FAQS === "undefined") return;
    slot.innerHTML = FAQS.map(
      (f, i) => `
        <div class="accordion-item ${i === 0 ? "is-open" : ""}">
          <button type="button" class="accordion-trigger" aria-expanded="${i === 0 ? "true" : "false"}">
            <span>${escapeHtml(f.q)}</span>
            <span class="accordion-icon" aria-hidden="true">+</span>
          </button>
          <div class="accordion-panel"><p>${escapeHtml(f.a)}</p></div>
        </div>
      `
    ).join("");
    initAccordions(slot);
  }

  function initArchive() {
    const slot = document.getElementById("archive-slot");
    if (!slot) return;
    if (typeof ARCHIVE_DROPS === "undefined" || ARCHIVE_DROPS.length === 0) {
      slot.innerHTML = `
        <div class="empty-note" style="border-top:0;padding-top:8px;">
          <p>Past releases will be cataloged here after each drop concludes.</p>
          <a class="text-link text-link--lower" href="shop.html">view shop</a>
        </div>
      `;
      return;
    }
    slot.innerHTML = `
      <div class="archive-list">
        ${ARCHIVE_DROPS.map(
          (d) => `
            <div class="archive-row">
              <span class="micro-muted">${escapeHtml(d.season)}</span>
              <div>
                <div class="micro-label">${escapeHtml(d.title)}</div>
                <p style="color:var(--muted);margin-top:4px;">${escapeHtml(d.note || "")}</p>
              </div>
              <span class="micro-muted">${escapeHtml(d.date || "")}</span>
            </div>
          `
        ).join("")}
      </div>
    `;
  }

  function initContact() {
    const form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const err = document.getElementById("contact-error");
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      if (!name || !message) {
        err.textContent = "Please enter your name and message.";
        return;
      }
      err.textContent = "";
      const text = `Hi Cloutless,\nName: ${name}\nEmail: ${email || "-"}\nMessage: ${message}`;
      window.open(waUrl(text), "_blank", "noopener,noreferrer");
      form.reset();
      showToast("Inquiry ready on WhatsApp");
    });
  }

  function initFooterForms() {
    document.querySelectorAll("[data-updates-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const email = input ? input.value.trim() : "";
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showToast("Enter a valid email address");
          return;
        }
        try {
          const list = JSON.parse(localStorage.getItem(UPDATES_KEY) || "[]");
          if (!list.includes(email)) {
            list.push(email);
            localStorage.setItem(UPDATES_KEY, JSON.stringify(list));
          }
        } catch {
          // ignore
        }
        form.reset();
        const waConfirm = waUrl(`Hi Cloutless, please add ${email} to drop update alerts.`);
        showToast("Tap to confirm drop alerts", waConfirm, "whatsapp");
      });
    });
  }

  function observeReveals(root = document) {
    const items = root.querySelectorAll("[data-reveal]:not(.is-visible)");
    if (items.length === 0) return;
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05, rootMargin: "0px 0px 40px 0px" }
      );
    }
    const vh = window.innerHeight || 900;
    items.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 40) {
        el.classList.add("is-visible");
      } else {
        revealObserver.observe(el);
      }
    });
  }

  function initScrollReveals() {
    observeReveals(document);
  }

  /* ------------------------------------------------------------------------
     11. BOOT
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initHeaderChrome();
    initHome();
    initShop();
    initProductPage();
    initCheckoutPage();
    initAccordions();
    initFaqs();
    initArchive();
    initContact();
    initFooterForms();
    initScrollReveals();
  });
})();
