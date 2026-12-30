/* ==========================================================================
   CLOUTLESS — STORE CONFIG, COUPONS & LIVE DROP 001 PRODUCT CATALOGUE
   --------------------------------------------------------------------------
   HOW TO RE-OPEN ORDERS LATER:
   1. Set `ordersPaused: false` below.
   2. On each product you want to sell, set `inStock: true` and remove
      available sizes from `outOfStockSizes: []` (any size left inside
      `outOfStockSizes` automatically gets a red cross on the website!).
   ========================================================================== */

const STORE_CONFIG = {
  brandName: "Cloutless",
  tagline: "Anti-hype Indian streetwear — DROP 001 live now.",
  domain: "https://wearcloutless.in",
  displayDomain: "wearcloutless.in",

  // WhatsApp number in international format with NO "+" and NO spaces
  whatsappNumber: "919313025584",
  displayPhone: "+91 93130 25584",
  email: "wearcloutless@gmail.com",
  instagramHandle: "@cloutless.in",
  instagramUrl: "https://instagram.com/cloutless.in",
  studioDispatch:
    "Independent Startup — Packed & dispatched directly by our founding team (no big warehouse). Order updates sent on WhatsApp.",

  // ORDERS PAUSED SWITCH — flip to `false` when ready to accept orders!
  ordersPaused: true,
  pauseTitle: "Orders Paused — Temporarily Out of Stock",
  pauseMessage:
    "DROP 001 is live to browse, but all items are currently Out of Stock while we pause orders for a few days. Tap WhatsApp to get pinged first when stock reopens.",

  // UPI status: set to true when UPI payments go live
  upiEnabled: false,
  upiStatusTitle: "UPI Temporarily Down",
  upiStatusMessage:
    "UPI payments are down right now and will start soon. Cash on Delivery (COD) will be used once orders reopen.",
  upiId: "cloutless@upi",
  upiPayeeName: "Cloutless",
  upiQrImage: "images/upi-qr-placeholder.svg",

  // Shipping & currency settings (Indian Rupees)
  currency: "₹",
  freeShippingThreshold: 999,
  shippingCharge: 79,

  // Top announcement bar text
  announcement:
    "DROP 001 LIVE — ALL ITEMS TEMPORARILY OUT OF STOCK (ORDERS PAUSED FOR A FEW DAYS) • NO RETURNS OR EXCHANGES",

  // Pre-filled WhatsApp message for restock notifications
  vipWhatsAppMessage:
    "Hi Cloutless! Please notify me on WhatsApp as soon as DROP 001 comes back in stock.",
};

/* --------------------------------------------------------------------------
   SITE LOCK OVERLAY (Dismissible Drop 001 Rebuild Countdown)
   --------------------------------------------------------------------------
   - Everything behind this popup (products, pages, cart, size charts) stays
     100% untouched. Visitors can close it via the X button, backdrop click,
     Escape key, or "Continue to Site" button (remembered for the session).
   - To REMOVE this popup completely later, set `enabled: true` to `false`
     and push to GitHub.
   - Target timestamp uses explicit +05:30 offset (exact India Standard Time)
     and automatically syncs to authoritative HTTP server Date header.
   -------------------------------------------------------------------------- */
const SITE_LOCK = {
  enabled: true,
  dismissible: true,
  targetIso: "2027-01-01T00:00:00+05:30",
  badge: "Rebuilding Drop 001",
  titleLine1: "Something Bigger",
  titleLine2: "Is Coming.",
  subtitle:
    "We are recreating DROP 001 from the ground up to bring you something louder and sharper. Browse the current lineup while we prepare the next drop.",
  arriveHighlight: "New Collection Arrives",
  arriveMeta: "01 Jan 2027 • 12:00 AM IST",
  arrivedTitleLine1: "New Collection",
  arrivedTitleLine2: "Arrives.",
  arrivedSubtitle:
    "The countdown to 01 January 2027 IST is complete. Final checks are underway — follow WhatsApp and Instagram for the live unlock.",
  whatsappLabel: "WhatsApp Updates",
  whatsappMessage:
    "Hi Cloutless! Please notify me on WhatsApp as soon as the rebuilt DROP 001 goes live on 1 January 2027.",
  instagramLabel: "Follow @cloutless.in",
  dismissLabel: "Close & Browse Website →",
  footerNote: "wearcloutless.in • No noise. Just Drop 001.",
};

/* --------------------------------------------------------------------------
   COUPON CODES — Currently EMPTY to protect your ₹39–₹48 profit margin!
   To enable a coupon later, uncomment and edit the example below:
   -------------------------------------------------------------------------- */
const COUPONS = {
  // EXAMPLE:
  // DROP5: {
  //   code: "DROP5",
  //   type: "percent",
  //   value: 5,
  //   minOrder: 1000,
  //   label: "5% off orders ₹1,000+",
  // },
};

/* --------------------------------------------------------------------------
   SIZE CHARTS — Exact Qikink measurements + your uploaded chart images
   (Values copied verbatim from pro-1.webp ... pro-5.webp)
   -------------------------------------------------------------------------- */
const SIZE_CHARTS = {
  "acidwash-uc61": {
    title: "Acid Washed Oversized Tee Size Chart",
    image: "images/sizecharts/size-acidwash-uc61.jpg",
    imageAlt: "Acid Washed Oversized Tee size chart in inches (XS to 2XL)",
    headers: ["Size", "Chest", "Length"],
    note: "All measurements are in inches. Same price across XS, S, M, L, and XL. No returns or exchanges — check carefully before buying.",
    rows: [
      ["XS", "39", "27"],
      ["S", "41", "28"],
      ["M", "43", "29"],
      ["L", "45", "30"],
      ["XL", "47", "31"],
      ["2XL*", "49", "32"],
    ],
  },
  "oversized-uc22": {
    title: "Oversized Classic T-Shirt Size Chart",
    image: "images/sizecharts/size-oversized-uc22.jpg",
    imageAlt: "Oversized Classic T-Shirt size chart in inches (XS to 2XL)",
    headers: ["Size", "Chest", "Length"],
    note: "All measurements are in inches. Same price across XS, S, M, L, and XL. No returns or exchanges — check carefully before buying.",
    rows: [
      ["XS", "40", "27"],
      ["S", "42", "28"],
      ["M", "44", "29"],
      ["L", "46", "30"],
      ["XL", "48", "31"],
      ["2XL*", "50", "32"],
    ],
  },
  "terry-ut27": {
    title: "TriLayer Terry Oversized Tee Size Chart",
    image: "images/sizecharts/size-terry-ut27.jpg",
    imageAlt: "TriLayer Terry Oversized Tee size chart in inches (XS to 3XL)",
    headers: ["Size", "Chest", "Length", "Shoulder"],
    note: "All measurements are in inches. Same price across XS, S, M, L, and XL. No returns or exchanges — check carefully before buying.",
    rows: [
      ["XS", "40", "27", "18"],
      ["S", "42", "28", "19"],
      ["M", "44", "29", "20"],
      ["L", "46", "30", "21"],
      ["XL", "48", "31", "22"],
      ["2XL*", "50", "32", "23"],
      ["3XL*", "52", "33", "24"],
    ],
  },
  "ziphoodie-uh38": {
    title: "TriLayer Zip Hoodie Size Chart",
    image: "images/sizecharts/size-ziphoodie-uh38.jpg",
    imageAlt: "TriLayer Zip Hoodie size chart in inches (S to 3XL)",
    headers: ["Size", "Chest", "Length"],
    note: "All measurements are in inches. Listed sizing for this hoodie blank starts at S (reference chart S–3XL). No returns or exchanges — check carefully before buying.",
    rows: [
      ["S", "40", "26"],
      ["M", "42", "27"],
      ["L", "44", "28"],
      ["XL", "46", "29"],
      ["2XL*", "48", "30"],
      ["3XL*", "50", "31"],
    ],
  },
  "hoodie-uh32": {
    title: "TriLayer Comfort Oversized Hoodie Size Chart",
    image: "images/sizecharts/size-hoodie-uh32.jpg",
    imageAlt: "TriLayer Comfort Oversized Hoodie size chart in inches (S to 3XL)",
    headers: ["Size", "Chest", "Length"],
    note: "All measurements are in inches. Listed sizing for this hoodie blank starts at S (reference chart S–3XL). No returns or exchanges — check carefully before buying.",
    rows: [
      ["S", "40", "27"],
      ["M", "42", "28"],
      ["L", "44", "29"],
      ["XL", "46", "30"],
      ["2XL*", "48", "31"],
      ["3XL*", "50", "32"],
    ],
  },
};

/* --------------------------------------------------------------------------
   CLOUTLESS // DROP 001 — LIVE PRODUCT CATALOGUE (6 PIECES)
   Currently all marked `inStock: false` (orders paused for a few days).
   To turn any product/size back ON later: set `inStock: true` and remove
   the available sizes from `outOfStockSizes`.
   -------------------------------------------------------------------------- */
const PRODUCTS = [
  {
    id: 1,
    sku: "UC61",
    tags: ["DROP_001"],
    name: "CLOUTLESS Overpass // 001 Acid Wash Oversized Tee",
    category: "oversized-tees",
    categoryLabel: "Acid Wash Oversized Tee",
    price: 799,
    compareAtPrice: 1299,
    badge: "Out of Stock",
    color: "Washed Black / Charcoal",
    fit: "Unisex Oversized Drop-Shoulder Fit",
    printMethod: "DTG Print",
    material: "240 GSM, 100% Super-Combed Acid-Washed Cotton",
    sizes: ["XS", "S", "M", "L", "XL"],
    outOfStockSizes: ["XS", "S", "M", "L", "XL"],
    sizePriceNote: "Same price for all sizes (XS–XL)",
    sizeChartKey: "acidwash-uc61",
    featured: true,
    inStock: false,
    image: "images/drop001/overpass-back.jpg",
    gallery: [
      {
        src: "images/drop001/overpass-back.jpg",
        label: "Back",
        alt: "CLOUTLESS Overpass // 001 Acid Wash Oversized Tee back view with brutalist overpass DTG print",
      },
      {
        src: "images/drop001/overpass-front.jpg",
        label: "Front",
        alt: "CLOUTLESS Overpass // 001 Acid Wash Oversized Tee front view with minimal slashed zero chest mark",
      },
    ],
    alt: "CLOUTLESS Overpass // 001 Acid Wash Oversized Tee back view",
    shortDescription:
      "Built for late-night runs and concrete streets. Vintage charcoal acid-wash finish paired with our brutalist overpass backprint and minimal front Ø mark.",
    description:
      "Built for late-night runs and concrete streets. The Overpass // 001 Tee features a vintage charcoal acid-wash finish paired with our signature brutalist overpass artwork and crimson grid accents across the back, printed using high-detail DTG printing.",
    details: [
      "Tags: DROP_001",
      "Fabric: 240 GSM, 100% Super-Combed Acid-Washed Cotton",
      "Fit: Unisex Oversized Drop-Shoulder Fit",
      "Printing: DTG Print (Front minimal Ø mark + Back overpass artwork)",
      "Sizes: XS, S, M, L, XL — same price for all sizes",
      "Note: Slight natural tonal variation on each unit due to authentic acid washing",
    ],
    care: "Machine wash cold inside-out with mild detergent. Do not bleach. Do not iron directly on print. Line dry in shade.",
    rating: 0,
    reviewCount: 0,
  },
  {
    id: 2,
    sku: "UC22",
    tags: ["DROP_001"],
    name: "CLOUTLESS Static Slash Oversized Tee — Jet Black",
    category: "oversized-tees",
    categoryLabel: "Oversized Tee",
    price: 489,
    compareAtPrice: 799,
    badge: "Out of Stock",
    color: "Matte Jet Black",
    fit: "Unisex Boxy Oversized Drop-Shoulder Fit",
    printMethod: "DTG Print",
    material: "240 GSM, 100% Super-Combed Bio-Washed Cotton (Pre-Shrunk)",
    sizes: ["XS", "S", "M", "L", "XL"],
    outOfStockSizes: ["XS", "S", "M", "L", "XL"],
    sizePriceNote: "Same price for all sizes (XS–XL)",
    sizeChartKey: "oversized-uc22",
    featured: true,
    inStock: false,
    image: "images/drop001/tstatic-front.jpg",
    gallery: [
      {
        src: "images/drop001/tstatic-front.jpg",
        label: "Front",
        alt: "CLOUTLESS Static Slash Oversized Tee in matte jet black front view with red-slashed CLOUTLESS DTG print",
      },
      {
        src: "images/drop001/tstatic-back.jpg",
        label: "Back",
        alt: "CLOUTLESS Static Slash Oversized Tee in matte jet black clean plain back view",
      },
    ],
    alt: "CLOUTLESS Static Slash Oversized Tee — Jet Black front view",
    shortDescription:
      "Zero noise, pure statement. Matte jet-black oversized tee featuring distressed bone-white CLOUTLESS typography sliced by sharp crimson streaks across the chest.",
    description:
      "Zero noise, pure statement. The Static Slash Oversized Tee pairs a heavy matte jet-black base with distressed bone-white CLOUTLESS typography sliced by sharp crimson streaks across the chest, finished with crisp DTG printing.",
    details: [
      "Tags: DROP_001",
      "Fabric: 240 GSM, 100% Super-Combed Bio-Washed Cotton (Pre-Shrunk)",
      "Fit: Unisex Boxy Oversized Drop-Shoulder Fit",
      "Printing: DTG Print (Center chest CLOUTLESS · Zero Noise · Drop 001)",
      "Sizes: XS, S, M, L, XL — same price for all sizes",
    ],
    care: "Machine wash cold inside-out with similar dark colours. Do not bleach or tumble dry. Iron inside-out on low heat.",
    rating: 0,
    reviewCount: 0,
  },
  {
    id: 3,
    sku: "UT27",
    tags: ["DROP_001"],
    name: "CLOUTLESS Null Sign // 01 Heavyweight Oversized Tee — Ecru",
    category: "oversized-tees",
    categoryLabel: "Oversized Tee",
    price: 549,
    compareAtPrice: 899,
    badge: "Out of Stock",
    color: "Ecru / Off-White",
    fit: "Unisex Boxy Oversized Fit",
    printMethod: "DTG Print",
    material: "260 GSM TriLayer Sandwich French Terry (90% Cotton / 10% Polyester)",
    sizes: ["XS", "S", "M", "L", "XL"],
    outOfStockSizes: ["XS", "S", "M", "L", "XL"],
    sizePriceNote: "Same price for all sizes (XS–XL)",
    sizeChartKey: "terry-ut27",
    featured: true,
    inStock: false,
    image: "images/drop001/null-front.jpg",
    gallery: [
      {
        src: "images/drop001/null-front.jpg",
        label: "Front",
        alt: "CLOUTLESS Null Sign // 01 Ecru Oversized Tee front view with matte black slashed zero chest DTG print",
      },
      {
        src: "images/drop001/null-back.jpg",
        label: "Back",
        alt: "CLOUTLESS Null Sign // 01 Ecru Oversized Tee clean plain back view",
      },
    ],
    alt: "CLOUTLESS Null Sign // 01 Heavyweight Oversized Tee — Ecru front view",
    shortDescription:
      "Minimal, structured, and built to hold its drape. Warm ecru off-white French Terry tee with our clean Ø emblem and CLTS // 01 mark.",
    description:
      "Minimal, structured, and built to hold its drape. The Null Sign // 01 Tee comes in warm ecru off-white TriLayer French Terry finished with our clean matte black Ø emblem and CLTS // 01 DTG chest print.",
    details: [
      "Tags: DROP_001",
      "Fabric: 260 GSM TriLayer Sandwich French Terry (90% Cotton / 10% Polyester)",
      "Fit: Unisex Boxy Oversized Fit",
      "Printing: DTG Print (Minimal Ø + CLTS // 01 chest mark)",
      "Sizes: XS, S, M, L, XL — same price for all sizes",
    ],
    care: "Gentle cold wash inside-out with light colours. Do not bleach. Dry flat or hang in shade.",
    rating: 0,
    reviewCount: 0,
  },
  {
    id: 4,
    sku: "UH38",
    tags: ["DROP_001"],
    name: "CLOUTLESS Subway Zero Full-Zip Heavyweight Hoodie — Black",
    category: "hoodies",
    categoryLabel: "Zip Hoodie",
    price: 1049,
    compareAtPrice: 1699,
    badge: "Out of Stock",
    color: "Matte Black",
    fit: "Unisex Relaxed Boxy Zip-Up Fit",
    printMethod: "DTG Print",
    material: "400 GSM TriLayer Brushed Fleece (90% Cotton / 10% Polyester, Pre-Shrunk & Bio-Washed)",
    sizes: ["XS", "S", "M", "L", "XL"],
    outOfStockSizes: ["XS", "S", "M", "L", "XL"],
    sizePriceNote: "Same price for all sizes (XS–XL)",
    sizeChartKey: "ziphoodie-uh38",
    featured: true,
    inStock: false,
    image: "images/drop001/zipper-front.jpg",
    gallery: [
      {
        src: "images/drop001/zipper-front.jpg",
        label: "Front",
        alt: "CLOUTLESS Subway Zero Full-Zip Heavyweight Black Hoodie front view with metal zipper and left-chest DTG mark",
      },
      {
        src: "images/drop001/zipper-back.jpg",
        label: "Back",
        alt: "CLOUTLESS Subway Zero Full-Zip Heavyweight Black Hoodie clean plain back view",
      },
    ],
    alt: "CLOUTLESS Subway Zero Full-Zip Heavyweight Hoodie — Black front view",
    shortDescription:
      "Heavy winter layering with zero clutter. Cut from 400 GSM brushed fleece with a smooth metal zipper, structured hood, and minimal left-chest Ø + CLTS // 01 mark.",
    description:
      "Heavy winter layering with zero clutter. The Subway Zero Zip Hoodie is cut from thick 400 GSM brushed fleece with a smooth metal zipper, ribbed hem and cuffs, structured hood, and crisp DTG left-chest Ø emblem with crimson bar and CLTS // 01.",
    details: [
      "Tags: DROP_001",
      "Fabric: 400 GSM TriLayer Brushed Fleece (90% Cotton / 10% Polyester, Pre-Shrunk & Bio-Washed)",
      "Fit: Unisex Relaxed Boxy Zip-Up Fit with Metal Zipper & Ribbed Hem/Cuffs",
      "Printing: DTG Print (Left-chest Ø emblem with crimson bar & CLTS // 01)",
      "Sizes: XS, S, M, L, XL — same price for all sizes (reference size chart starts at S)",
    ],
    care: "Zip up before washing cold inside-out. Do not bleach. Reshape while damp and dry flat in shade.",
    rating: 0,
    reviewCount: 0,
  },
  {
    id: 5,
    sku: "UH32",
    tags: ["DROP_001"],
    name: "CLOUTLESS Full Static 400 GSM Oversized Hoodie — Black",
    category: "hoodies",
    categoryLabel: "Pullover Hoodie",
    price: 1100,
    compareAtPrice: 1799,
    badge: "Out of Stock",
    color: "Matte Jet Black",
    fit: "Unisex Oversized Drop-Shoulder Pullover Fit",
    printMethod: "DTG Print",
    material: "400 GSM TriLayer Cotton-Poly Sandwich Fleece (Pre-Shrunk & Bio-Washed)",
    sizes: ["XS", "S", "M", "L", "XL"],
    outOfStockSizes: ["XS", "S", "M", "L", "XL"],
    sizePriceNote: "Same price for all sizes (XS–XL)",
    sizeChartKey: "hoodie-uh32",
    featured: true,
    inStock: false,
    image: "images/drop001/static-back.jpg",
    gallery: [
      {
        src: "images/drop001/static-back.jpg",
        label: "Back",
        alt: "CLOUTLESS Full Static 400 GSM Black Oversized Hoodie back view with ZERO NOISE FULL STATIC DTG print and red barcode",
      },
      {
        src: "images/drop001/static-front.jpg",
        label: "Front",
        alt: "CLOUTLESS Full Static 400 GSM Black Oversized Hoodie front view with minimal slashed zero chest mark",
      },
    ],
    alt: "CLOUTLESS Full Static 400 GSM Oversized Hoodie — Black back view",
    shortDescription:
      "Built heavy for cold nights and clean street layering. Structured double-layer hood, roomy kangaroo pocket, minimal front Ø mark, and signature ZERO NOISE / FULL STATIC backprint.",
    description:
      "Built heavy for cold nights and clean street layering. The Full Static Pullover Hoodie drops with a structured double-layer hood, roomy kangaroo pocket, minimal front Ø mark, and crisp DTG back graphic featuring the Ø crosshair, ZERO NOISE / FULL STATIC typography, and crimson barcode.",
    details: [
      "Tags: DROP_001",
      "Fabric: 400 GSM TriLayer Cotton-Poly Sandwich Fleece (Pre-Shrunk & Bio-Washed)",
      "Fit: Unisex Oversized Drop-Shoulder Pullover Fit",
      "Printing: DTG Print (Minimal front Ø mark + Bold back ZERO NOISE / FULL STATIC graphic)",
      "Sizes: XS, S, M, L, XL — same price for all sizes (reference size chart starts at S)",
    ],
    care: "Machine wash cold inside-out. Do not bleach. Do not iron directly on print. Dry flat in shade.",
    rating: 0,
    reviewCount: 0,
  },
  {
    id: 6,
    sku: "BC33",
    tags: ["DROP_001"],
    name: "CLOUTLESS Signal Ø Classic Cap — Matte Black",
    category: "caps",
    categoryLabel: "Cap",
    price: 469,
    compareAtPrice: 749,
    badge: "Out of Stock",
    color: "Matte Black",
    fit: "Unisex Adjustable Free Size",
    printMethod: "Embroidery",
    material: "280 GSM Cotton Drill (BC33) / Textured Ottoman Fabric (BC50)",
    sizes: ["FREE"],
    outOfStockSizes: ["FREE"],
    sizePriceNote: "One size fits most (adjustable strap)",
    sizeChartKey: null,
    featured: true,
    inStock: false,
    image: "images/drop001/cap-front.jpg",
    gallery: [
      {
        src: "images/drop001/cap-front.jpg",
        label: "Front",
        alt: "CLOUTLESS Signal Ø Classic Matte Black Cap front view with bone-white embroidered slashed zero logo",
      },
    ],
    alt: "CLOUTLESS Signal Ø Classic Cap — Matte Black front view",
    shortDescription:
      "Clean finishing piece for any fit. Structured matte black crown, curved visor, and crisp bone-white Ø embroidery on the front panel.",
    description:
      "Clean finishing piece for any fit. The Signal Cap features a structured matte black crown, smooth curved visor, clean blank sides, and crisp bone-white Ø embroidery across the front panel.",
    details: [
      "Tags: DROP_001",
      "Fabric: 280 GSM Cotton Drill (BC33) / Textured Ottoman Fabric (BC50)",
      "Fit: Unisex Adjustable Free Size (One Size Fits Most)",
      "Branding: Front-panel bone-white Ø Embroidery",
    ],
    care: "Spot clean gently with cold water and mild soap. Do not machine wash or wring. Air dry in shade.",
    rating: 0,
    reviewCount: 0,
  },
];

/* --------------------------------------------------------------------------
   REVIEWS — Empty until real customer reviews arrive after orders open
   -------------------------------------------------------------------------- */
const REVIEWS = [];

/* --------------------------------------------------------------------------
   FAQs (honest startup policies — DROP 001 live, orders paused / out of stock)
   -------------------------------------------------------------------------- */
const FAQS = [
  {
    q: "Why are all DROP 001 items showing Out of Stock?",
    a: "We have paused orders for a few days while finalizing our launch setup. All 6 DROP 001 pieces and exact size charts are live so you can browse and pick your fit — tap WhatsApp (9313025584) to get notified first when orders open.",
  },
  {
    q: "How are the T-shirts, hoodies, and cap printed?",
    a: "All T-shirts and hoodies use crisp DTG (Direct-to-Garment) printing sized for the best visual quality on each garment. The Signal Ø Classic Cap uses raised front-panel embroidery.",
  },
  {
    q: "Are prices the same for all sizes (XS–XL)?",
    a: "Yes! Every T-shirt and hoodie is the exact same price across XS, S, M, L, and XL. Any unavailable size will appear crossed out.",
  },
  {
    q: "Do you offer returns or exchanges?",
    a: "No. All sales are final with no return or exchange policy. Please check the exact size chart uploaded on each product page before ordering, or WhatsApp us (9313025584) if you want help choosing your fit.",
  },
  {
    q: "Which payment methods will be available when orders reopen?",
    a: "Cash on Delivery (COD) will be open first once orders resume. UPI payments are temporarily down right now and will start soon.",
  },
  {
    q: "How does dispatch work since you are a startup?",
    a: "Every order is handled personally by our founding startup team with direct updates sent over WhatsApp.",
  },
];
