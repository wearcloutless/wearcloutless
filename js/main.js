/* ==========================================================================
   CLOUTLESS — MAIN JAVASCRIPT (Vanilla JS, Zero Frameworks)
   --------------------------------------------------------------------------
   Handles: mobile menu, persistent shopping cart (localStorage), coupon codes,
   shop filters, dynamic product detail page, size chart modal, COD checkout
   (with UPI temporarily-down toggle), FAQ accordions, drop-alert signup, and
   contact form.
   ========================================================================== */

(function () {
  "use strict";

  const CART_KEY = "cloutless_cart_v1";
  const COUPON_KEY = "cloutless_coupon_v1";
  const DROP_LIST_KEY = "cloutless_drop_alerts_v1";

  /* ------------------------------------------------------------------------
     1. SMALL HELPERS
     ------------------------------------------------------------------------ */
  function formatINR(amount) {
    return `${STORE_CONFIG.currency}${Number(amount).toLocaleString("en-IN")}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function buildWhatsAppUrl(message) {
    const cleanNumber = String(STORE_CONFIG.whatsappNumber).replace(/\D/g, "");
    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
  }

  function getDiscountPercent(price, compareAtPrice) {
    if (!compareAtPrice || compareAtPrice <= price) return 0;
    return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
  }

  function getProductById(id) {
    const numericId = Number(id);
    return PRODUCTS.find((p) => p.id === numericId) || null;
  }

  function starsText(rating) {
    const full = Math.round(Number(rating) || 5);
    return "★".repeat(Math.min(5, Math.max(1, full))) + "☆".repeat(Math.max(0, 5 - full));
  }

  /* ------------------------------------------------------------------------
     2. TOAST NOTIFICATIONS
     ------------------------------------------------------------------------ */
  function showToast(message, linkHref, linkLabel) {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      container.setAttribute("role", "status");
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `
      <span>${escapeHtml(message)}</span>
      ${linkHref ? `<a href="${escapeHtml(linkHref)}">${escapeHtml(linkLabel || "View Bag")}</a>` : ""}
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 220ms ease, transform 220ms ease";
      setTimeout(() => toast.remove(), 240);
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     3. COUPON HELPERS (Configured in js/products.js -> COUPONS)
     ------------------------------------------------------------------------ */
  function getSavedCouponCode() {
    try {
      return (localStorage.getItem(COUPON_KEY) || "").trim().toUpperCase();
    } catch {
      return "";
    }
  }

  function saveCouponCode(code) {
    try {
      if (code) localStorage.setItem(COUPON_KEY, code.trim().toUpperCase());
      else localStorage.removeItem(COUPON_KEY);
    } catch {
      // ignore storage restrictions
    }
  }

  function hasActiveCoupons() {
    return typeof COUPONS !== "undefined" && Object.keys(COUPONS).length > 0;
  }

  function calculateCouponDiscount(subtotal, code) {
    if (!code || !hasActiveCoupons()) {
      return { valid: false, discount: 0, coupon: null, reason: "" };
    }
    const cleanCode = code.trim().toUpperCase();
    const coupon = COUPONS[cleanCode];
    if (!coupon) {
      return { valid: false, discount: 0, coupon: null, reason: "Invalid or expired coupon code." };
    }
    if (subtotal < (coupon.minOrder || 0)) {
      return {
        valid: false,
        discount: 0,
        coupon: null,
        reason: `Add ${formatINR(coupon.minOrder - subtotal)} more to use ${coupon.code}.`,
      };
    }
    let discount = 0;
    if (coupon.type === "percent") {
      discount = Math.round((subtotal * coupon.value) / 100);
    } else if (coupon.type === "flat") {
      discount = Math.min(subtotal, Number(coupon.value) || 0);
    }
    return { valid: true, discount, coupon, reason: "" };
  }

  /* ------------------------------------------------------------------------
     4. SHOPPING CART (Stored in localStorage so it survives page refresh)
     ------------------------------------------------------------------------ */
  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item) => getProductById(item.id) && item.qty > 0);
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage restrictions
    }
    updateCartBadges();
  }

  function getAvailableSizes(product) {
    if (!product || !product.inStock || STORE_CONFIG.ordersPaused) return [];
    const oos = new Set(product.outOfStockSizes || []);
    return (product.sizes || []).filter((sz) => !oos.has(sz));
  }

  function getDefaultColor(product) {
    if (product && Array.isArray(product.colors) && product.colors.length > 0) {
      return product.colors[0].name;
    }
    return (product && product.color) || "";
  }

  function getColorVariant(product, colorName) {
    if (!product || !Array.isArray(product.colors) || product.colors.length === 0) {
      return null;
    }
    return (
      product.colors.find((c) => c.name === colorName) || product.colors[0]
    );
  }

  function addToCart(productId, size, qty = 1, options = {}) {
    const product = getProductById(productId);
    if (!product) return false;

    if (STORE_CONFIG.ordersPaused || !product.inStock) {
      if (!options.silent) showToast("Orders are temporarily paused (Out of Stock).");
      return false;
    }

    const available = getAvailableSizes(product);
    if (available.length === 0) {
      if (!options.silent) showToast(`${product.name} is currently out of stock.`);
      return false;
    }

    const chosenSize = size || (available.includes("M") ? "M" : available[0]);
    if (!available.includes(chosenSize)) {
      if (!options.silent) showToast(`Size ${chosenSize} is out of stock.`);
      return false;
    }

    const chosenColor = options.color || getDefaultColor(product);
    const safeQty = Math.max(1, Math.min(10, Number(qty) || 1));
    const cart = getCart();
    const existing = cart.find(
      (item) =>
        item.id === product.id &&
        item.size === chosenSize &&
        (item.color || getDefaultColor(product)) === chosenColor
    );

    if (existing) {
      existing.qty = Math.min(10, existing.qty + safeQty);
    } else {
      cart.push({ id: product.id, size: chosenSize, color: chosenColor, qty: safeQty });
    }

    saveCart(cart);

    if (!options.silent) {
      showToast(
        `Added ${product.name} (${chosenColor}, ${chosenSize})`,
        "cart.html",
        "View Bag"
      );
    }
    return true;
  }

  function updateCartQty(productId, size, color, delta) {
    const cart = getCart();
    const index = cart.findIndex((item) => {
      const p = getProductById(item.id);
      const itemColor = item.color || getDefaultColor(p);
      return item.id === Number(productId) && item.size === size && itemColor === color;
    });
    if (index === -1) return;

    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    } else if (cart[index].qty > 10) {
      cart[index].qty = 10;
    }

    saveCart(cart);
  }

  function removeFromCart(productId, size, color) {
    const cart = getCart().filter((item) => {
      const p = getProductById(item.id);
      const itemColor = item.color || getDefaultColor(p);
      return !(item.id === Number(productId) && item.size === size && itemColor === color);
    });
    saveCart(cart);
  }

  function clearCart() {
    saveCart([]);
    saveCouponCode("");
  }

  function getCartTotals(cart = getCart()) {
    let subtotal = 0;
    let itemCount = 0;

    cart.forEach((item) => {
      const product = getProductById(item.id);
      if (!product) return;
      subtotal += product.price * item.qty;
      itemCount += item.qty;
    });

    const savedCode = getSavedCouponCode();
    const couponResult = calculateCouponDiscount(subtotal, savedCode);
    const discount = couponResult.valid ? couponResult.discount : 0;
    const afterDiscount = Math.max(0, subtotal - discount);

    const shipping =
      subtotal === 0 || afterDiscount >= STORE_CONFIG.freeShippingThreshold
        ? 0
        : STORE_CONFIG.shippingCharge;

    return {
      itemCount,
      subtotal,
      discount,
      appliedCoupon: couponResult.valid ? couponResult.coupon : null,
      shipping,
      total: afterDiscount + shipping,
      remainingForFree: Math.max(0, STORE_CONFIG.freeShippingThreshold - afterDiscount),
    };
  }

  function updateCartBadges() {
    const { itemCount } = getCartTotals();
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.setAttribute("data-count", String(itemCount));
      el.textContent = itemCount > 0 ? String(itemCount) : "";
      el.setAttribute("aria-label", `${itemCount} items in bag`);
    });
  }

  /* ------------------------------------------------------------------------
     5. GLOBAL STORE INFO, HEADER, DRAWER & WHATSAPP BUTTON
     ------------------------------------------------------------------------ */
  function hydrateStoreConfig() {
    document.querySelectorAll("[data-announcement]").forEach((el) => {
      el.textContent = STORE_CONFIG.announcement;
    });

    document.querySelectorAll("[data-wa-link]").forEach((el) => {
      const customMsg =
        el.getAttribute("data-wa-message") ||
        STORE_CONFIG.vipWhatsAppMessage ||
        `Hi ${STORE_CONFIG.brandName}! I have a question about DROP 001.`;
      el.setAttribute("href", buildWhatsAppUrl(customMsg));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });

    document.querySelectorAll("[data-phone-text]").forEach((el) => {
      el.textContent = STORE_CONFIG.displayPhone;
    });
    document.querySelectorAll("[data-phone-link]").forEach((el) => {
      el.setAttribute("href", `tel:${STORE_CONFIG.displayPhone.replace(/\s+/g, "")}`);
    });
    document.querySelectorAll("[data-email-text]").forEach((el) => {
      el.textContent = STORE_CONFIG.email;
    });
    document.querySelectorAll("[data-email-link]").forEach((el) => {
      el.setAttribute("href", `mailto:${STORE_CONFIG.email}`);
    });
    document.querySelectorAll("[data-ig-handle]").forEach((el) => {
      el.textContent = STORE_CONFIG.instagramHandle;
    });
    document.querySelectorAll("[data-ig-link]").forEach((el) => {
      el.setAttribute("href", STORE_CONFIG.instagramUrl);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    });
    document.querySelectorAll("[data-address-text]").forEach((el) => {
      el.textContent = STORE_CONFIG.studioDispatch;
    });
    document.querySelectorAll("[data-domain-text]").forEach((el) => {
      el.textContent = STORE_CONFIG.displayDomain;
    });
    document.querySelectorAll("[data-year]").forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function highlightActiveNav() {
    const path = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll(".desktop-nav a, .drawer-links a").forEach((link) => {
      const href = (link.getAttribute("href") || "").toLowerCase();
      if (href === path || (path === "" && href === "index.html")) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  function initMobileDrawer() {
    const openBtn = document.querySelector("[data-menu-open]");
    const closeBtn = document.querySelector("[data-menu-close]");
    const drawer = document.getElementById("mobile-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (!openBtn || !drawer || !backdrop) return;

    function openDrawer() {
      drawer.classList.add("is-open");
      backdrop.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      openBtn.setAttribute("aria-expanded", "true");
      document.body.classList.add("no-scroll");
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer() {
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      openBtn.setAttribute("aria-expanded", "false");
      document.body.classList.remove("no-scroll");
    }

    openBtn.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", closeDrawer);
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeDrawer));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. REUSABLE PRODUCT CARD TEMPLATE
     ------------------------------------------------------------------------ */
  function renderProductCard(product) {
    const isPaused = Boolean(STORE_CONFIG.ordersPaused);
    const availableSizes = getAvailableSizes(product);
    const isOos = isPaused || !product.inStock || availableSizes.length === 0;
    const discount = getDiscountPercent(product.price, product.compareAtPrice);
    const badgeText = isOos ? "Out of Stock" : product.badge;
    const isAccentBadge = !isOos && ["Bestseller", "Limited", "New"].includes(product.badge);

    return `
      <article class="product-card ${isOos ? "product-card--oos" : ""}">
        <a class="product-card__media" href="product.html?id=${product.id}">
          ${
            badgeText
              ? `<span class="product-badge ${isOos ? "product-badge--oos" : isAccentBadge ? "product-badge--accent" : ""}">${escapeHtml(badgeText)}</span>`
              : ""
          }
          <img
            src="${escapeHtml(product.image)}"
            alt="${escapeHtml(product.alt)}"
            loading="lazy"
            decoding="async"
            width="682"
            height="875"
          />
        </a>
        <div class="product-card__body">
          <div class="product-card__meta">${escapeHtml(product.color)} • ${escapeHtml(product.categoryLabel)}</div>
          <h3 class="product-card__title">
            <a href="product.html?id=${product.id}">${escapeHtml(product.name)}</a>
          </h3>
          <div class="price-row">
            <span class="price-current">${formatINR(product.price)}</span>
            ${
              product.compareAtPrice
                ? `<span class="price-compare">${formatINR(product.compareAtPrice)}</span>`
                : ""
            }
            ${discount > 0 ? `<span class="price-off">${discount}% OFF</span>` : ""}
          </div>
          <div style="font-size: 11.5px; color: var(--text-dim);">
            ${escapeHtml(product.sizePriceNote || "Same price for all sizes")}
          </div>
          ${
            Array.isArray(product.colors) && product.colors.length > 1
              ? `
                <div class="card-swatches" aria-label="${product.colors.length} color options">
                  ${product.colors
                    .map(
                      (c) =>
                        `<span class="card-swatch-dot" style="background: ${escapeHtml(c.hex)};" title="${escapeHtml(c.name)}"></span>`
                    )
                    .join("")}
                  <span class="card-swatch-more">${product.colors.length} colors</span>
                </div>
              `
              : ""
          }
          <div class="product-card__actions">
            ${
              isOos
                ? `<a class="btn btn--outline btn--sm btn--full" href="product.html?id=${product.id}">Out of Stock • View</a>`
                : `<button type="button" class="btn btn--outline btn--sm btn--full" data-quick-add="${product.id}">Add to Bag</button>`
            }
          </div>
        </div>
      </article>
    `;
  }

  function bindQuickAddButtons(root = document) {
    root.querySelectorAll("[data-quick-add]").forEach((btn) => {
      if (btn.dataset.bound === "true") return;
      btn.dataset.bound = "true";
      btn.addEventListener("click", () => {
        const id = Number(btn.getAttribute("data-quick-add"));
        const product = getProductById(id);
        if (!product) return;
        const available = getAvailableSizes(product);
        if (available.length === 0) {
          showToast(`${product.name} is currently out of stock.`);
          return;
        }
        const defaultSize = available.includes("M") ? "M" : available[0];
        addToCart(id, defaultSize, 1);
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. ACCORDIONS (FAQs + Product Details)
     ------------------------------------------------------------------------ */
  function initAccordions(root = document) {
    root.querySelectorAll(".accordion-trigger").forEach((trigger) => {
      if (trigger.dataset.bound === "true") return;
      trigger.dataset.bound = "true";
      trigger.addEventListener("click", () => {
        const item = trigger.closest(".accordion-item");
        if (!item) return;
        const isOpen = item.classList.toggle("is-open");
        trigger.setAttribute("aria-expanded", String(isOpen));
      });
    });
  }

  function renderFaqs(targetId, limit) {
    const container = document.getElementById(targetId);
    if (!container || typeof FAQS === "undefined") return;
    const list = typeof limit === "number" ? FAQS.slice(0, limit) : FAQS;

    container.innerHTML = list
      .map(
        (faq, idx) => `
          <div class="accordion-item ${idx === 0 ? "is-open" : ""}">
            <button
              type="button"
              class="accordion-trigger"
              aria-expanded="${idx === 0 ? "true" : "false"}"
            >
              <span>${escapeHtml(faq.q)}</span>
              <span class="accordion-icon" aria-hidden="true">+</span>
            </button>
            <div class="accordion-panel">
              <p>${escapeHtml(faq.a)}</p>
            </div>
          </div>
        `
      )
      .join("");
    initAccordions(container);
  }

  /* ------------------------------------------------------------------------
     7B. DROP 001 VAULT / COMING SOON RENDERER (shown while PRODUCTS is empty)
     ------------------------------------------------------------------------ */
  function renderDropVaultCards() {
    if (typeof DROP_CATEGORIES === "undefined") return "";
    return DROP_CATEGORIES.map(
      (cat) => `
        <article class="vault-card">
          <div class="vault-card__top">
            <span class="vault-tag"><span class="status-pulse"></span>Soon</span>
            <svg class="vault-lock" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="4" y="11" width="16" height="10" rx="1"/>
              <path d="M8 11V7a4 4 0 0 1 8 0v4"/>
            </svg>
          </div>
          <div class="vault-card__body">
            <h3>${escapeHtml(cat.label)}</h3>
            <p>${escapeHtml(cat.note)}</p>
          </div>
        </article>
      `
    ).join("");
  }

  function renderComingSoonBanner(headline = "DROP 001 LOADING") {
    const waVip = buildWhatsAppUrl(STORE_CONFIG.vipWhatsAppMessage);
    return `
      <div class="drop-banner">
        <div class="drop-banner__code"><span class="status-pulse"></span>First Limited Batch • Coming Soon</div>
        <h2 class="drop-banner__title">${escapeHtml(headline)}</h2>
        <p class="drop-banner__copy">
          Zero demo filler. Real pieces are being finalized right now — T-shirts, oversized tees, hoodies, and caps. Join the early-access list and get the link before it goes public.
        </p>
        <div class="drop-banner__actions">
          <a class="btn btn--whatsapp" href="${escapeHtml(waVip)}" target="_blank" rel="noopener noreferrer">Join VIP List on WhatsApp</a>
          <a class="btn btn--outline" href="index.html#drop-waitlist">Notify Me by Email</a>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     8. HOME PAGE INIT
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const liveGrid = document.getElementById("home-products-grid");
    if (liveGrid && PRODUCTS.length > 0) {
      liveGrid.innerHTML = PRODUCTS.map(renderProductCard).join("");
      bindQuickAddButtons(liveGrid);
    }

    const pauseSlot = document.getElementById("home-pause-banner");
    if (pauseSlot && STORE_CONFIG.ordersPaused) {
      pauseSlot.innerHTML = `
        <div class="pause-banner" role="note">
          <div>
            <strong>${escapeHtml(STORE_CONFIG.pauseTitle)}</strong>
            <p>${escapeHtml(STORE_CONFIG.pauseMessage)}</p>
          </div>
          <a class="btn btn--whatsapp btn--sm" href="${escapeHtml(buildWhatsAppUrl(STORE_CONFIG.vipWhatsAppMessage))}" target="_blank" rel="noopener noreferrer">Notify Me on WhatsApp</a>
        </div>
      `;
    }

    const vaultGrid = document.getElementById("drop-vault-grid");
    if (vaultGrid) {
      if (PRODUCTS.length > 0) {
        vaultGrid.className = "product-grid";
        vaultGrid.innerHTML = PRODUCTS.map(renderProductCard).join("");
        bindQuickAddButtons(vaultGrid);
      } else {
        vaultGrid.innerHTML = renderDropVaultCards();
      }
    }

    const featuredGrid = document.getElementById("featured-products");
    if (featuredGrid) {
      const featured = PRODUCTS.filter((p) => p.featured).slice(0, 4);
      if (featured.length > 0) {
        featuredGrid.innerHTML = featured.map(renderProductCard).join("");
        bindQuickAddButtons(featuredGrid);
      } else {
        featuredGrid.className = "";
        featuredGrid.innerHTML = renderDropVaultCards();
      }
    }

    const reviewsGrid = document.getElementById("reviews-grid");
    if (reviewsGrid && typeof REVIEWS !== "undefined" && REVIEWS.length > 0) {
      reviewsGrid.innerHTML = REVIEWS.map(
        (rev) => `
          <article class="review-card">
            <div class="stars" aria-label="${rev.rating} out of 5 stars">${starsText(rev.rating)}</div>
            <p class="review-quote">“${escapeHtml(rev.quote)}”</p>
            <div class="review-author">
              <strong>${escapeHtml(rev.name)}</strong>
              <span>${escapeHtml(rev.city)} • ${escapeHtml(rev.product)}</span>
            </div>
          </article>
        `
      ).join("");
    }
  }

  /* ------------------------------------------------------------------------
     9. SHOP PAGE (Filters when live, DROP 001 Vault when pre-launch)
     ------------------------------------------------------------------------ */
  function initShopPage() {
    const grid = document.getElementById("shop-grid");
    if (!grid) return;

    const filterBar = document.querySelector(".filter-bar");
    const filterBtns = document.querySelectorAll("[data-filter]");
    const sortSelect = document.getElementById("shop-sort");
    const countEl = document.getElementById("shop-count");

    if (PRODUCTS.length === 0) {
      if (filterBar) filterBar.style.display = "none";
      grid.className = "";
      grid.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:28px;">
          ${renderComingSoonBanner("DROP 001 SOON")}
          <div class="vault-grid">${renderDropVaultCards()}</div>
        </div>
      `;
      return;
    }

    const allowedFilters = ["all", "oversized-tees", "hoodies", "caps"];
    const params = new URLSearchParams(window.location.search);
    let activeFilter = params.get("category") || "all";
    if (!allowedFilters.includes(activeFilter)) {
      activeFilter = "all";
    }

    const shopPauseSlot = document.getElementById("shop-pause-banner");
    if (shopPauseSlot && STORE_CONFIG.ordersPaused) {
      shopPauseSlot.innerHTML = `
        <div class="pause-banner" role="note">
          <div>
            <strong>${escapeHtml(STORE_CONFIG.pauseTitle)}</strong>
            <p>${escapeHtml(STORE_CONFIG.pauseMessage)}</p>
          </div>
          <a class="btn btn--whatsapp btn--sm" href="${escapeHtml(buildWhatsAppUrl(STORE_CONFIG.vipWhatsAppMessage))}" target="_blank" rel="noopener noreferrer">Notify Me on WhatsApp</a>
        </div>
      `;
    }

    function render() {
      let list = PRODUCTS.slice();
      if (activeFilter !== "all") {
        list = list.filter((p) => p.category === activeFilter);
      }

      const sortBy = sortSelect ? sortSelect.value : "featured";
      if (sortBy === "price-asc") {
        list.sort((a, b) => a.price - b.price);
      } else if (sortBy === "price-desc") {
        list.sort((a, b) => b.price - a.price);
      } else {
        list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
      }

      grid.innerHTML = list.map(renderProductCard).join("");
      bindQuickAddButtons(grid);

      if (countEl) {
        countEl.textContent = `Showing ${list.length} ${list.length === 1 ? "piece" : "pieces"}`;
      }

      filterBtns.forEach((btn) => {
        const isActive = btn.getAttribute("data-filter") === activeFilter;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-filter") || "all";
        render();
      });
    });

    if (sortSelect) {
      sortSelect.addEventListener("change", render);
    }

    render();
  }

  /* ------------------------------------------------------------------------
     10. SIZE CHART MODAL
     ------------------------------------------------------------------------ */
  function renderSizeChartContent(sizeChartKey) {
    if (!sizeChartKey || typeof SIZE_CHARTS === "undefined" || !SIZE_CHARTS[sizeChartKey]) {
      return `<p style="color: var(--text-muted); font-size: 14px;">This piece is adjustable free size (one size fits most).</p>`;
    }
    const chart = SIZE_CHARTS[sizeChartKey];
    const headHtml = chart.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
    const bodyHtml = chart.rows
      .map((r) => `<tr>${r.map((cell, i) => `<td>${i === 0 ? `<strong>${escapeHtml(cell)}</strong>` : `${escapeHtml(cell)}"`}</td>`).join("")}</tr>`)
      .join("");
    return `
      <p style="color: var(--text-muted); font-size: 14px;">${escapeHtml(chart.note)}</p>
      <table class="size-table">
        <thead><tr>${headHtml}</tr></thead>
        <tbody>${bodyHtml}</tbody>
      </table>
      ${
        chart.image
          ? `<img class="size-chart-img" src="${escapeHtml(chart.image)}" alt="${escapeHtml(chart.imageAlt || chart.title)}" loading="lazy" decoding="async" width="1000" height="1290" />`
          : ""
      }
      <div class="policy-callout" style="margin-top: 14px;">
        <strong>Important:</strong> There is <strong>no return or exchange policy</strong>. Please check these measurements carefully before buying, or WhatsApp us at ${escapeHtml(STORE_CONFIG.displayPhone)} for sizing help.
      </div>
    `;
  }

  function openSizeChart(sizeChartKey) {
    let modal = document.getElementById("size-chart-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "size-chart-modal";
      modal.className = "modal-overlay";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-labelledby", "size-modal-title");
      document.body.appendChild(modal);

      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeSizeChart();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("is-open")) {
          closeSizeChart();
        }
      });
    }

    const chart = (typeof SIZE_CHARTS !== "undefined" && SIZE_CHARTS[sizeChartKey]) || null;
    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-head">
          <h2 id="size-modal-title">${escapeHtml(chart ? chart.title : "Size Chart")}</h2>
          <button type="button" class="icon-btn" data-close-modal aria-label="Close size chart">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        ${renderSizeChartContent(sizeChartKey)}
      </div>
    `;

    modal.querySelector("[data-close-modal]").addEventListener("click", closeSizeChart);
    modal.classList.add("is-open");
    document.body.classList.add("no-scroll");
    modal.querySelector("[data-close-modal]").focus();
  }

  function closeSizeChart() {
    const modal = document.getElementById("size-chart-modal");
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
  }

  /* ------------------------------------------------------------------------
     11. PRODUCT DETAIL PAGE (product.html?id=1)
     ------------------------------------------------------------------------ */
  function initProductPage() {
    const root = document.getElementById("product-detail-root");
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const product = getProductById(params.get("id")) || PRODUCTS[0];

    if (!product) {
      root.innerHTML = renderComingSoonBanner("DROP 001 LOCKED");
      const relatedSection = document.getElementById("related-products-section");
      if (relatedSection) relatedSection.style.display = "none";
      return;
    }

    document.title = `${product.name} — Cloutless India`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", product.shortDescription);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", `${STORE_CONFIG.domain}/product.html?id=${product.id}`);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", `${product.name} — Cloutless`);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", product.shortDescription);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute("content", `${STORE_CONFIG.domain}/product.html?id=${product.id}`);
    const ogImg = document.querySelector('meta[property="og:image"]');
    if (ogImg) ogImg.setAttribute("content", `${STORE_CONFIG.domain}/${product.image}`);

    // Dynamically inject rich schema.org/Product + BreadcrumbList JSON-LD for Google & AI Search
    const existingSchema = document.getElementById("product-schema");
    if (existingSchema) existingSchema.remove();
    const schemaScript = document.createElement("script");
    schemaScript.type = "application/ld+json";
    schemaScript.id = "product-schema";
    const galleryImages = Array.isArray(product.gallery) && product.gallery.length
      ? product.gallery.map((g) => `${STORE_CONFIG.domain}/${g.src}`)
      : [`${STORE_CONFIG.domain}/${product.image}`];
    const productSchema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Product",
          name: product.name,
          sku: product.sku || `CL-${product.id}`,
          mpn: product.sku || `CL-${product.id}`,
          image: galleryImages,
          description: product.description || product.shortDescription,
          material: product.material || undefined,
          brand: { "@type": "Brand", name: STORE_CONFIG.brandName },
          category: product.categoryLabel,
          color: Array.isArray(product.colors) && product.colors.length
            ? product.colors.map((c) => c.name).join(", ")
            : product.color,
          offers: {
            "@type": "Offer",
            url: `${STORE_CONFIG.domain}/product.html?id=${product.id}`,
            priceCurrency: "INR",
            price: Number(product.price),
            priceValidUntil: "2027-12-31",
            availability: product.inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: STORE_CONFIG.brandName },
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
              shippingDestination: {
                "@type": "DefinedRegion",
                addressCountry: "IN",
              },
            },
          },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${STORE_CONFIG.domain}/` },
            { "@type": "ListItem", position: 2, name: "DROP-001", item: `${STORE_CONFIG.domain}/shop.html` },
            { "@type": "ListItem", position: 3, name: product.name, item: `${STORE_CONFIG.domain}/product.html?id=${product.id}` },
          ],
        },
      ],
    };
    schemaScript.textContent = JSON.stringify(productSchema);
    document.head.appendChild(schemaScript);

    const crumbName = document.getElementById("crumb-product-name");
    if (crumbName) crumbName.textContent = product.name;

    const isPaused = Boolean(STORE_CONFIG.ordersPaused);
    const productOos = isPaused || !product.inStock;
    const oosSizes = new Set(productOos ? product.sizes : product.outOfStockSizes || []);
    const availableSizes = product.sizes.filter((s) => !oosSizes.has(s));
    let selectedSize = availableSizes.includes("M")
      ? "M"
      : availableSizes[0] || "";
    const colorList = Array.isArray(product.colors) && product.colors.length
      ? product.colors
      : [{ name: product.color, hex: "#262629", image: product.image, gallery: product.gallery }];
    let selectedColorObj = colorList[0];
    let quantity = 1;
    const discount = getDiscountPercent(product.price, product.compareAtPrice);
    function getActiveGallery(colorObj) {
      if (colorObj && Array.isArray(colorObj.gallery) && colorObj.gallery.length) {
        return colorObj.gallery;
      }
      return Array.isArray(product.gallery) && product.gallery.length
        ? product.gallery
        : [{ src: (colorObj && colorObj.image) || product.image, label: "View", alt: product.alt }];
    }
    const gallery = getActiveGallery(selectedColorObj);
    const waInquiry = buildWhatsAppUrl(
      `Hi Cloutless! I have a question about ${product.name} (${product.sku || "DROP-001"}, ${formatINR(product.price)}).`
    );

    root.innerHTML = `
      ${
        isPaused
          ? `
            <div class="pause-banner" role="note">
              <div>
                <strong>${escapeHtml(STORE_CONFIG.pauseTitle)}</strong>
                <p>${escapeHtml(STORE_CONFIG.pauseMessage)}</p>
              </div>
              <a class="btn btn--whatsapp btn--sm" href="${escapeHtml(waInquiry)}" target="_blank" rel="noopener noreferrer">Notify on WhatsApp</a>
            </div>
          `
          : ""
      }

      <div class="product-detail-layout">
        <div class="pdp-gallery">
          <div class="pdp-media">
            ${
              productOos
                ? `<span class="product-badge product-badge--oos">Out of Stock</span>`
                : product.badge
                ? `<span class="product-badge product-badge--accent">${escapeHtml(product.badge)}</span>`
                : ""
            }
            <img
              id="pdp-main-img"
              src="${escapeHtml(gallery[0].src)}"
              alt="${escapeHtml(gallery[0].alt)}"
              width="682"
              height="875"
              decoding="async"
            />
          </div>
          ${
            gallery.length > 1
              ? `
                <div class="pdp-thumbs" role="group" aria-label="Product views">
                  ${gallery
                    .map(
                      (img, idx) => `
                        <button
                          type="button"
                          class="pdp-thumb ${idx === 0 ? "is-active" : ""}"
                          data-gallery-src="${escapeHtml(img.src)}"
                          data-gallery-alt="${escapeHtml(img.alt)}"
                          aria-label="Show ${escapeHtml(img.label)} view"
                        >
                          <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy" width="160" height="205" />
                          <span>${escapeHtml(img.label)}</span>
                        </button>
                      `
                    )
                    .join("")}
                </div>
              `
              : ""
          }
        </div>

        <div class="pdp-info">
          <div>
            <div class="section-kicker">
              <span class="live-dot"></span>
              <span>${escapeHtml(product.categoryLabel)}</span>
              ${product.sku ? `<span style="color: var(--text-dim);">• SKU: ${escapeHtml(product.sku)}</span>` : ""}
            </div>
            <h1 class="pdp-title">${escapeHtml(product.name)}</h1>
            <div style="margin-top: 10px; display:flex; flex-wrap:wrap; gap:8px;">
              ${(product.tags || ["DROP_001"]).map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join("")}
              ${productOos ? `<span class="tag-chip" style="color: var(--text-muted); border-color: var(--border-strong); background: var(--surface);">Out of Stock</span>` : ""}
            </div>
          </div>

          <div class="pdp-price">
            <span class="price-current">${formatINR(product.price)}</span>
            ${
              product.compareAtPrice
                ? `<span class="price-compare">${formatINR(product.compareAtPrice)}</span>`
                : ""
            }
            ${discount > 0 ? `<span class="price-off">${discount}% OFF</span>` : ""}
            <span class="pdp-tax-note">${escapeHtml(product.sizePriceNote || "Same price for all sizes")} • Inclusive of taxes</span>
          </div>

          <p style="color: var(--text-muted);">${escapeHtml(product.shortDescription)}</p>

          <div class="spec-chips">
            <span class="spec-chip" id="pdp-color-chip">${escapeHtml(selectedColorObj.name)}</span>
            <span class="spec-chip">${escapeHtml(product.fit)}</span>
            ${product.printMethod ? `<span class="spec-chip">${escapeHtml(product.printMethod)}</span>` : ""}
          </div>

          ${
            colorList.length > 1
              ? `
                <div>
                  <div class="size-header">
                    <label>Select Color: <span id="selected-color-label" style="color: var(--text);">${escapeHtml(selectedColorObj.name)}</span></label>
                  </div>
                  <div class="color-swatch-row" role="group" aria-label="Product colors">
                    ${colorList
                      .map(
                        (c, idx) => `
                          <button
                            type="button"
                            class="color-swatch ${idx === 0 ? "is-active" : ""}"
                            data-color-idx="${idx}"
                            aria-pressed="${idx === 0 ? "true" : "false"}"
                          >
                            <span class="color-swatch__dot" style="background: ${escapeHtml(c.hex)};" aria-hidden="true"></span>
                            <span>${escapeHtml(c.name)}</span>
                          </button>
                        `
                      )
                      .join("")}
                  </div>
                </div>
              `
              : ""
          }

          <div>
            <div class="size-header">
              <label>
                ${
                  productOos
                    ? `Sizes <span style="color: var(--accent);">(Currently Out of Stock)</span>`
                    : `Select Size: <span id="selected-size-label" style="color: var(--text);">${escapeHtml(selectedSize)}</span>`
                }
              </label>
              ${
                product.sizeChartKey
                  ? `<button type="button" class="size-guide-btn" id="open-size-chart-btn">View Size Chart</button>`
                  : ""
              }
            </div>
            <div class="size-grid" role="group" aria-label="Product sizes">
              ${product.sizes
                .map((sz) => {
                  const isSzOos = oosSizes.has(sz);
                  const isSelected = !isSzOos && sz === selectedSize;
                  return `
                    <button
                      type="button"
                      class="size-btn ${isSzOos ? "is-oos" : isSelected ? "is-active" : ""}"
                      data-size="${escapeHtml(sz)}"
                      aria-disabled="${isSzOos ? "true" : "false"}"
                      aria-pressed="${isSelected ? "true" : "false"}"
                      ${isSzOos ? 'disabled title="Out of Stock"' : ""}
                    >
                      ${escapeHtml(sz)}
                    </button>
                  `;
                })
                .join("")}
            </div>
            <p style="font-size: 12px; color: var(--text-muted); margin-top: 8px;">
              ${escapeHtml(product.sizePriceNote || "Same price for all sizes")}${productOos ? " • Crossed-out sizes are currently out of stock." : ""}
            </p>
          </div>

          <div class="policy-callout">
            <strong>Return &amp; Exchange NOT Available (Final Sale):</strong> Please check the size chart carefully${product.sizeChartKey ? "" : " or message us on WhatsApp (9313025584) for exact measurements"} before ordering.
          </div>

          ${
            productOos
              ? `
                <div class="pdp-actions">
                  <button type="button" class="btn btn--disabled btn--full" disabled>
                    Out of Stock — Orders Paused
                  </button>
                  <a class="btn btn--whatsapp btn--full" href="${escapeHtml(waInquiry)}" target="_blank" rel="noopener noreferrer">
                    Notify Me on WhatsApp
                  </a>
                </div>
              `
              : `
                <div class="qty-row">
                  <span style="font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted);">Quantity</span>
                  <div class="qty-control">
                    <button type="button" id="pdp-qty-minus" aria-label="Decrease quantity">−</button>
                    <span id="pdp-qty-val">1</span>
                    <button type="button" id="pdp-qty-plus" aria-label="Increase quantity">+</button>
                  </div>
                </div>
                <div class="pdp-actions">
                  <button type="button" class="btn btn--primary btn--full" id="pdp-add-btn">
                    Add to Bag — ${formatINR(product.price)}
                  </button>
                  <button type="button" class="btn btn--light btn--full" id="pdp-buy-now-btn">
                    Buy Now
                  </button>
                </div>
              `
          }

          <div class="pdp-trust">
            <div><strong>${escapeHtml(product.printMethod || "DTG")}</strong><span>Quality finish</span></div>
            <div><strong>COD Ready</strong><span>UPI soon</span></div>
            <div><strong>Final Sale</strong><span>No returns</span></div>
          </div>

          <div class="accordion">
            <div class="accordion-item is-open">
              <button type="button" class="accordion-trigger" aria-expanded="true">
                <span>Product &amp; Fabric Details</span>
                <span class="accordion-icon" aria-hidden="true">+</span>
              </button>
              <div class="accordion-panel">
                <p style="margin-bottom: 10px;">${escapeHtml(product.description)}</p>
                <p style="margin-bottom: 12px; color: var(--text);"><strong>Fabric:</strong> ${escapeHtml(product.material)}</p>
                <ul class="bullet-list">
                  ${product.details.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
                </ul>
              </div>
            </div>

            ${
              product.sizeChartKey
                ? `
                  <div class="accordion-item">
                    <button type="button" class="accordion-trigger" aria-expanded="false">
                      <span>Size Chart (Inches)</span>
                      <span class="accordion-icon" aria-hidden="true">+</span>
                    </button>
                    <div class="accordion-panel">
                      ${renderSizeChartContent(product.sizeChartKey)}
                    </div>
                  </div>
                `
                : ""
            }

            <div class="accordion-item">
              <button type="button" class="accordion-trigger" aria-expanded="false">
                <span>Wash &amp; Care</span>
                <span class="accordion-icon" aria-hidden="true">+</span>
              </button>
              <div class="accordion-panel">
                <p>${escapeHtml(product.care)}</p>
              </div>
            </div>

            <div class="accordion-item">
              <button type="button" class="accordion-trigger" aria-expanded="false">
                <span>Return &amp; Exchange Policy</span>
                <span class="accordion-icon" aria-hidden="true">+</span>
              </button>
              <div class="accordion-panel">
                <p><strong>Return and exchange are NOT available.</strong> All orders are final sale. Please double-check the size chart (or WhatsApp us on ${escapeHtml(STORE_CONFIG.displayPhone)}) before placing your order.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Gallery thumbnail switcher (Front / Back) + dynamic color switcher
    const mainImg = document.getElementById("pdp-main-img");
    function bindGalleryThumbs() {
      root.querySelectorAll("[data-gallery-src]").forEach((thumb) => {
        thumb.addEventListener("click", () => {
          if (mainImg) {
            mainImg.src = thumb.getAttribute("data-gallery-src");
            mainImg.alt = thumb.getAttribute("data-gallery-alt") || product.alt;
          }
          root.querySelectorAll("[data-gallery-src]").forEach((t) => t.classList.toggle("is-active", t === thumb));
        });
      });
    }
    bindGalleryThumbs();

    const colorLabel = document.getElementById("selected-color-label");
    const colorChip = document.getElementById("pdp-color-chip");
    const galleryWrap = root.querySelector(".pdp-gallery");
    root.querySelectorAll("[data-color-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-color-idx"));
        const nextColor = colorList[idx];
        if (!nextColor) return;
        selectedColorObj = nextColor;
        if (colorLabel) colorLabel.textContent = nextColor.name;
        if (colorChip) colorChip.textContent = nextColor.name;
        root.querySelectorAll("[data-color-idx]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });

        const nextGallery = getActiveGallery(nextColor);
        if (mainImg && nextGallery[0]) {
          mainImg.src = nextGallery[0].src;
          mainImg.alt = nextGallery[0].alt || product.alt;
        }
        const existingThumbs = galleryWrap ? galleryWrap.querySelector(".pdp-thumbs") : null;
        if (galleryWrap) {
          const thumbsMarkup =
            nextGallery.length > 1
              ? `
                <div class="pdp-thumbs" role="group" aria-label="Product views">
                  ${nextGallery
                    .map(
                      (img, gIdx) => `
                        <button
                          type="button"
                          class="pdp-thumb ${gIdx === 0 ? "is-active" : ""}"
                          data-gallery-src="${escapeHtml(img.src)}"
                          data-gallery-alt="${escapeHtml(img.alt)}"
                          aria-label="Show ${escapeHtml(img.label)} view"
                        >
                          <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" loading="lazy" width="160" height="205" />
                          <span>${escapeHtml(img.label)}</span>
                        </button>
                      `
                    )
                    .join("")}
                </div>
              `
              : "";
          if (existingThumbs) {
            existingThumbs.outerHTML = thumbsMarkup;
          } else if (thumbsMarkup) {
            galleryWrap.insertAdjacentHTML("beforeend", thumbsMarkup);
          }
          bindGalleryThumbs();
        }
      });
    });

    // Bind interactive controls only when in stock
    if (!productOos) {
      const sizeLabel = document.getElementById("selected-size-label");
      root.querySelectorAll("[data-size]").forEach((btn) => {
        if (btn.disabled) return;
        btn.addEventListener("click", () => {
          selectedSize = btn.getAttribute("data-size");
          if (sizeLabel) sizeLabel.textContent = selectedSize;
          root.querySelectorAll("[data-size]").forEach((b) => {
            if (b.disabled) return;
            const active = b === btn;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", String(active));
          });
        });
      });

      const qtyVal = document.getElementById("pdp-qty-val");
      const addBtn = document.getElementById("pdp-add-btn");
      function updateQtyDisplay() {
        qtyVal.textContent = String(quantity);
        addBtn.textContent = `Add to Bag — ${formatINR(product.price * quantity)}`;
      }
      document.getElementById("pdp-qty-minus").addEventListener("click", () => {
        quantity = Math.max(1, quantity - 1);
        updateQtyDisplay();
      });
      document.getElementById("pdp-qty-plus").addEventListener("click", () => {
        quantity = Math.min(10, quantity + 1);
        updateQtyDisplay();
      });

      addBtn.addEventListener("click", () =>
        addToCart(product.id, selectedSize, quantity, { color: selectedColorObj.name })
      );
      document.getElementById("pdp-buy-now-btn").addEventListener("click", () => {
        addToCart(product.id, selectedSize, quantity, {
          silent: true,
          color: selectedColorObj.name,
        });
        window.location.href = "cart.html";
      });
    }

    // Size chart modal trigger
    const sizeChartBtn = document.getElementById("open-size-chart-btn");
    if (sizeChartBtn && product.sizeChartKey) {
      sizeChartBtn.addEventListener("click", () => openSizeChart(product.sizeChartKey));
    }

    initAccordions(root);

    // Related products
    const relatedGrid = document.getElementById("related-products");
    if (relatedGrid) {
      const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);
      relatedGrid.innerHTML = related.map(renderProductCard).join("");
      bindQuickAddButtons(relatedGrid);
    }
  }

  /* ------------------------------------------------------------------------
     12. CART & CHECKOUT PAGE (Coupon Codes + COD Active + UPI Down Notice)
     ------------------------------------------------------------------------ */
  function initCartPage() {
    const root = document.getElementById("cart-root");
    if (!root) return;

    const upiIsLive = Boolean(STORE_CONFIG.upiEnabled);
    let selectedPayment = upiIsLive ? "UPI" : "COD";
    let lastWhatsAppOrderUrl = "";
    let couponFeedback = { text: "", isError: false };

    function render() {
      const cart = getCart();
      const totals = getCartTotals(cart);

      if (STORE_CONFIG.ordersPaused || cart.length === 0) {
        root.innerHTML = `
          <div class="empty-state">
            ${
              STORE_CONFIG.ordersPaused
                ? `
                  <div class="drop-banner__code"><span class="status-pulse"></span>Orders Paused</div>
                  <h2>OUT OF STOCK FOR NOW</h2>
                  <p>DROP 001 is live to browse, but orders are temporarily paused for a few days. Tap WhatsApp below and we will notify you first as soon as stock reopens.</p>
                  <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-top:6px;">
                    <a class="btn btn--whatsapp" href="${escapeHtml(buildWhatsAppUrl(STORE_CONFIG.vipWhatsAppMessage))}" target="_blank" rel="noopener noreferrer">Notify Me on WhatsApp</a>
                    <a class="btn btn--outline" href="shop.html">Browse Drop 001</a>
                  </div>
                `
                : lastWhatsAppOrderUrl
                ? `
                  <h2>Order Ready on WhatsApp</h2>
                  <p>We opened WhatsApp with your pre-filled order details. Tap send there to confirm your order directly with our startup team.</p>
                  <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-top:6px;">
                    <a class="btn btn--whatsapp" href="${escapeHtml(lastWhatsAppOrderUrl)}" target="_blank" rel="noopener noreferrer">Open WhatsApp Again</a>
                    <a class="btn btn--outline" href="shop.html">Continue Shopping</a>
                  </div>
                `
                : PRODUCTS.length === 0
                ? `
                  <div class="drop-banner__code"><span class="status-pulse"></span>DROP-001</div>
                  <h2>Check Back Shortly</h2>
                  <p>Browse our live DROP-001 lineup or message us on WhatsApp for order and sizing help.</p>
                  <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-top:6px;">
                    <a class="btn btn--whatsapp" href="${escapeHtml(buildWhatsAppUrl(STORE_CONFIG.vipWhatsAppMessage))}" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
                    <a class="btn btn--outline" href="index.html">Back Home</a>
                  </div>
                `
                : `
                  <h2>Your Bag Is Empty</h2>
                  <p>Check out our current launch drop — T-shirts, oversized tees, hoodies, and caps.</p>
                  <a class="btn btn--primary" href="shop.html">Shop Drop 001</a>
                `
            }
          </div>
        `;
        return;
      }

      const progressPct = Math.min(
        100,
        Math.round(((totals.subtotal - totals.discount) / STORE_CONFIG.freeShippingThreshold) * 100)
      );

      root.innerHTML = `
        <div class="shipping-bar">
          <p class="shipping-bar__text">
            ${
              totals.remainingForFree === 0
                ? `<strong style="color: var(--success);">Unlocked:</strong> Free shipping across India!`
                : `Add <strong>${formatINR(totals.remainingForFree)}</strong> more to unlock <strong>Free Shipping</strong>.`
            }
          </p>
          <div class="shipping-bar__track">
            <div class="shipping-bar__fill" style="width: ${Math.max(0, progressPct)}%;"></div>
          </div>
        </div>

        <div class="cart-layout">
          <div>
            <h2 class="panel-title" style="margin-bottom: 16px;">Your Bag (${totals.itemCount})</h2>
            <div id="cart-items-list">
              ${cart
                .map((item) => {
                  const p = getProductById(item.id);
                  if (!p) return "";
                  const itemColor = item.color || getDefaultColor(p);
                  const variant = getColorVariant(p, itemColor);
                  const thumbSrc = (variant && variant.image) || p.image;
                  const lineTotal = p.price * item.qty;
                  return `
                    <article class="cart-item">
                      <a href="product.html?id=${p.id}">
                        <img class="cart-item__img" src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(p.alt)}" width="120" height="160" />
                      </a>
                      <div class="cart-item__info">
                        <div class="cart-item__top">
                          <a class="cart-item__title" href="product.html?id=${p.id}">${escapeHtml(p.name)}</a>
                          <strong>${formatINR(lineTotal)}</strong>
                        </div>
                        <p class="cart-item__sub">Size: ${escapeHtml(item.size)} • ${escapeHtml(itemColor)}</p>
                        <p class="cart-item__sub">${formatINR(p.price)} each</p>
                        <div class="cart-item__bottom">
                          <div class="qty-control">
                            <button type="button" data-cart-dec="${p.id}" data-size="${escapeHtml(item.size)}" data-color="${escapeHtml(itemColor)}" aria-label="Decrease quantity">−</button>
                            <span>${item.qty}</span>
                            <button type="button" data-cart-inc="${p.id}" data-size="${escapeHtml(item.size)}" data-color="${escapeHtml(itemColor)}" aria-label="Increase quantity">+</button>
                          </div>
                          <button type="button" class="remove-btn" data-cart-remove="${p.id}" data-size="${escapeHtml(item.size)}" data-color="${escapeHtml(itemColor)}">Remove</button>
                        </div>
                      </div>
                    </article>
                  `;
                })
                .join("")}
            </div>

            <div class="policy-callout" style="margin-top: 14px;">
              <strong>Please check your size before buying.</strong> We do not have a return or exchange policy — all orders are final sale. Need help? Text us on WhatsApp at ${escapeHtml(STORE_CONFIG.displayPhone)}.
            </div>

            <div style="margin-top: 14px;">
              <a class="text-link" href="shop.html">Continue Shopping</a>
            </div>
          </div>

          <section class="checkout-panel" aria-labelledby="checkout-heading">
            <h2 class="panel-title" id="checkout-heading">Order &amp; Checkout</h2>

            <!-- Coupon Code Facility (auto-hidden when no coupons are active) -->
            ${
              hasActiveCoupons()
                ? `
                  <div class="coupon-box">
                    <label for="coupon-input" style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-muted);">Have a Coupon Code?</label>
                    ${
                      totals.appliedCoupon
                        ? `
                          <div class="coupon-applied">
                            <span><strong>${escapeHtml(totals.appliedCoupon.code)}</strong> applied — saved ${formatINR(totals.discount)}</span>
                            <button type="button" class="remove-btn" id="remove-coupon-btn" style="color: var(--text); min-height: 32px;">Remove</button>
                          </div>
                        `
                        : `
                          <div class="coupon-row">
                            <input class="text-input" id="coupon-input" type="text" maxlength="24" placeholder="Enter coupon code" autocomplete="off" />
                            <button type="button" class="btn btn--outline btn--sm" id="apply-coupon-btn">Apply</button>
                          </div>
                        `
                    }
                    ${
                      couponFeedback.text
                        ? `<p style="font-size: 12.5px; font-weight: 600; color: ${couponFeedback.isError ? "var(--accent)" : "var(--success)"};">${escapeHtml(couponFeedback.text)}</p>`
                        : ""
                    }
                  </div>
                `
                : ""
            }

            <div class="summary-rows">
              <div class="summary-row">
                <span>Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? "item" : "items"})</span>
                <span>${formatINR(totals.subtotal)}</span>
              </div>
              ${
                totals.discount > 0
                  ? `
                    <div class="summary-row discount">
                      <span>Coupon (${escapeHtml(totals.appliedCoupon.code)})</span>
                      <span>−${formatINR(totals.discount)}</span>
                    </div>
                  `
                  : ""
              }
              <div class="summary-row">
                <span>Shipping</span>
                <span>${totals.shipping === 0 ? "FREE" : formatINR(totals.shipping)}</span>
              </div>
              <div class="summary-row total">
                <span>Total</span>
                <span>${formatINR(totals.total)}</span>
              </div>
            </div>

            <form id="checkout-form" class="form-grid" novalidate>
              <div class="field">
                <label for="co-name">Full Name *</label>
                <input class="text-input" id="co-name" name="name" type="text" required placeholder="e.g. Rohan Sharma" autocomplete="name" />
              </div>

              <div class="form-row-2">
                <div class="field">
                  <label for="co-phone">Mobile / WhatsApp *</label>
                  <input class="text-input" id="co-phone" name="phone" type="tel" required placeholder="10-digit number" autocomplete="tel" />
                </div>
                <div class="field">
                  <label for="co-pincode">Pincode *</label>
                  <input class="text-input" id="co-pincode" name="pincode" type="text" inputmode="numeric" maxlength="6" required placeholder="e.g. 380009" />
                </div>
              </div>

              <div class="field">
                <label for="co-address">Full Delivery Address *</label>
                <textarea class="textarea-input" style="min-height: 84px;" id="co-address" name="address" required placeholder="Flat/House no., Street, Area, Landmark, City, State"></textarea>
              </div>

              <div class="field">
                <label>Payment Method</label>
                <div class="pay-methods">
                  <div class="pay-option">
                    <input type="radio" id="pay-cod" name="paymentMethod" value="COD" ${selectedPayment === "COD" ? "checked" : ""} />
                    <label for="pay-cod">
                      <strong>Cash on Delivery</strong>
                      <span>Available now</span>
                    </label>
                  </div>
                  <div class="pay-option">
                    <input type="radio" id="pay-upi" name="paymentMethod" value="UPI" ${selectedPayment === "UPI" ? "checked" : ""} ${upiIsLive ? "" : "disabled"} />
                    <label for="pay-upi" class="${upiIsLive ? "" : "is-disabled"}">
                      <strong>UPI Payment</strong>
                      <span>${upiIsLive ? "GPay / PhonePe / Paytm" : "Down right now"}</span>
                    </label>
                  </div>
                </div>
              </div>

              ${
                upiIsLive
                  ? `
                    <div class="upi-box ${selectedPayment === "UPI" ? "" : "is-hidden"}" id="upi-box">
                      <p style="font-size: 13px; color: var(--text-muted);">
                        Scan &amp; pay <strong style="color: var(--text);">${formatINR(totals.total)}</strong> using any UPI app, then attach your screenshot in WhatsApp.
                      </p>
                      <img class="upi-qr" src="${escapeHtml(STORE_CONFIG.upiQrImage)}" alt="UPI QR code for ${escapeHtml(STORE_CONFIG.brandName)}" width="190" height="214" />
                      <div class="upi-id-row">
                        <code id="upi-id-text">${escapeHtml(STORE_CONFIG.upiId)}</code>
                        <button type="button" class="btn btn--outline btn--sm" id="copy-upi-btn">Copy</button>
                      </div>
                    </div>
                  `
                  : `
                    <div class="upi-down-banner" role="note">
                      <strong>${escapeHtml(STORE_CONFIG.upiStatusTitle)}</strong>
                      ${escapeHtml(STORE_CONFIG.upiStatusMessage)}
                    </div>
                  `
              }

              <div id="checkout-error" role="alert" style="display:none; color: var(--accent); font-size: 13.5px; font-weight: 600;"></div>

              <button type="submit" class="btn btn--whatsapp btn--full">
                Place Order on WhatsApp — ${formatINR(totals.total)}
              </button>

              <p class="form-hint" style="margin-top: 0; text-align: center;">
                No returns or exchanges — please confirm your size before placing the order.
              </p>
            </form>
          </section>
        </div>
      `;

      // Quantity & Remove handlers
      root.querySelectorAll("[data-cart-dec]").forEach((btn) => {
        btn.addEventListener("click", () => {
          updateCartQty(btn.dataset.cartDec, btn.dataset.size, btn.dataset.color, -1);
          couponFeedback = { text: "", isError: false };
          render();
        });
      });
      root.querySelectorAll("[data-cart-inc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          updateCartQty(btn.dataset.cartInc, btn.dataset.size, btn.dataset.color, 1);
          couponFeedback = { text: "", isError: false };
          render();
        });
      });
      root.querySelectorAll("[data-cart-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
          removeFromCart(btn.dataset.cartRemove, btn.dataset.size, btn.dataset.color);
          couponFeedback = { text: "", isError: false };
          showToast("Removed item from bag");
          render();
        });
      });

      // Coupon Apply / Remove handlers
      const applyBtn = document.getElementById("apply-coupon-btn");
      const couponInput = document.getElementById("coupon-input");
      if (applyBtn && couponInput) {
        function handleApply() {
          const code = couponInput.value.trim().toUpperCase();
          if (!code) {
            couponFeedback = { text: "Please enter a coupon code first.", isError: true };
            render();
            return;
          }
          const check = calculateCouponDiscount(totals.subtotal, code);
          if (!check.valid) {
            couponFeedback = { text: check.reason, isError: true };
            render();
            return;
          }
          saveCouponCode(code);
          couponFeedback = { text: `${code} applied! You saved ${formatINR(check.discount)}.`, isError: false };
          showToast(`Coupon ${code} applied!`);
          render();
        }
        applyBtn.addEventListener("click", handleApply);
        couponInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            handleApply();
          }
        });
      }

      const removeCouponBtn = document.getElementById("remove-coupon-btn");
      if (removeCouponBtn) {
        removeCouponBtn.addEventListener("click", () => {
          saveCouponCode("");
          couponFeedback = { text: "Coupon removed.", isError: false };
          render();
        });
      }

      // Payment toggle (only interactive when UPI is live)
      const upiBox = document.getElementById("upi-box");
      if (upiIsLive && upiBox) {
        root.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
          radio.addEventListener("change", () => {
            selectedPayment = radio.value;
            upiBox.classList.toggle("is-hidden", selectedPayment !== "UPI");
          });
        });

        const copyBtn = document.getElementById("copy-upi-btn");
        if (copyBtn) {
          copyBtn.addEventListener("click", async () => {
            try {
              await navigator.clipboard.writeText(STORE_CONFIG.upiId);
              copyBtn.textContent = "Copied!";
              showToast(`Copied ${STORE_CONFIG.upiId}`);
              setTimeout(() => {
                copyBtn.textContent = "Copy";
              }, 1800);
            } catch {
              showToast(`UPI ID: ${STORE_CONFIG.upiId}`);
            }
          });
        }
      }

      // Checkout submit -> build pre-filled WhatsApp order
      const form = document.getElementById("checkout-form");
      const errEl = document.getElementById("checkout-error");
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = form.name.value.trim();
        let phone = form.phone.value.replace(/\D/g, "");
        if (phone.length === 12 && phone.startsWith("91")) phone = phone.slice(2);
        if (phone.length === 11 && phone.startsWith("0")) phone = phone.slice(1);
        const pincode = form.pincode.value.replace(/\D/g, "");
        const address = form.address.value.trim();

        if (!name || name.length < 2) {
          errEl.textContent = "Please enter your full name.";
          errEl.style.display = "block";
          form.name.focus();
          return;
        }
        if (phone.length < 10) {
          errEl.textContent = "Please enter a valid 10-digit mobile number.";
          errEl.style.display = "block";
          form.phone.focus();
          return;
        }
        if (pincode.length !== 6) {
          errEl.textContent = "Please enter a valid 6-digit Indian pincode.";
          errEl.style.display = "block";
          form.pincode.focus();
          return;
        }
        if (address.length < 10) {
          errEl.textContent = "Please enter your complete delivery address including city.";
          errEl.style.display = "block";
          form.address.focus();
          return;
        }

        errEl.style.display = "none";

        const orderId = `CL-${Date.now().toString().slice(-5)}`;
        const itemLines = cart
          .map((item, idx) => {
            const p = getProductById(item.id);
            const itemColor = item.color || getDefaultColor(p);
            return `${idx + 1}. ${p.name} [${p.sku || "DROP-001"}] | Color: ${itemColor} | Size: ${item.size} | Qty: ${item.qty} | ${formatINR(p.price * item.qty)}`;
          })
          .join("\n");

        const messageParts = [
          `*NEW ORDER — ${STORE_CONFIG.brandName.toUpperCase()} (${STORE_CONFIG.displayDomain})*`,
          `Order Ref: #${orderId}`,
          ``,
          `*Items:*`,
          itemLines,
          ``,
          `Subtotal: ${formatINR(totals.subtotal)}`,
        ];

        if (totals.appliedCoupon && totals.discount > 0) {
          messageParts.push(`Coupon (${totals.appliedCoupon.code}): -${formatINR(totals.discount)}`);
        }

        messageParts.push(
          `Shipping: ${totals.shipping === 0 ? "FREE" : formatINR(totals.shipping)}`,
          `*Total Payable: ${formatINR(totals.total)}*`,
          `Payment Method: ${selectedPayment === "UPI" && upiIsLive ? "UPI (screenshot attached)" : "Cash on Delivery (COD)"}`,
          ``,
          `*Delivery Details:*`,
          `Name: ${name}`,
          `Phone: ${phone}`,
          `Pincode: ${pincode}`,
          `Address: ${address}`,
          ``,
          `_Acknowledged: No returns or exchanges. Size checked before ordering._`
        );

        lastWhatsAppOrderUrl = buildWhatsAppUrl(messageParts.join("\n"));
        window.open(lastWhatsAppOrderUrl, "_blank", "noopener,noreferrer");
        clearCart();
        render();
        showToast("Order ready — confirm in WhatsApp!");
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     13. CONTACT FORM & DROP ALERT NEWSLETTER
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;

    const status = document.getElementById("contact-status");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const topic = form.topic ? form.topic.value : "General Question";
      const message = form.message.value.trim();

      if (!name || !email || !message) {
        status.textContent = "Please fill in your name, email, and message.";
        status.style.color = "var(--accent)";
        status.style.display = "block";
        return;
      }

      const waMsg = `Hi Cloutless!\nName: ${name}\nEmail: ${email}\nTopic: ${topic}\nMessage: ${message}`;
      const waUrl = buildWhatsAppUrl(waMsg);

      status.innerHTML = `Thanks ${escapeHtml(name)}! Your message is ready. <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" style="color: var(--whatsapp); text-decoration: underline;">Send instantly on WhatsApp →</a>`;
      status.style.color = "var(--success)";
      status.style.display = "block";
      showToast("Message ready — reply fastest on WhatsApp!");
      form.reset();
    });
  }

  function initNewsletterForms() {
    document.querySelectorAll("[data-newsletter-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const email = input ? input.value.trim() : "";
        if (!email || !email.includes("@")) {
          showToast("Please enter a valid email address");
          return;
        }
        try {
          const existing = JSON.parse(localStorage.getItem(DROP_LIST_KEY) || "[]");
          if (!existing.includes(email)) {
            existing.push(email);
            localStorage.setItem(DROP_LIST_KEY, JSON.stringify(existing));
          }
        } catch {
          // ignore storage errors
        }
        form.reset();
        showToast("Subscribed — we'll ping you about future drops!");
      });
    });
  }

  /* ------------------------------------------------------------------------
     14. FULL-SCREEN IST COUNTDOWN & MIDNIGHT AUTO-UNLOCK REVEAL (SITE_LOCK)
     ------------------------------------------------------------------------ */
  function initSiteLockOverlay() {
    if (typeof SITE_LOCK === "undefined" || !SITE_LOCK || !SITE_LOCK.enabled) {
      return;
    }

    const DISMISS_KEY = "cloutless_drop_unlocked_entered_v1";
    const isDismissible = SITE_LOCK.dismissible !== false;
    const autoUnlock = SITE_LOCK.autoUnlockAtTarget !== false;
    const targetMs = Date.parse(SITE_LOCK.targetIso);
    if (Number.isNaN(targetMs)) return;

    // If visitor already clicked "ENTER STORE →" AFTER midnight in this session, skip
    // (Never skips before midnight when dismissible === false!)
    if (isDismissible) {
      try {
        if (sessionStorage.getItem(DISMISS_KEY) === "1") return;
      } catch {
        // ignore storage errors
      }
    } else if (autoUnlock && Date.now() >= targetMs) {
      try {
        if (sessionStorage.getItem(DISMISS_KEY) === "1") return;
      } catch {
        // ignore storage errors
      }
    }

    // Prevent scrolling behind the overlay while active
    document.documentElement.classList.add("cl-site-locked");
    document.body.classList.add("cl-site-locked");

    // Track elements we temporarily mark hidden/inert so we restore cleanly on unlock
    const backgroundEls = Array.from(document.body.children).filter(
      (el) => el.id !== "cl-lock-backdrop"
    );
    const prevAriaHidden = backgroundEls.map((el) => el.getAttribute("aria-hidden"));
    backgroundEls.forEach((el) => {
      el.setAttribute("aria-hidden", "true");
      try {
        el.inert = true;
      } catch {
        // older browsers safely ignore inert
      }
    });

    // Avoid duplicate overlays
    let backdrop = document.getElementById("cl-lock-backdrop");
    if (backdrop) backdrop.remove();

    const waUrl = buildWhatsAppUrl(
      SITE_LOCK.whatsappMessage || STORE_CONFIG.vipWhatsAppMessage
    );
    const igUrl = STORE_CONFIG.instagramUrl || "https://www.instagram.com/wearcloutless.in/";

    // Deterministic pseudo-random generator for clean, repeatable particle layout
    function seededRand(seed) {
      let s = seed >>> 0;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    }

    function buildAshMarkup(count = 44) {
      const r = seededRand(2027);
      let out = "";
      for (let i = 0; i < count; i++) {
        const x = (2 + r() * 96).toFixed(1);
        const y = (4 + r() * 92).toFixed(1);
        const sz = [1.6, 2, 2.5, 3][Math.floor(r() * 4)];
        const op = (0.14 + r() * 0.34).toFixed(2);
        const dur = (7 + r() * 9).toFixed(1);
        const delay = (-r() * 14).toFixed(1);
        const dx = ((r() - 0.5) * 32).toFixed(1);
        const col = r() < 0.24 ? "#E62E2E" : "#F0ECE4";
        out += `<span class="cl-ash" style="left:${x}%;top:${y}%;width:${sz}px;height:${sz}px;background:${col};box-shadow:0 0 ${(sz * 2.2).toFixed(1)}px ${col};--op:${op};--dur:${dur}s;--delay:${delay}s;--dx:${dx}px;"></span>`;
      }
      return out;
    }

    function buildSparkBurstMarkup(count = 54) {
      const r = seededRand(20270101);
      let out = "";
      for (let i = 0; i < count; i++) {
        const ang = r() * Math.PI * 2;
        const distPct = 18 + r() * 28;
        const cx = (50 + Math.cos(ang) * distPct).toFixed(1);
        const cy = (50 + Math.sin(ang) * (distPct * 1.15)).toFixed(1);
        const len = (10 + r() * 22).toFixed(1);
        const rot = ((ang * 180) / Math.PI).toFixed(1);
        const op = (0.4 + r() * 0.5).toFixed(2);
        const dur = (2.1 + r() * 2.2).toFixed(2);
        const delay = (-r() * 2.4).toFixed(2);
        const col = r() < 0.45 ? "#E62E2E" : "#F0ECE4";
        out += `<span class="cl-spark" style="left:${cx}%;top:${cy}%;width:${len}px;background:linear-gradient(90deg,transparent,${col});--rot:${rot}deg;--op:${op};--dur:${dur}s;--delay:${delay}s;"></span>`;
      }
      return out;
    }

    backdrop = document.createElement("div");
    backdrop.id = "cl-lock-backdrop";
    backdrop.className = "cl-lock-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Cloutless 2027 DROP-001 Launch Countdown");

    const closeBtnHtml = isDismissible
      ? `<button type="button" class="cl-lock-close" id="cl-lock-close" aria-label="Close popup">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>`
      : "";

    const dismissBtnHtml = isDismissible
      ? `<div><button type="button" class="cl-lock-dismiss" id="cl-lock-dismiss">${escapeHtml(
          SITE_LOCK.dismissLabel || "Close & Browse Website →"
        )}</button></div>`
      : "";

    backdrop.innerHTML = `
      <div class="cl-lock-grain" aria-hidden="true"></div>
      <div class="cl-lock-fx" id="cl-lock-fx" aria-hidden="true">${buildAshMarkup(44)}</div>
      <div class="cl-lock-card" id="cl-lock-card" data-watermark="${escapeHtml(SITE_LOCK.watermark || "01.01.2027")}">
        ${closeBtnHtml}
        <div class="cl-lock-badge" id="cl-lock-badge">
          <span class="cl-lock-pulse" id="cl-lock-dot" aria-hidden="true"></span>
          <span id="cl-lock-badge-text">${escapeHtml(SITE_LOCK.badge)}</span>
        </div>
        <div>
          <span class="cl-lock-logo" aria-label="Cloutless">CLOUTLESS<span class="ldot" aria-hidden="true"></span></span>
        </div>
        <h2 class="cl-lock-title" id="cl-lock-title">${escapeHtml(SITE_LOCK.titleLine1)}<br/>${escapeHtml(SITE_LOCK.titleLine2)}</h2>
        <p class="cl-lock-sub" id="cl-lock-sub">${escapeHtml(SITE_LOCK.subtitle)}</p>

        <div id="cl-lock-countdown-wrap">
          <div class="cl-lock-timer" aria-live="off" aria-label="Countdown to 1 January 2027 12:00 AM IST">
            <div class="cl-lock-unit">
              <div class="cl-lock-num" id="cl-cd-days">--</div>
              <span class="cl-lock-lbl">Days</span>
            </div>
            <div class="cl-lock-unit">
              <div class="cl-lock-num" id="cl-cd-hours">--</div>
              <span class="cl-lock-lbl">Hours</span>
            </div>
            <div class="cl-lock-unit">
              <div class="cl-lock-num" id="cl-cd-mins">--</div>
              <span class="cl-lock-lbl">Mins</span>
            </div>
            <div class="cl-lock-unit">
              <div class="cl-lock-num" id="cl-cd-secs">--</div>
              <span class="cl-lock-lbl">Secs</span>
            </div>
          </div>

          <div class="cl-lock-arrive">
            <span>${escapeHtml(SITE_LOCK.arriveHighlight)}</span> &bull; ${escapeHtml(SITE_LOCK.arriveMeta)}
          </div>

          <div class="cl-lock-actions">
            <a class="cl-lock-btn cl-lock-btn--primary" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(SITE_LOCK.whatsappLabel)}</a>
            <a class="cl-lock-btn" href="${escapeHtml(igUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(SITE_LOCK.instagramLabel)}</a>
          </div>
          ${dismissBtnHtml}
        </div>

        <div id="cl-lock-unlocked-wrap" style="display:none;">
          <div class="cl-lock-actions">
            <button type="button" class="cl-lock-btn cl-lock-btn--enter" id="cl-lock-enter-btn">
              ${escapeHtml(SITE_LOCK.enterStoreLabel || "Enter Store →")}
            </button>
          </div>
          <div class="cl-lock-actions cl-lock-secondary">
            <a class="cl-lock-btn cl-lock-btn--sub" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(SITE_LOCK.whatsappDeskLabel || "WhatsApp Desk")}</a>
            <a class="cl-lock-btn cl-lock-btn--sub" href="${escapeHtml(igUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(SITE_LOCK.instagramShortLabel || "@wearcloutless.in")}</a>
          </div>
        </div>

        <div class="cl-lock-foot" id="cl-lock-foot">${escapeHtml(SITE_LOCK.footerNote)}</div>
      </div>
    `;

    document.body.appendChild(backdrop);

    let tickTimerId = null;
    let syncTimerId = null;
    let closed = false;
    let unlocked = false;

    function onKeyDown(e) {
      if (e.key === "Escape" || e.key === "Esc") {
        if (isDismissible || (autoUnlock && unlocked)) {
          closeOverlay();
        } else {
          e.preventDefault();
          e.stopPropagation();
        }
      }
    }

    function onVisibilityChange() {
      if (!document.hidden && !closed) {
        syncServerClock();
        updateCountdown();
      }
    }

    function closeOverlay() {
      if (closed) return;
      closed = true;
      if (tickTimerId) clearInterval(tickTimerId);
      if (syncTimerId) clearInterval(syncTimerId);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("visibilitychange", onVisibilityChange);

      try {
        sessionStorage.setItem(DISMISS_KEY, "1");
      } catch {
        // ignore storage errors
      }

      backdrop.classList.add("is-leaving");
      document.documentElement.classList.remove("cl-site-locked");
      document.body.classList.remove("cl-site-locked");

      backgroundEls.forEach((el, idx) => {
        if (prevAriaHidden[idx] === null) {
          el.removeAttribute("aria-hidden");
        } else {
          el.setAttribute("aria-hidden", prevAriaHidden[idx]);
        }
        try {
          el.inert = false;
        } catch {
          // ignore
        }
      });

      setTimeout(() => backdrop.remove(), 340);
    }

    document.addEventListener("keydown", onKeyDown, true);

    if (isDismissible) {
      const closeBtn = document.getElementById("cl-lock-close");
      const dismissBtn = document.getElementById("cl-lock-dismiss");
      if (closeBtn) {
        closeBtn.addEventListener("click", closeOverlay);
        closeBtn.focus();
      }
      if (dismissBtn) dismissBtn.addEventListener("click", closeOverlay);
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeOverlay();
      });
    }

    const daysEl = document.getElementById("cl-cd-days");
    const hoursEl = document.getElementById("cl-cd-hours");
    const minsEl = document.getElementById("cl-cd-mins");
    const secsEl = document.getElementById("cl-cd-secs");
    const titleEl = document.getElementById("cl-lock-title");
    const subEl = document.getElementById("cl-lock-sub");
    const badgeEl = document.getElementById("cl-lock-badge");
    const badgeTxtEl = document.getElementById("cl-lock-badge-text");
    const dotEl = document.getElementById("cl-lock-dot");
    const fxEl = document.getElementById("cl-lock-fx");
    const footEl = document.getElementById("cl-lock-foot");
    const countdownWrap = document.getElementById("cl-lock-countdown-wrap");
    const unlockedWrap = document.getElementById("cl-lock-unlocked-wrap");
    const enterBtn = document.getElementById("cl-lock-enter-btn");

    if (enterBtn) {
      enterBtn.addEventListener("click", closeOverlay);
    }

    // Authoritative world-time offset relative to Date.now()
    // (Synced from same-origin server HTTP Date header — respects CSP 'self'
    //  so even visitors with an inaccurate phone clock see true India time!)
    let serverOffsetMs = 0;
    let lastRenderedSecond = -1;

    function pad2(n) {
      return String(Math.max(0, Math.floor(n))).padStart(2, "0");
    }

    function getTrueNowMs() {
      return Date.now() + serverOffsetMs;
    }

    function triggerMidnightUnlock() {
      if (unlocked) return;
      unlocked = true;
      backdrop.classList.add("is-unlocked");
      if (fxEl) fxEl.innerHTML = buildSparkBurstMarkup(54);
      if (badgeEl) badgeEl.classList.add("cl-lock-badge--live");
      if (badgeTxtEl) badgeTxtEl.textContent = SITE_LOCK.unlockedBadge || "01.01.2027 // Unlocked Live";
      if (dotEl) dotEl.classList.add("cl-lock-pulse--white");
      if (titleEl) {
        titleEl.innerHTML = `${escapeHtml(SITE_LOCK.arrivedTitleLine1)}<br/><span class="cl-accent">${escapeHtml(
          SITE_LOCK.arrivedHighlight || "DROP-001"
        )}</span> ${escapeHtml(SITE_LOCK.arrivedTitleLine2)}`;
      }
      if (subEl) subEl.textContent = SITE_LOCK.arrivedSubtitle;
      if (footEl) footEl.textContent = SITE_LOCK.unlockedFooterNote || SITE_LOCK.footerNote;
      if (countdownWrap) countdownWrap.style.display = "none";
      if (unlockedWrap) unlockedWrap.style.display = "block";
      if (enterBtn) {
        try {
          enterBtn.focus();
        } catch {
          // ignore focus error
        }
      }
      if (tickTimerId) clearInterval(tickTimerId);
    }

    function syncServerClock() {
      if (closed || (location.protocol !== "https:" && location.protocol !== "http:")) {
        return;
      }
      const reqStart = Date.now();
      fetch(window.location.href.split("#")[0], {
        method: "HEAD",
        cache: "no-store",
      })
        .then((res) => {
          if (closed) return;
          const dateHeader = res.headers.get("Date");
          if (!dateHeader) return;
          const serverMs = Date.parse(dateHeader);
          if (Number.isNaN(serverMs)) return;
          const rttHalf = (Date.now() - reqStart) / 2;
          serverOffsetMs = serverMs + 500 + rttHalf - Date.now();
          lastRenderedSecond = -1;
          updateCountdown();
        })
        .catch(() => {
          // Offline / blocked HEAD — safely continue using UTC Date.now()
        });
    }

    function updateCountdown() {
      if (closed) return;
      const remainingMs = targetMs - getTrueNowMs();

      if (remainingMs <= 0) {
        if (daysEl) daysEl.textContent = "00";
        if (hoursEl) hoursEl.textContent = "00";
        if (minsEl) minsEl.textContent = "00";
        if (secsEl) secsEl.textContent = "00";
        // Respect server-synced clock before unlocking if autoUnlock enabled
        if (autoUnlock) triggerMidnightUnlock();
        return;
      }

      const totalSec = Math.floor(remainingMs / 1000);
      if (totalSec === lastRenderedSecond) return;
      lastRenderedSecond = totalSec;

      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;

      if (daysEl) daysEl.textContent = pad2(days);
      if (hoursEl) hoursEl.textContent = pad2(hours);
      if (minsEl) minsEl.textContent = pad2(mins);
      if (secsEl) secsEl.textContent = pad2(secs);
    }

    // Immediate first paint, drift-free 250ms loop, and server clock sync
    updateCountdown();
    syncServerClock();
    tickTimerId = setInterval(updateCountdown, 250);
    syncTimerId = setInterval(syncServerClock, 300000);
    document.addEventListener("visibilitychange", onVisibilityChange);
  }

  /* ------------------------------------------------------------------------
     15. BOOT ON DOM READY
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    hydrateStoreConfig();
    highlightActiveNav();
    initMobileDrawer();
    updateCartBadges();
    initAccordions();
    initNewsletterForms();
    initHomePage();
    initShopPage();
    initProductPage();
    initCartPage();
    initContactForm();
    renderFaqs("about-faq-list");
    renderFaqs("contact-faq-list", 4);
    initSiteLockOverlay();
  });
})();
