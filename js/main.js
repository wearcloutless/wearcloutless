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

  function calculateCouponDiscount(subtotal, code) {
    if (!code || typeof COUPONS === "undefined") {
      return { valid: false, discount: 0, coupon: null, reason: "" };
    }
    const cleanCode = code.trim().toUpperCase();
    const coupon = COUPONS[cleanCode];
    if (!coupon) {
      return { valid: false, discount: 0, coupon: null, reason: "Invalid coupon code. Try START10 or CLOUT100." };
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

  function addToCart(productId, size, qty = 1, options = {}) {
    const product = getProductById(productId);
    if (!product) return false;

    const chosenSize = size || (product.sizes.includes("M") ? "M" : product.sizes[0]);
    const safeQty = Math.max(1, Math.min(10, Number(qty) || 1));
    const cart = getCart();
    const existing = cart.find((item) => item.id === product.id && item.size === chosenSize);

    if (existing) {
      existing.qty = Math.min(10, existing.qty + safeQty);
    } else {
      cart.push({ id: product.id, size: chosenSize, qty: safeQty });
    }

    saveCart(cart);

    if (!options.silent) {
      showToast(`Added ${product.name} (${chosenSize})`, "cart.html", "View Bag");
    }
    return true;
  }

  function updateCartQty(productId, size, delta) {
    const cart = getCart();
    const index = cart.findIndex((item) => item.id === Number(productId) && item.size === size);
    if (index === -1) return;

    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
    } else if (cart[index].qty > 10) {
      cart[index].qty = 10;
    }

    saveCart(cart);
  }

  function removeFromCart(productId, size) {
    const cart = getCart().filter(
      (item) => !(item.id === Number(productId) && item.size === size)
    );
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
    const discount = getDiscountPercent(product.price, product.compareAtPrice);
    const isAccentBadge = ["Bestseller", "Limited", "New"].includes(product.badge);

    return `
      <article class="product-card">
        <a class="product-card__media" href="product.html?id=${product.id}">
          ${
            product.badge
              ? `<span class="product-badge ${isAccentBadge ? "product-badge--accent" : ""}">${escapeHtml(product.badge)}</span>`
              : ""
          }
          <img
            src="${escapeHtml(product.image)}"
            alt="${escapeHtml(product.alt)}"
            loading="lazy"
            decoding="async"
            width="600"
            height="800"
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
          <div class="product-card__actions">
            <button
              type="button"
              class="btn btn--outline btn--sm btn--full"
              data-quick-add="${product.id}"
            >
              Add to Bag
            </button>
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
        const defaultSize = product.sizes.includes("M") ? "M" : product.sizes[0];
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
    const vaultGrid = document.getElementById("drop-vault-grid");
    if (vaultGrid) {
      vaultGrid.innerHTML = renderDropVaultCards();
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

    const allowedFilters = ["all", "tshirts", "oversized-tees", "hoodies", "caps"];
    const params = new URLSearchParams(window.location.search);
    let activeFilter = params.get("category") || "all";
    if (!allowedFilters.includes(activeFilter)) {
      activeFilter = "all";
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
  function openSizeChart(category) {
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

    const chart = SIZE_CHART[category] || SIZE_CHART["oversized-tees"];
    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-head">
          <h2 id="size-modal-title">${escapeHtml(chart.title)}</h2>
          <button type="button" class="icon-btn" data-close-modal aria-label="Close size chart">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <p style="color: var(--text-muted); font-size: 14px;">${escapeHtml(chart.note)}</p>
        <table class="size-table">
          <thead>
            <tr>
              <th>Size</th>
              <th>Chest</th>
              <th>Length</th>
              <th>Shoulder</th>
            </tr>
          </thead>
          <tbody>
            ${chart.rows
              .map(
                (r) => `
                  <tr>
                    <td><strong>${escapeHtml(r.size)}</strong></td>
                    <td>${escapeHtml(r.chest)}"</td>
                    <td>${escapeHtml(r.length)}"</td>
                    <td>${escapeHtml(r.shoulder)}"</td>
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
        <div class="policy-callout">
          <strong>Important:</strong> There is <strong>no return or exchange policy</strong>. Please check these measurements carefully before buying, or WhatsApp us at ${escapeHtml(STORE_CONFIG.displayPhone)} for sizing help.
        </div>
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

    // Dynamically inject valid schema.org/Product JSON-LD for Google Rich Results
    const existingSchema = document.getElementById("product-schema");
    if (existingSchema) existingSchema.remove();
    const schemaScript = document.createElement("script");
    schemaScript.type = "application/ld+json";
    schemaScript.id = "product-schema";
    const productSchema = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      image: [`${STORE_CONFIG.domain}/${product.image}`],
      description: product.shortDescription,
      brand: { "@type": "Brand", name: STORE_CONFIG.brandName },
      category: product.categoryLabel,
      color: product.color,
      offers: {
        "@type": "Offer",
        url: `${STORE_CONFIG.domain}/product.html?id=${product.id}`,
        priceCurrency: "INR",
        price: Number(product.price),
        availability: product.inStock
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
        seller: { "@type": "Organization", name: STORE_CONFIG.brandName },
      },
    };
    schemaScript.textContent = JSON.stringify(productSchema);
    document.head.appendChild(schemaScript);

    const crumbName = document.getElementById("crumb-product-name");
    if (crumbName) crumbName.textContent = product.name;

    let selectedSize = product.sizes.includes("M") ? "M" : product.sizes[0];
    let quantity = 1;
    const discount = getDiscountPercent(product.price, product.compareAtPrice);
    const waInquiry = buildWhatsAppUrl(
      `Hi Cloutless! I want to check sizing/material details for ${product.name} (${formatINR(product.price)}).`
    );

    root.innerHTML = `
      <div class="product-detail-layout">
        <div class="pdp-media">
          ${
            product.badge
              ? `<span class="product-badge product-badge--accent">${escapeHtml(product.badge)}</span>`
              : ""
          }
          <img
            src="${escapeHtml(product.image)}"
            alt="${escapeHtml(product.alt)}"
            width="600"
            height="800"
          />
        </div>

        <div class="pdp-info">
          <div>
            <div class="section-kicker">
              <span class="live-dot"></span>
              <span>Drop 01 • ${escapeHtml(product.categoryLabel)}</span>
            </div>
            <h1 class="pdp-title">${escapeHtml(product.name)}</h1>
          </div>

          <div class="pdp-rating">
            <span class="stars" aria-label="${product.rating} out of 5 stars">${starsText(product.rating)}</span>
            <span><strong>${product.rating}</strong> (${product.reviewCount} reviews)</span>
          </div>

          <div class="pdp-price">
            <span class="price-current">${formatINR(product.price)}</span>
            ${
              product.compareAtPrice
                ? `<span class="price-compare">${formatINR(product.compareAtPrice)}</span>`
                : ""
            }
            ${discount > 0 ? `<span class="price-off">${discount}% OFF</span>` : ""}
            <span class="pdp-tax-note">Inclusive of taxes • Free shipping above ${formatINR(STORE_CONFIG.freeShippingThreshold)}</span>
          </div>

          <p style="color: var(--text-muted);">${escapeHtml(product.shortDescription)}</p>

          <div class="spec-chips">
            <span class="spec-chip">${escapeHtml(product.color)}</span>
            <span class="spec-chip">${escapeHtml(product.fit)}</span>
          </div>

          <div>
            <div class="size-header">
              <label>Select Size: <span id="selected-size-label" style="color: var(--text);">${escapeHtml(selectedSize)}</span></label>
              ${
                product.category !== "caps"
                  ? `<button type="button" class="size-guide-btn" id="open-size-chart-btn">Check Size Chart</button>`
                  : ""
              }
            </div>
            <div class="size-grid" role="group" aria-label="Select product size">
              ${product.sizes
                .map(
                  (sz) => `
                    <button
                      type="button"
                      class="size-btn ${sz === selectedSize ? "is-active" : ""}"
                      data-size="${escapeHtml(sz)}"
                      aria-pressed="${sz === selectedSize ? "true" : "false"}"
                    >
                      ${escapeHtml(sz)}
                    </button>
                  `
                )
                .join("")}
            </div>
          </div>

          <div class="policy-callout">
            <strong>Final Sale — No Returns or Exchanges:</strong> Please check your size carefully before ordering. Unsure between sizes? Ask us on WhatsApp before you buy.
          </div>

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

          <a class="btn btn--outline btn--full" href="${escapeHtml(waInquiry)}" target="_blank" rel="noopener noreferrer">
            Ask Fit or Material Question on WhatsApp
          </a>

          <div class="pdp-trust">
            <div><strong>COD Active</strong><span>Pay on delivery</span></div>
            <div><strong>UPI Soon</strong><span>Down right now</span></div>
            <div><strong>Final Sale</strong><span>Check size first</span></div>
          </div>

          <div class="accordion">
            <div class="accordion-item is-open">
              <button type="button" class="accordion-trigger" aria-expanded="true">
                <span>Product &amp; Material Details</span>
                <span class="accordion-icon" aria-hidden="true">+</span>
              </button>
              <div class="accordion-panel">
                <p style="margin-bottom: 10px;">${escapeHtml(product.description)}</p>
                <p style="margin-bottom: 12px; color: var(--text);"><strong>Material:</strong> ${escapeHtml(product.material)}</p>
                <ul class="bullet-list">
                  ${product.details.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
                </ul>
              </div>
            </div>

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
                <span>Shipping &amp; No-Return Policy</span>
                <span class="accordion-icon" aria-hidden="true">+</span>
              </button>
              <div class="accordion-panel">
                <p>Orders are packed and dispatched directly by our startup team with tracking updates shared on WhatsApp. Free shipping above ${formatINR(STORE_CONFIG.freeShippingThreshold)} (flat ${formatINR(STORE_CONFIG.shippingCharge)} below). <strong>All sales are final — no returns or exchanges.</strong> Please verify your size before placing your order.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Bind size selection
    const sizeLabel = document.getElementById("selected-size-label");
    root.querySelectorAll("[data-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedSize = btn.getAttribute("data-size");
        sizeLabel.textContent = selectedSize;
        root.querySelectorAll("[data-size]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
      });
    });

    // Bind quantity stepper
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

    // Bind Add to Bag & Buy Now
    addBtn.addEventListener("click", () => addToCart(product.id, selectedSize, quantity));
    document.getElementById("pdp-buy-now-btn").addEventListener("click", () => {
      addToCart(product.id, selectedSize, quantity, { silent: true });
      window.location.href = "cart.html";
    });

    // Size chart modal trigger
    const sizeChartBtn = document.getElementById("open-size-chart-btn");
    if (sizeChartBtn) {
      sizeChartBtn.addEventListener("click", () => openSizeChart(product.category));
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

      if (cart.length === 0) {
        root.innerHTML = `
          <div class="empty-state">
            ${
              lastWhatsAppOrderUrl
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
                  <div class="drop-banner__code"><span class="status-pulse"></span>Pre-Launch</div>
                  <h2>DROP 001 IS LOADING</h2>
                  <p>No items are live yet. Join the early-access list on WhatsApp so you get the first drop link and launch coupon before everyone else.</p>
                  <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-top:6px;">
                    <a class="btn btn--whatsapp" href="${escapeHtml(buildWhatsAppUrl(STORE_CONFIG.vipWhatsAppMessage))}" target="_blank" rel="noopener noreferrer">Join VIP List on WhatsApp</a>
                    <a class="btn btn--outline" href="index.html#drop-waitlist">Notify Me by Email</a>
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
                  const lineTotal = p.price * item.qty;
                  return `
                    <article class="cart-item">
                      <a href="product.html?id=${p.id}">
                        <img class="cart-item__img" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.alt)}" width="120" height="160" />
                      </a>
                      <div class="cart-item__info">
                        <div class="cart-item__top">
                          <a class="cart-item__title" href="product.html?id=${p.id}">${escapeHtml(p.name)}</a>
                          <strong>${formatINR(lineTotal)}</strong>
                        </div>
                        <p class="cart-item__sub">Size: ${escapeHtml(item.size)} • ${escapeHtml(p.color)}</p>
                        <p class="cart-item__sub">${formatINR(p.price)} each</p>
                        <div class="cart-item__bottom">
                          <div class="qty-control">
                            <button type="button" data-cart-dec="${p.id}" data-size="${escapeHtml(item.size)}" aria-label="Decrease quantity">−</button>
                            <span>${item.qty}</span>
                            <button type="button" data-cart-inc="${p.id}" data-size="${escapeHtml(item.size)}" aria-label="Increase quantity">+</button>
                          </div>
                          <button type="button" class="remove-btn" data-cart-remove="${p.id}" data-size="${escapeHtml(item.size)}">Remove</button>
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

            <!-- Coupon Code Facility -->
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
                      <input class="text-input" id="coupon-input" type="text" placeholder="Enter code (e.g. START10)" autocomplete="off" />
                      <button type="button" class="btn btn--outline btn--sm" id="apply-coupon-btn">Apply</button>
                    </div>
                    <p style="font-size: 11.5px; color: var(--text-dim);">Try <strong>START10</strong> (10% off) or <strong>CLOUT100</strong> (₹100 off ₹999+)</p>
                  `
              }
              ${
                couponFeedback.text
                  ? `<p style="font-size: 12.5px; font-weight: 600; color: ${couponFeedback.isError ? "var(--accent)" : "var(--success)"};">${escapeHtml(couponFeedback.text)}</p>`
                  : ""
              }
            </div>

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
          updateCartQty(btn.dataset.cartDec, btn.dataset.size, -1);
          couponFeedback = { text: "", isError: false };
          render();
        });
      });
      root.querySelectorAll("[data-cart-inc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          updateCartQty(btn.dataset.cartInc, btn.dataset.size, 1);
          couponFeedback = { text: "", isError: false };
          render();
        });
      });
      root.querySelectorAll("[data-cart-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
          removeFromCart(btn.dataset.cartRemove, btn.dataset.size);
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
        const phone = form.phone.value.replace(/\D/g, "");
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
            return `${idx + 1}. ${p.name} | Size: ${item.size} | Qty: ${item.qty} | ${formatINR(p.price * item.qty)}`;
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
        showToast("You're on the Drop 02 early-access list!");
      });
    });
  }

  /* ------------------------------------------------------------------------
     14. BOOT ON DOM READY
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
  });
})();
