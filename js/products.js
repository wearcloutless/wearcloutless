/* ==========================================================================
   CLOUTLESS — STORE CONFIG, COUPONS & LIVE DROP-001 PRODUCT CATALOGUE
   --------------------------------------------------------------------------
   All 9 DROP-001 pieces mapped 1:1 from Qikink blank specifications.
   Orders are LIVE via Cash on Delivery (COD) through WhatsApp checkout.
   UPI stays temporarily disabled (`upiEnabled: false`) until turned back on.
   ========================================================================== */

const STORE_CONFIG = {
  brandName: "Cloutless",
  tagline: "Anti-hype Indian streetwear — DROP-001 live now.",
  domain: "https://wearcloutless.in",
  displayDomain: "wearcloutless.in",

  // WhatsApp number in international format with NO "+" and NO spaces
  whatsappNumber: "919313025584",
  displayPhone: "+91 93130 25584",
  email: "wearcloutless@gmail.com",
  instagramHandle: "@wearcloutless.in",
  instagramUrl: "https://www.instagram.com/wearcloutless.in/",
  studioDispatch:
    "Independent Startup — Packed & dispatched directly through our fulfillment partner with updates sent on WhatsApp.",

  // ORDERS PAUSED SWITCH — `false` = DROP-001 is LIVE and accepting orders!
  ordersPaused: false,
  pauseTitle: "Orders Paused — Temporarily Out of Stock",
  pauseMessage:
    "Orders are temporarily paused. Tap WhatsApp to get notified as soon as stock reopens.",

  // UPI status: set to true when UPI payments go live
  upiEnabled: false,
  upiStatusTitle: "UPI Temporarily Down",
  upiStatusMessage:
    "UPI payments are down right now and will start soon. Please place your order via Cash on Delivery (COD) on WhatsApp.",
  upiId: "cloutless@upi",
  upiPayeeName: "Cloutless",
  upiQrImage: "images/upi-qr-placeholder.svg",

  // Shipping & currency settings (Indian Rupees)
  currency: "₹",
  freeShippingThreshold: 999,
  shippingCharge: 79,

  // Top announcement bar text
  announcement:
    "01.01.2027 • DAY ONE — DROP-001 IS LIVE • FREE SHIPPING ₹999+ • COD AVAILABLE • NO RETURNS / EXCHANGES",

  // Pre-filled WhatsApp message for general / sizing / drop inquiries
  vipWhatsAppMessage:
    "Hi Cloutless! I have a question about DROP-001 (sizing / order / updates).",
};

/* --------------------------------------------------------------------------
   SITE LOCK OVERLAY (2027 Midnight Auto-Unlock Reveal — IST World Time)
   --------------------------------------------------------------------------
   - Before 01 Jan 2027, 12:00:00 AM IST: unclosable opaque dark vault with
     subtle drifting ash particles & live server-synced IST countdown.
   - At exact 00:00:00 IST: automatically transforms into the Midnight Unlock
     Reveal ("2027. DROP-001 IS LIVE.") with radial white/red sparks and an
     "ENTER STORE →" button so customers can buy immediately.
   - To disable the overlay entirely later, set `enabled: false` and push.
   -------------------------------------------------------------------------- */
const SITE_LOCK = {
  enabled: true,
  dismissible: false,
  autoUnlockAtTarget: true,
  targetIso: "2027-01-01T00:00:00+05:30",
  badge: "2027 Launch Lock • Day One Soon",
  titleLine1: "New Year.",
  titleLine2: "No Noise.",
  subtitle:
    "DROP-001 locks down until the exact stroke of 2027. At midnight IST, this screen unlocks automatically into our first-ever launch.",
  arriveHighlight: "Auto-Unlocks",
  arriveMeta: "01 Jan 2027 • 12:00 AM IST",
  unlockedBadge: "01.01.2027 // Unlocked Live",
  arrivedTitleLine1: "2027.",
  arrivedTitleLine2: "Is Live.",
  arrivedHighlight: "DROP-001",
  arrivedSubtitle:
    "It’s midnight in India — our founding batch of 9 heavyweight pieces is officially open. Cash on Delivery live across India. No returns or exchanges.",
  enterStoreLabel: "Enter Store →",
  whatsappLabel: "WhatsApp Updates",
  whatsappDeskLabel: "WhatsApp Desk",
  whatsappMessage:
    "Hi Cloutless! Please notify me on WhatsApp about the 01.01.2027 DROP-001 launch.",
  instagramLabel: "Follow @wearcloutless.in",
  instagramShortLabel: "@wearcloutless.in",
  dismissLabel: "Close & Browse Website →",
  footerNote: "wearcloutless.in • Founding Drop-001 • 2027 Edition",
  unlockedFooterNote: "Day One • Founding Launch • wearcloutless.in",
  watermark: "01.01.2027",
};

/* --------------------------------------------------------------------------
   COUPON CODES — Currently EMPTY to protect startup margins.
   To enable a coupon later, uncomment and edit the example below:
   -------------------------------------------------------------------------- */
const COUPONS = {
  // DROP5: {
  //   code: "DROP5",
  //   type: "percent",
  //   value: 5,
  //   minOrder: 1000,
  //   label: "5% off orders ₹1,000+",
  // },
};

/* --------------------------------------------------------------------------
   SIZE CHARTS — Exact Qikink measurements + uploaded chart images
   -------------------------------------------------------------------------- */
const SIZE_CHARTS = {
  "acidwash-uc61": {
    title: "Acid Washed Oversized Tee Size Chart (UC61)",
    image: "images/sizecharts/size-acidwash-uc61.jpg",
    imageAlt: "Acid Washed Oversized Tee UC61 size chart in inches (XS to 2XL)",
    headers: ["Size", "Chest", "Length"],
    note: "All measurements are in inches. Same price across XS, S, M, L, and XL. Return & exchange NOT available — check measurements carefully before ordering.",
    rows: [
      ["XS", "42", "27.5"],
      ["S", "44", "28.5"],
      ["M", "46", "29.5"],
      ["L", "48", "30.5"],
      ["XL", "50", "31.5"],
    ],
  },
  "terry-ut27": {
    title: "TriLayer Terry Oversized Tee Size Chart (UT27)",
    image: "images/sizecharts/size-terry-ut27.jpg",
    imageAlt: "TriLayer Terry Oversized Tee UT27 size chart in inches (XS to 2XL)",
    headers: ["Size", "Chest", "Length"],
    note: "All measurements are in inches. Same price across XS, S, M, L, and XL. Return & exchange NOT available — check measurements carefully before ordering.",
    rows: [
      ["XS", "40", "27.0"],
      ["S", "42", "28.0"],
      ["M", "44", "29.0"],
      ["L", "46", "30.0"],
      ["XL", "48", "31.0"],
    ],
  },
  "hoodie-uh32": {
    title: "TriLayer Oversized Hoodie Size Chart (UH32)",
    image: "images/sizecharts/size-hoodie-uh32.jpg",
    imageAlt: "TriLayer Comfort Oversized Hoodie UH32 size chart in inches",
    headers: ["Size", "Chest", "Length", "Shoulder", "Sleeve"],
    note: "All measurements are in inches. Same price across S, M, L, and XL. Return & exchange NOT available — check measurements carefully before ordering.",
    rows: [
      ["S", "44", "26.5", "21.5", "23.0"],
      ["M", "46", "27.5", "22.5", "23.5"],
      ["L", "48", "28.5", "23.5", "24.0"],
      ["XL", "50", "29.5", "24.5", "24.5"],
    ],
  },
  "ziphoodie-uh38": {
    title: "TriLayer Full-Zip Hoodie Size Chart (UH38)",
    image: "images/sizecharts/size-ziphoodie-uh38.jpg",
    imageAlt: "TriLayer Zip Hoodie UH38 size chart in inches",
    headers: ["Size", "Chest", "Length", "Shoulder", "Sleeve"],
    note: "All measurements are in inches. Same price across S, M, L, and XL. Return & exchange NOT available — check measurements carefully before ordering.",
    rows: [
      ["S", "42", "26.0", "21.0", "23.5"],
      ["M", "44", "27.0", "22.0", "24.0"],
      ["L", "46", "28.0", "23.0", "24.5"],
      ["XL", "48", "29.0", "24.0", "25.0"],
    ],
  },
  "classic-uc21": {
    title: "Classic Crew T-Shirt Size Chart (UC21)",
    image: "images/sizecharts/size-classic-uc21.jpg",
    imageAlt: "Classic Crew T-Shirt UC21 size chart in inches (XS to 7XL)",
    headers: ["Size", "Chest", "Length"],
    note: "All measurements are in inches. Regular fit (NOT oversized). Same price across XS, S, M, L, and XL. Return & exchange NOT available — check carefully before ordering.",
    rows: [
      ["XS", "36", "25"],
      ["S", "38", "26"],
      ["M", "40", "27"],
      ["L", "42", "28"],
      ["XL", "44", "29"],
    ],
  },
  "fullsleeve-mf31": {
    title: "Men's Full Sleeve T-Shirt Size Chart (MF31)",
    image: "images/sizecharts/size-fullsleeve-mf31.jpg",
    imageAlt: "Men's Full Sleeve T-Shirt MF31 size chart in inches (S to 3XL)",
    headers: ["Size", "Chest", "Length"],
    note: "All measurements are in inches. Regular fit. Same price across S, M, L, XL, and XXL. Return & exchange NOT available — check carefully before ordering.",
    rows: [
      ["S", "38", "26"],
      ["M", "40", "27"],
      ["L", "42", "28"],
      ["XL", "44", "29"],
      ["XXL (2XL)", "46", "30"],
    ],
  },
};

/* --------------------------------------------------------------------------
   DROP-001 LIVE PRODUCT CATALOGUE (9 Real Pieces Mapped from Qikink)
   --------------------------------------------------------------------------
   Pricing uses clean strikethrough MRP comparison (e.g. ₹1,000 → ₹799).
   All products clearly specify NO RETURN & NO EXCHANGE policy.
   -------------------------------------------------------------------------- */
const PRODUCTS = [
  {
    id: 1,
    sku: "AW-UC61",
    name: "CLOUTLESS AW // 001 — Acid Wash Overpass Tee",
    category: "oversized-tees",
    categoryLabel: "Acid Wash Oversized Tee",
    badge: "Bestseller",
    price: 799,
    compareAtPrice: 1000,
    color: "Acid Black",
    fit: "Oversized Drop-Shoulder Fit",
    printMethod: "DTF Print",
    material: "240 GSM • 100% Super Combed Cotton (Acid Washed, Bio-Washed & Pre-Shrunk)",
    sizes: ["XS", "S", "M", "L", "XL"],
    outOfStockSizes: [],
    inStock: true,
    sizePriceNote: "Same price for all sizes (XS–XL) • 4 Colors",
    sizeChartKey: "acidwash-uc61",
    featured: true,
    tags: ["DROP-001", "ACID WASH", "UC61"],
    colors: [
      {
        name: "Acid Black",
        hex: "#262629",
        image: "images/drop001/AW-B1.jpg",
        gallery: [
          { src: "images/drop001/AW-B1.jpg", label: "Back", alt: "CLOUTLESS AW // 001 Acid Black oversized tee back Overpass graphic" },
          { src: "images/drop001/AW-F1.jpg", label: "Front", alt: "CLOUTLESS AW // 001 Acid Black oversized tee front emblem" },
        ],
      },
      {
        name: "Acid Navy",
        hex: "#213347",
        image: "images/drop001/AW-B2.jpg",
        gallery: [
          { src: "images/drop001/AW-B2.jpg", label: "Back", alt: "CLOUTLESS AW // 001 Acid Navy oversized tee back Overpass graphic" },
          { src: "images/drop001/AW-F2.jpg", label: "Front", alt: "CLOUTLESS AW // 001 Acid Navy oversized tee front emblem" },
        ],
      },
      {
        name: "Acid Olive",
        hex: "#4A4B3D",
        image: "images/drop001/AW-B3.jpg",
        gallery: [
          { src: "images/drop001/AW-B3.jpg", label: "Back", alt: "CLOUTLESS AW // 001 Acid Olive oversized tee back Overpass graphic" },
          { src: "images/drop001/AW-F3.jpg", label: "Front", alt: "CLOUTLESS AW // 001 Acid Olive oversized tee front emblem" },
        ],
      },
      {
        name: "Acid Forest",
        hex: "#284031",
        image: "images/drop001/AW-B4.jpg",
        gallery: [
          { src: "images/drop001/AW-B4.jpg", label: "Back", alt: "CLOUTLESS AW // 001 Acid Forest oversized tee back Overpass graphic" },
          { src: "images/drop001/AW-F4.jpg", label: "Front", alt: "CLOUTLESS AW // 001 Acid Forest oversized tee front emblem" },
        ],
      },
    ],
    image: "images/drop001/AW-B1.jpg",
    alt: "CLOUTLESS AW // 001 Acid Wash Overpass Oversized Tee (back view)",
    gallery: [
      { src: "images/drop001/AW-B1.jpg", label: "Back", alt: "CLOUTLESS AW // 001 Acid Black oversized tee back Overpass graphic" },
      { src: "images/drop001/AW-F1.jpg", label: "Front", alt: "CLOUTLESS AW // 001 Acid Black oversized tee front emblem" },
    ],
    shortDescription:
      "240 GSM acid-washed oversized tee (UC61) featuring the front Ø chest emblem and full Overpass viaduct back print. Return & exchange NOT available.",
    description:
      "Built on the Qikink UC61 Unisex Acid Wash Oversized Tee blank — 240 GSM 100% Super Combed Cotton that is bio-washed and pre-shrunk for a soft brushed feel with an authentic vintage acid-wash finish. Finished with a durable Lycra ribbed crew neck, drop-shoulder streetwear cut, crisp front Ø chest emblem, and high-detail Overpass concrete back DTF print. Important: Return and exchange are NOT available on this product — please verify your size from the chart before ordering.",
    details: [
      "Blank: Qikink UC61 — Unisex Acid Wash Oversized Tee",
      "Fabric: 240 GSM, 100% Super Combed Cotton",
      "Finish: Bio-washed, pre-shrunk, vintage acid-wash pattern (unique per piece)",
      "Neckline: Lycra ribbed crew neck for shape retention",
      "Print: Front Ø emblem + full back Overpass graphic (DTF Print)",
      "Available colors: Acid Black, Acid Navy, Acid Olive, Acid Forest",
      "Sizes: XS, S, M, L, XL — same price for all sizes",
      "Policy: Return and exchange are NOT available (Final Sale)",
    ],
    care:
      "Wash inside-out in cold water with mild detergent and similar dark colours. Do not bleach, do not dry clean, and never iron directly on the DTF print. Line dry in shade. Note: Return & exchange not available.",
  },
  {
    id: 2,
    sku: "AW2-UC61",
    name: "CLOUTLESS AW2 // 001 — Acid Wash Gothic Eagle Tee",
    category: "oversized-tees",
    categoryLabel: "Acid Wash Oversized Tee",
    badge: "Limited",
    price: 899,
    compareAtPrice: 1149,
    color: "Acid Black",
    fit: "Oversized Drop-Shoulder Fit",
    printMethod: "DTF Print",
    material: "240 GSM • 100% Super Combed Cotton (Acid Washed, Bio-Washed & Pre-Shrunk)",
    sizes: ["XS", "S", "M", "L", "XL"],
    outOfStockSizes: [],
    inStock: true,
    sizePriceNote: "Same price for all sizes (XS–XL) • 2 Colors",
    sizeChartKey: "acidwash-uc61",
    featured: true,
    tags: ["DROP-001", "ACID WASH", "UC61"],
    colors: [
      {
        name: "Acid Black",
        hex: "#262629",
        image: "images/drop001/AW2-B1.jpg",
        gallery: [
          { src: "images/drop001/AW2-B1.jpg", label: "Back", alt: "CLOUTLESS AW2 // 001 Acid Black tee back gothic eagle graphic" },
          { src: "images/drop001/AW2-F1.jpg", label: "Front", alt: "CLOUTLESS AW2 // 001 Acid Black tee front gothic wordmark" },
        ],
      },
      {
        name: "Acid Navy",
        hex: "#213347",
        image: "images/drop001/AW2-B2.jpg",
        gallery: [
          { src: "images/drop001/AW2-B2.jpg", label: "Back", alt: "CLOUTLESS AW2 // 001 Acid Navy tee back gothic eagle graphic" },
          { src: "images/drop001/AW2-F2.jpg", label: "Front", alt: "CLOUTLESS AW2 // 001 Acid Navy tee front gothic wordmark" },
        ],
      },
    ],
    image: "images/drop001/AW2-B1.jpg",
    alt: "CLOUTLESS AW2 // 001 Acid Wash Gothic Eagle Oversized Tee (back view)",
    gallery: [
      { src: "images/drop001/AW2-B1.jpg", label: "Back", alt: "CLOUTLESS AW2 // 001 Acid Black tee back gothic eagle graphic" },
      { src: "images/drop001/AW2-F1.jpg", label: "Front", alt: "CLOUTLESS AW2 // 001 Acid Black tee front gothic wordmark" },
    ],
    shortDescription:
      "Heavyweight 240 GSM acid-wash tee (UC61) with subtle gothic front script and bold oversized back Eagle & GT graphic. Return & exchange NOT available.",
    description:
      "Crafted on the Qikink UC61 Unisex Acid Wash Oversized Tee blank — 240 GSM 100% Super Combed Cotton with bio-wash, pre-shrunk treatment, and a Lycra ribbed collar. Features a sleek gothic Cloutless wordmark across the chest and a massive 14\" × 16.5\" monochrome gothic Eagle + street car back graphic pressed via high-resolution DTF. Each acid-wash garment has a slightly unique marble fade. Important: Return and exchange are NOT available — check your size carefully before ordering.",
    details: [
      "Blank: Qikink UC61 — Unisex Acid Wash Oversized Tee",
      "Fabric: 240 GSM, 100% Super Combed Cotton",
      "Finish: Bio-washed, pre-shrunk, acid-washed marble fade",
      "Neckline: Lycra ribbed crew neck",
      "Print: Front gothic script + oversized 14\" × 16.5\" back graphic (DTF Print)",
      "Available colors: Acid Black, Acid Navy",
      "Sizes: XS, S, M, L, XL — same price for all sizes",
      "Policy: Return and exchange are NOT available (Final Sale)",
    ],
    care:
      "Turn inside-out before machine washing cold on a gentle cycle. Do not bleach, wring, or tumble dry. Iron inside-out only — keep heat away from DTF print. Return & exchange not available.",
  },
  {
    id: 3,
    sku: "CENTRO-UT27",
    name: "CLOUTLESS CENTRO // 001 — Terry Oversized Tee",
    category: "oversized-tees",
    categoryLabel: "Terry Oversized Tee",
    badge: "Bestseller",
    price: 579,
    compareAtPrice: 749,
    color: "Ecru / Off-White",
    fit: "Heavyweight Boxy Oversized Fit",
    printMethod: "DTF Print",
    material: "260 GSM • TriLayer Terry Sandwich (90% Cotton, 10% Polyester)",
    sizes: ["XS", "S", "M", "L", "XL"],
    outOfStockSizes: [],
    inStock: true,
    sizePriceNote: "Same price for all sizes (XS–XL) • 6 Colors",
    sizeChartKey: "terry-ut27",
    featured: true,
    tags: ["DROP-001", "TERRY 260 GSM", "UT27"],
    colors: [
      {
        name: "Ecru / Off-White",
        hex: "#EFEADE",
        image: "images/drop001/CENTRO-F5.jpg",
        gallery: [
          { src: "images/drop001/CENTRO-F5.jpg", label: "Front", alt: "CLOUTLESS CENTRO // 001 Ecru oversized tee front" },
          { src: "images/drop001/CENTRO-B5.jpg", label: "Back", alt: "CLOUTLESS CENTRO // 001 Ecru oversized tee back" },
        ],
      },
      {
        name: "Jet Black",
        hex: "#1B1B1D",
        image: "images/drop001/CENTRO-F1.jpg",
        gallery: [
          { src: "images/drop001/CENTRO-F1.jpg", label: "Front", alt: "CLOUTLESS CENTRO // 001 Jet Black oversized tee front" },
          { src: "images/drop001/CENTRO-B1.jpg", label: "Back", alt: "CLOUTLESS CENTRO // 001 Jet Black oversized tee back" },
        ],
      },
      {
        name: "Navy Blue",
        hex: "#1B283C",
        image: "images/drop001/CENTRO-F2.jpg",
        gallery: [
          { src: "images/drop001/CENTRO-F2.jpg", label: "Front", alt: "CLOUTLESS CENTRO // 001 Navy Blue oversized tee front" },
          { src: "images/drop001/CENTRO-B2.jpg", label: "Back", alt: "CLOUTLESS CENTRO // 001 Navy Blue oversized tee back" },
        ],
      },
      {
        name: "Lavender",
        hex: "#C8BEE0",
        image: "images/drop001/CENTRO-F3.jpg",
        gallery: [
          { src: "images/drop001/CENTRO-F3.jpg", label: "Front", alt: "CLOUTLESS CENTRO // 001 Lavender oversized tee front" },
          { src: "images/drop001/CENTRO-B3.jpg", label: "Back", alt: "CLOUTLESS CENTRO // 001 Lavender oversized tee back" },
        ],
      },
      {
        name: "Sage Green",
        hex: "#8CAF8C",
        image: "images/drop001/CENTRO-F4.jpg",
        gallery: [
          { src: "images/drop001/CENTRO-F4.jpg", label: "Front", alt: "CLOUTLESS CENTRO // 001 Sage Green oversized tee front" },
          { src: "images/drop001/CENTRO-B4.jpg", label: "Back", alt: "CLOUTLESS CENTRO // 001 Sage Green oversized tee back" },
        ],
      },
      {
        name: "Bottle Green",
        hex: "#1E472D",
        image: "images/drop001/CENTRO-F6.jpg",
        gallery: [
          { src: "images/drop001/CENTRO-F6.jpg", label: "Front", alt: "CLOUTLESS CENTRO // 001 Bottle Green oversized tee front" },
          { src: "images/drop001/CENTRO-B6.jpg", label: "Back", alt: "CLOUTLESS CENTRO // 001 Bottle Green oversized tee back" },
        ],
      },
    ],
    image: "images/drop001/CENTRO-F5.jpg",
    alt: "CLOUTLESS CENTRO // 001 TriLayer Terry Oversized Tee in Ecru",
    gallery: [
      { src: "images/drop001/CENTRO-F5.jpg", label: "Front", alt: "CLOUTLESS CENTRO // 001 Ecru oversized tee front" },
      { src: "images/drop001/CENTRO-B5.jpg", label: "Back", alt: "CLOUTLESS CENTRO // 001 Ecru oversized tee back" },
    ],
    shortDescription:
      "Minimalist 260 GSM TriLayer Terry oversized tee (UT27) with a crisp 3\" centered Ø emblem in 6 clean colourways. Return & exchange NOT available.",
    description:
      "Made on the Qikink UT27 TriLayer Terry Oversized Tee — a structured 260 GSM Cotton Terry Sandwich fabric (90% Cotton, 10% Polyester) engineered to hold a boxy oversized drape without feeling stiff. Detailed with a clean 3\" × 3\" centered Ø emblem (DTF Print) and solid blank back for everyday anti-hype styling. Important: Return and exchange are NOT available — please verify your size from the UT27 size chart before purchasing.",
    details: [
      "Blank: Qikink UT27 — TriLayer Terry Oversized Tee",
      "Fabric: 260 GSM Cotton Terry Sandwich (90% Cotton / 10% Polyester)",
      "Fit: Heavyweight boxy oversized drop-shoulder silhouette",
      "Print: Minimal centered 3\" × 3\" Ø chest emblem (DTF Print)",
      "Available colors: Ecru, Jet Black, Navy Blue, Lavender, Sage Green, Bottle Green",
      "Sizes: XS, S, M, L, XL — same price for all sizes",
      "Policy: Return and exchange are NOT available (Final Sale)",
    ],
    care:
      "Machine wash cold inside-out with mild detergent. Wash light and dark colours separately. Do not bleach or iron directly on the chest emblem. Dry flat or line dry in shade. Return & exchange not available.",
  },
  {
    id: 4,
    sku: "TYPO-UT27",
    name: "CLOUTLESS TYPOM // 001 — Gothic Wordmark Terry Tee",
    category: "oversized-tees",
    categoryLabel: "Terry Oversized Tee",
    badge: "New",
    price: 579,
    compareAtPrice: 749,
    color: "Jet Black",
    fit: "Heavyweight Boxy Oversized Fit",
    printMethod: "DTF Print",
    material: "260 GSM • TriLayer Terry Sandwich (90% Cotton, 10% Polyester)",
    sizes: ["XS", "S", "M", "L", "XL"],
    outOfStockSizes: [],
    inStock: true,
    sizePriceNote: "Same price for all sizes (XS–XL) • 3 Colors",
    sizeChartKey: "terry-ut27",
    featured: true,
    tags: ["DROP-001", "TERRY 260 GSM", "UT27"],
    colors: [
      {
        name: "Jet Black",
        hex: "#1B1B1D",
        image: "images/drop001/TYPO-F1.jpg",
        gallery: [
          { src: "images/drop001/TYPO-F1.jpg", label: "Front", alt: "CLOUTLESS TYPOM // 001 Jet Black gothic wordmark tee front" },
          { src: "images/drop001/TYPO-B1.jpg", label: "Back", alt: "CLOUTLESS TYPOM // 001 Jet Black gothic wordmark tee back" },
        ],
      },
      {
        name: "Navy Blue",
        hex: "#1B283C",
        image: "images/drop001/TYPO-F2.jpg",
        gallery: [
          { src: "images/drop001/TYPO-F2.jpg", label: "Front", alt: "CLOUTLESS TYPOM // 001 Navy Blue gothic wordmark tee front" },
          { src: "images/drop001/TYPO-B2.jpg", label: "Back", alt: "CLOUTLESS TYPOM // 001 Navy Blue gothic wordmark tee back" },
        ],
      },
      {
        name: "Bottle Green",
        hex: "#1E472D",
        image: "images/drop001/TYPO-F3.jpg",
        gallery: [
          { src: "images/drop001/TYPO-F3.jpg", label: "Front", alt: "CLOUTLESS TYPOM // 001 Bottle Green gothic wordmark tee front" },
          { src: "images/drop001/TYPO-B3.jpg", label: "Back", alt: "CLOUTLESS TYPOM // 001 Bottle Green gothic wordmark tee back" },
        ],
      },
    ],
    image: "images/drop001/TYPO-F1.jpg",
    alt: "CLOUTLESS TYPOM // 001 Gothic Wordmark Oversized Tee in Jet Black",
    gallery: [
      { src: "images/drop001/TYPO-F1.jpg", label: "Front", alt: "CLOUTLESS TYPOM // 001 Jet Black gothic wordmark tee front" },
      { src: "images/drop001/TYPO-B1.jpg", label: "Back", alt: "CLOUTLESS TYPOM // 001 Jet Black gothic wordmark tee back" },
    ],
    shortDescription:
      "260 GSM TriLayer Terry oversized tee (UT27) stamped with a bold 11\" gothic Cloutless chest wordmark. Return & exchange NOT available.",
    description:
      "Cut from the Qikink UT27 TriLayer Terry Oversized Tee blank — heavyweight 260 GSM Cotton Terry Sandwich fabric (90% Cotton, 10% Polyester) built to hold a clean boxy shoulder line all day. Anchored by an 11\" × 3.67\" chrome-white gothic Cloutless chest print (DTF Print) with an understated solid back. Important: Return and exchange are NOT available — please double-check the UT27 size chart before buying.",
    details: [
      "Blank: Qikink UT27 — TriLayer Terry Oversized Tee",
      "Fabric: 260 GSM Cotton Terry Sandwich (90% Cotton / 10% Polyester)",
      "Fit: Heavyweight boxy oversized drop-shoulder fit",
      "Print: Bold 11\" × 3.67\" gothic chest wordmark (DTF Print)",
      "Available colors: Jet Black, Navy Blue, Bottle Green",
      "Sizes: XS, S, M, L, XL — same price for all sizes",
      "Policy: Return and exchange are NOT available (Final Sale)",
    ],
    care:
      "Wash inside-out in cold water with mild detergent. Do not bleach, scrub, or tumble dry. Iron inside-out avoiding the chest print. Return & exchange not available.",
  },
  {
    id: 5,
    sku: "MULTI-UC21",
    name: "CLOUTLESS MULTI // 001 — Classic Crew Tee",
    category: "tees",
    categoryLabel: "Classic Crew Tee",
    badge: "Essential",
    price: 429,
    compareAtPrice: 549,
    color: "Jet Black",
    fit: "Unisex Regular Fit",
    printMethod: "DTF Print",
    material: "180 GSM • 100% Super Combed Cotton (Bio-Washed & Pre-Shrunk)",
    sizes: ["XS", "S", "M", "L", "XL"],
    outOfStockSizes: [],
    inStock: true,
    sizePriceNote: "Same price for all sizes (XS–XL) • Regular Fit",
    sizeChartKey: "classic-uc21",
    featured: false,
    tags: ["DROP-001", "CLASSIC TEE", "UC21"],
    colors: [
      {
        name: "Jet Black",
        hex: "#1B1B1D",
        image: "images/drop001/MULTI-F1.jpg",
        gallery: [
          { src: "images/drop001/MULTI-F1.jpg", label: "Front", alt: "CLOUTLESS MULTI // 001 Jet Black classic crew tee front" },
        ],
      },
      {
        name: "Deep Purple",
        hex: "#3D2452",
        image: "images/drop001/MULTI-F2.jpg",
        gallery: [
          { src: "images/drop001/MULTI-F2.jpg", label: "Front", alt: "CLOUTLESS MULTI // 001 Deep Purple classic crew tee front" },
        ],
      },
      {
        name: "Rust Maroon",
        hex: "#6B2622",
        image: "images/drop001/MULTI-F3.jpg",
        gallery: [
          { src: "images/drop001/MULTI-F3.jpg", label: "Front", alt: "CLOUTLESS MULTI // 001 Rust Maroon classic crew tee front" },
        ],
      },
    ],
    image: "images/drop001/MULTI-F1.jpg",
    alt: "CLOUTLESS MULTI // 001 Classic Crew T-Shirt in Jet Black",
    gallery: [
      { src: "images/drop001/MULTI-F1.jpg", label: "Front", alt: "CLOUTLESS MULTI // 001 Jet Black classic crew tee front" },
    ],
    shortDescription:
      "Clean 180 GSM bio-washed cotton regular-fit tee (UC21) with minimal 4\" Cloutless collar/chest wordmark. Return & exchange NOT available.",
    description:
      "Our sharpest everyday essential on the Qikink UC21 Unisex Classic Crew T-Shirt blank — 180 GSM 100% Super Combed Cotton, bio-washed and pre-shrunk with double-stitched seams and a Lycra ribbed crew neck. Finished with a clean 4\" × 0.84\" micro Cloutless wordmark (DTF Print). Note: This is a Regular Fit tee (not oversized) — check the UC21 size chart before ordering. Return and exchange are NOT available.",
    details: [
      "Blank: Qikink UC21 — Unisex Classic Crew T-Shirt",
      "Fabric: 180 GSM, 100% Super Combed Cotton (Melange: 90% Cotton / 10% Melange)",
      "Finish: Bio-washed, pre-shrunk, double-stitched seams, Lycra ribbed neck",
      "Fit: Unisex Regular Fit (true to size — NOT oversized)",
      "Print: Minimal 4\" × 0.84\" micro chest logo (DTF Print)",
      "Colors shown: Jet Black, Deep Purple, Rust Maroon",
      "Sizes: XS, S, M, L, XL — same price for all sizes",
      "Policy: Return and exchange are NOT available (Final Sale)",
    ],
    care:
      "Cold gentle machine wash inside-out with mild detergent. Do not bleach or iron directly on the logo print. Dry in shade. Return & exchange not available.",
  },
  {
    id: 6,
    sku: "FS-MF31",
    name: "CLOUTLESS FS // 001 — Full Sleeve Essential Tee",
    category: "full-sleeve",
    categoryLabel: "Full Sleeve Tee",
    badge: "New",
    price: 499,
    compareAtPrice: 649,
    color: "Jet Black",
    fit: "Unisex Regular Fit",
    printMethod: "DTF Print",
    material: "180 GSM • 100% Super Combed Cotton (Bio-Washed & Pre-Shrunk)",
    sizes: ["S", "M", "L", "XL", "XXL"],
    outOfStockSizes: [],
    inStock: true,
    sizePriceNote: "Same price for all sizes (S–XXL) • 5 Colors",
    sizeChartKey: "fullsleeve-mf31",
    featured: false,
    tags: ["DROP-001", "FULL SLEEVE", "MF31"],
    colors: [
      {
        name: "Jet Black",
        hex: "#1D1D20",
        image: "images/drop001/FS-F1.jpg",
        gallery: [
          { src: "images/drop001/FS-F1.jpg", label: "Front", alt: "CLOUTLESS FS // 001 Jet Black full sleeve tee front" },
          { src: "images/drop001/FS-B1.jpg", label: "Back", alt: "CLOUTLESS FS // 001 Jet Black full sleeve tee back" },
        ],
      },
      {
        name: "Maroon",
        hex: "#58222B",
        image: "images/drop001/FS-F2.jpg",
        gallery: [
          { src: "images/drop001/FS-F2.jpg", label: "Front", alt: "CLOUTLESS FS // 001 Maroon full sleeve tee front" },
          { src: "images/drop001/FS-B2.jpg", label: "Back", alt: "CLOUTLESS FS // 001 Maroon full sleeve tee back" },
        ],
      },
      {
        name: "Heather Grey",
        hex: "#B1B4B8",
        image: "images/drop001/FS-F3.jpg",
        gallery: [
          { src: "images/drop001/FS-F3.jpg", label: "Front", alt: "CLOUTLESS FS // 001 Heather Grey full sleeve tee front" },
          { src: "images/drop001/FS-B4.jpg", label: "Back", alt: "CLOUTLESS FS // 001 Heather Grey full sleeve tee back" },
        ],
      },
      {
        name: "Bottle Green",
        hex: "#1F422B",
        image: "images/drop001/FS-F4.jpg",
        gallery: [
          { src: "images/drop001/FS-F4.jpg", label: "Front", alt: "CLOUTLESS FS // 001 Bottle Green full sleeve tee front" },
          { src: "images/drop001/FS-B5.jpg", label: "Back", alt: "CLOUTLESS FS // 001 Bottle Green full sleeve tee back" },
        ],
      },
      {
        name: "Royal Blue",
        hex: "#293572",
        image: "images/drop001/FS-F5.jpg",
        gallery: [
          { src: "images/drop001/FS-F5.jpg", label: "Front", alt: "CLOUTLESS FS // 001 Royal Blue full sleeve tee front" },
        ],
      },
    ],
    image: "images/drop001/FS-F1.jpg",
    alt: "CLOUTLESS FS // 001 Full Sleeve Essential Tee in Jet Black",
    gallery: [
      { src: "images/drop001/FS-F1.jpg", label: "Front", alt: "CLOUTLESS FS // 001 Jet Black full sleeve tee front" },
      { src: "images/drop001/FS-B1.jpg", label: "Back", alt: "CLOUTLESS FS // 001 Jet Black full sleeve tee back" },
    ],
    shortDescription:
      "180 GSM bio-washed cotton full sleeve tee (MF31) with minimal 2.25\" Ø chest mark across 5 staple colourways. Return & exchange NOT available.",
    description:
      "Built on the Qikink MF31 Men's Full Sleeve T-Shirt blank — 180 GSM 100% Super Combed Cotton (Melange Heather Grey: 90% Cotton / 10% Melange), bio-washed and pre-shrunk with double-stitched seams, ribbed crew neck, and neck tape. Topped with a minimal 2.25\" × 2.25\" centered Ø chest emblem (DTF Print). Regular fit — check the MF31 size chart before buying. Important: Return and exchange are NOT available.",
    details: [
      "Blank: Qikink MF31 — Men's Full Sleeve T-Shirt",
      "Fabric: 180 GSM, 100% Super Combed Cotton (Heather Grey: 90% Cotton / 10% Melange)",
      "Build: Bio-washed, pre-shrunk, double-stitched seams, ribbed neck with neck tape",
      "Fit: Unisex Regular Fit",
      "Print: Minimal 2.25\" × 2.25\" centered Ø emblem (DTF Print)",
      "Available colors: Jet Black, Maroon, Heather Grey, Bottle Green, Royal Blue",
      "Sizes: S, M, L, XL, XXL — same price for all sizes",
      "Policy: Return and exchange are NOT available (Final Sale)",
    ],
    care:
      "Machine wash cold inside-out with like colours. Do not bleach or iron directly on the emblem. Line dry in shade. Return & exchange not available.",
  },
  {
    id: 7,
    sku: "JP-UH32",
    name: "CLOUTLESS JP // 001 — Katakana 400 GSM Hoodie",
    category: "hoodies",
    categoryLabel: "400 GSM Oversized Hoodie",
    badge: "Limited",
    price: 1149,
    compareAtPrice: 1499,
    color: "Matte Black",
    fit: "Oversized Boxy Hoodie Fit",
    printMethod: "DTF Print",
    material: "400 GSM • TriLayer Cotton-Poly Sandwich Fleece (90% Cotton, 10% Polyester)",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: [],
    inStock: true,
    sizePriceNote: "Same price for all sizes (S–XL) • 400 GSM Heavyweight",
    sizeChartKey: "hoodie-uh32",
    featured: true,
    tags: ["DROP-001", "400 GSM", "UH32"],
    colors: [
      {
        name: "Matte Black",
        hex: "#19191C",
        image: "images/drop001/JP-B1.jpg",
        gallery: [
          { src: "images/drop001/JP-B1.jpg", label: "Back", alt: "CLOUTLESS JP // 001 Matte Black 400 GSM hoodie back vertical Katakana graphic" },
          { src: "images/drop001/JP-F1.jpg", label: "Front", alt: "CLOUTLESS JP // 001 Matte Black 400 GSM hoodie front emblem" },
        ],
      },
    ],
    image: "images/drop001/JP-B1.jpg",
    alt: "CLOUTLESS JP // 001 Vertical Katakana 400 GSM Oversized Hoodie (back view)",
    gallery: [
      { src: "images/drop001/JP-B1.jpg", label: "Back", alt: "CLOUTLESS JP // 001 Matte Black 400 GSM hoodie back vertical Katakana graphic" },
      { src: "images/drop001/JP-F1.jpg", label: "Front", alt: "CLOUTLESS JP // 001 Matte Black 400 GSM hoodie front emblem" },
    ],
    shortDescription:
      "Heavyweight 400 GSM TriLayer oversized hoodie (UH32) with minimal front Ø mark & vertical Japanese Katakana back print. Return & exchange NOT available.",
    description:
      "Constructed on the Qikink UH32 TriLayer Comfort Oversized Hoodie — a serious 400 GSM Cotton-Poly Sandwich fleece (90% Combed Cotton, 10% Structural Polyester core) with a warm brushed interior and structured oversized drape. Styled with a crisp 2\" × 2\" front Ø emblem and a bold 8\" × 12\" vertical Katakana クラウトレス (Cloutless) back graphic (DTF Print). Important: Return and exchange are NOT available — please double-check the UH32 size chart before purchasing.",
    details: [
      "Blank: Qikink UH32 — TriLayer Comfort Oversized Hoodie",
      "Fabric: 400 GSM Cotton-Poly Sandwich Fleece (90% Combed Cotton / 10% Polyester)",
      "Interior: Soft brushed fleece lining with structured hood & kangaroo pocket",
      "Print: Front 2\" × 2\" Ø emblem + 8\" × 12\" vertical Katakana back print (DTF Print)",
      "Color: Matte Black",
      "Sizes: S, M, L, XL — same price for all sizes",
      "Policy: Return and exchange are NOT available (Final Sale)",
    ],
    care:
      "Cold gentle wash inside-out with mild detergent. Do not bleach, wring, or tumble dry high. Never iron directly over the DTF prints. Dry flat in shade. Return & exchange not available.",
  },
  {
    id: 8,
    sku: "ZP-UH38",
    name: "CLOUTLESS ZP // 001 — Full-Zip 400 GSM Hoodie",
    category: "hoodies",
    categoryLabel: "400 GSM Full-Zip Hoodie",
    badge: "Essential",
    price: 1099,
    compareAtPrice: 1399,
    color: "Matte Black",
    fit: "Relaxed Boxy Zip Fit",
    printMethod: "DTF Print",
    material: "400 GSM • TriLayer Cotton-Poly Brushed Fleece (90% Cotton, 10% Polyester)",
    sizes: ["S", "M", "L", "XL"],
    outOfStockSizes: [],
    inStock: true,
    sizePriceNote: "Same price for all sizes (S–XL) • Metal Zipper",
    sizeChartKey: "ziphoodie-uh38",
    featured: true,
    tags: ["DROP-001", "400 GSM", "UH38"],
    colors: [
      {
        name: "Matte Black",
        hex: "#19191C",
        image: "images/drop001/ZP-F1.jpg",
        gallery: [
          { src: "images/drop001/ZP-F1.jpg", label: "Front", alt: "CLOUTLESS ZP // 001 Matte Black full-zip 400 GSM hoodie front" },
          { src: "images/drop001/ZP-B1.jpg", label: "Back", alt: "CLOUTLESS ZP // 001 Matte Black full-zip 400 GSM hoodie back" },
        ],
      },
    ],
    image: "images/drop001/ZP-F1.jpg",
    alt: "CLOUTLESS ZP // 001 Full-Zip 400 GSM Heavyweight Hoodie in Matte Black",
    gallery: [
      { src: "images/drop001/ZP-F1.jpg", label: "Front", alt: "CLOUTLESS ZP // 001 Matte Black full-zip 400 GSM hoodie front" },
      { src: "images/drop001/ZP-B1.jpg", label: "Back", alt: "CLOUTLESS ZP // 001 Matte Black full-zip 400 GSM hoodie back" },
    ],
    shortDescription:
      "400 GSM TriLayer full-zip hoodie (UH38) with metal zipper and left-chest Ø + red accent mark. Return & exchange NOT available.",
    description:
      "Built on the Qikink UH38 TriLayer Zip Hoodie — heavyweight 400 GSM Cotton-Poly Sandwich brushed fleece (90% Cotton, 10% Polyester) paired with a sturdy full-length metal zipper, split kangaroo pockets, and structured hood. Features the clean 3\" × 3\" Ø + red bar left-chest DTF emblem with a stealth solid black back for effortless layering. Important: Return and exchange are NOT available — please verify your size from the UH38 chart before ordering.",
    details: [
      "Blank: Qikink UH38 — TriLayer Zip Hoodie",
      "Fabric: 400 GSM Cotton-Poly Sandwich Brushed Fleece (90% Cotton / 10% Polyester)",
      "Hardware: Full-length metal zipper + split kangaroo pocket",
      "Print: Left-chest 3\" × 3\" Ø + red accent emblem (DTF Print)",
      "Color: Matte Black",
      "Sizes: S, M, L, XL — same price for all sizes",
      "Policy: Return and exchange are NOT available (Final Sale)",
    ],
    care:
      "Zip closed before washing. Cold gentle wash inside-out with dark colours. Do not bleach or tumble dry. Iron inside-out away from print and metal zip. Return & exchange not available.",
  },
  {
    id: 9,
    sku: "DAD-BC33",
    name: "CLOUTLESS DAD // 001 — Signal Embroidered Cap",
    category: "caps",
    categoryLabel: "Embroidered Cap",
    badge: "Essential",
    price: 499,
    compareAtPrice: 649,
    color: "Matte Black",
    fit: "Structured Curved Brim • Free Size",
    printMethod: "Embroidery",
    material: "280 GSM • Cotton Drill Fabric",
    sizes: ["Free Size"],
    outOfStockSizes: [],
    inStock: true,
    sizePriceNote: "Adjustable Free Size • Raised White Embroidery",
    sizeChartKey: null,
    featured: true,
    tags: ["DROP-001", "EMBROIDERY", "BC33"],
    colors: [
      {
        name: "Matte Black",
        hex: "#161618",
        image: "images/drop001/DAD-F1.jpg",
        gallery: [
          { src: "images/drop001/DAD-F1.jpg", label: "Front", alt: "CLOUTLESS DAD // 001 Matte Black embroidered Ø baseball cap" },
        ],
      },
    ],
    image: "images/drop001/DAD-F1.jpg",
    alt: "CLOUTLESS DAD // 001 Signal Embroidered Baseball Cap in Matte Black",
    gallery: [
      { src: "images/drop001/DAD-F1.jpg", label: "Front", alt: "CLOUTLESS DAD // 001 Matte Black embroidered Ø baseball cap" },
    ],
    shortDescription:
      "280 GSM cotton drill classic baseball cap (BC33) with crisp raised white Ø embroidery. Return & exchange NOT available.",
    description:
      "Built on the Qikink BC33 Unisex Classic Baseball Cap — durable 280 GSM Cotton Drill fabric with a structured 6-panel crown, stitched eyelets, pre-curved brim, and adjustable back strap for all-day comfort. Finished with high-density white Ø embroidery centered on the front panel. Important: Return and exchange are NOT available — please review product details before purchasing.",
    details: [
      "Blank: Qikink BC33 — Unisex Classic Baseball Cap",
      "Fabric: 280 GSM Cotton Drill",
      "Branding: Raised white front Ø Embroidery",
      "Fit: Free Size (adjustable back strap — fits most heads)",
      "Color: Matte Black",
      "Policy: Return and exchange are NOT available (Final Sale)",
    ],
    care:
      "Spot clean gently with cold water and mild soap using a soft cloth. Do not machine wash, bleach, wring, or tumble dry. Reshape brim and air dry in shade. Return & exchange not available.",
  },
];

/* --------------------------------------------------------------------------
   CATEGORY LIST (Fallback / Display Reference)
   -------------------------------------------------------------------------- */
const DROP_CATEGORIES = [
  { label: "Oversized & Acid Wash Tees", note: "240 GSM UC61 & 260 GSM UT27" },
  { label: "Classic & Full Sleeve Tees", note: "180 GSM UC21 & MF31" },
  { label: "400 GSM Hoodies", note: "UH32 Pullover & UH38 Full-Zip" },
  { label: "Embroidered Caps", note: "280 GSM BC33 Cotton Drill" },
];

/* --------------------------------------------------------------------------
   FAQs (Realistic, Startup-Honest, No Returns / Exchanges)
   -------------------------------------------------------------------------- */
const FAQS = [
  {
    q: "Are there any returns or exchanges?",
    a: "No — we do NOT offer returns or exchanges. All DROP-001 orders are final sale. Please carefully check the exact size chart on every product page before placing your order.",
  },
  {
    q: "How do I place an order right now?",
    a: "Add your pieces, pick your exact colour and size, go to your Bag, fill in your delivery details, and tap 'Place Order on WhatsApp'. Your pre-filled Cash on Delivery (COD) order opens straight in WhatsApp for instant confirmation.",
  },
  {
    q: "Is UPI payment working?",
    a: "UPI is temporarily down right now and will start soon. Cash on Delivery (COD) is live and available on every DROP-001 order.",
  },
  {
    q: "What fabrics are used in DROP-001?",
    a: "Every blank is clearly listed on its product page: UC61 (240 GSM Acid Wash Cotton), UT27 (260 GSM TriLayer Terry), UC21 & MF31 (180 GSM Bio-Washed Cotton), UH32 & UH38 (400 GSM TriLayer Fleece Hoodies), and BC33 (280 GSM Cotton Drill Cap).",
  },
  {
    q: "Is the price the same for all sizes?",
    a: "Yes! Every size listed on a product (XS–XL, S–XL, or S–XXL depending on the blank) carries the exact same price.",
  },
  {
    q: "How much is shipping across India?",
    a: "Shipping is ₹79 on orders under ₹999, and FREE automatically on orders of ₹999 or above.",
  },
];
