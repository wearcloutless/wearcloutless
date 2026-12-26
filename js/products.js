/* ==========================================================================
   CLOUTLESS — STORE CONFIG, COUPONS & PRODUCT DATA
   --------------------------------------------------------------------------
   Edit this ONE file to update your store details, phone/WhatsApp, email,
   website, coupon codes, UPI status, products, materials, prices, and FAQs.
   No coding experience needed!
   ========================================================================== */

const STORE_CONFIG = {
  brandName: "Cloutless",
  tagline: "An independent Indian streetwear startup. T-shirts, oversized tees, hoodies & caps.",
  domain: "https://wearcloutless.in",
  displayDomain: "wearcloutless.in",

  // WhatsApp number in international format with NO "+" and NO spaces
  whatsappNumber: "919313025584",
  displayPhone: "+91 93130 25584",
  email: "wearcloutless@gmail.com",
  instagramHandle: "@cloutless.in",
  instagramUrl: "https://instagram.com/cloutless.in",
  studioDispatch: "Independent Startup — Packed & dispatched directly by our founding team (no big warehouse). Order updates sent on WhatsApp.",

  // UPI status: set to true when your UPI is back live!
  upiEnabled: false,
  upiStatusTitle: "UPI Temporarily Down",
  upiStatusMessage:
    "UPI payments are down right now and will start soon. Please place your order using Cash on Delivery (COD) for now.",
  upiId: "cloutless@upi", // Used once upiEnabled is switched to true
  upiPayeeName: "Cloutless",
  upiQrImage: "images/upi-qr-placeholder.svg",

  // Shipping & currency settings (Indian Rupees)
  currency: "₹",
  freeShippingThreshold: 999,
  shippingCharge: 79,

  // Top announcement bar text
  announcement: "DROP 01 LIVE — COD AVAILABLE (UPI COMING SOON) • NO RETURNS OR EXCHANGES, CHECK SIZE CHART",
};

/* --------------------------------------------------------------------------
   COUPON CODES (Add, edit, or delete coupons anytime)
   - type: "percent" (e.g. value: 10 = 10% off) OR "flat" (e.g. value: 100 = ₹100 off)
   - minOrder: minimum subtotal required to apply the coupon
   -------------------------------------------------------------------------- */
const COUPONS = {
  START10: {
    code: "START10",
    type: "percent",
    value: 10,
    minOrder: 0,
    label: "10% off startup launch offer",
  },
  CLOUT100: {
    code: "CLOUT100",
    type: "flat",
    value: 100,
    minOrder: 999,
    label: "₹100 off orders ₹999+",
  },
};

/* --------------------------------------------------------------------------
   PRODUCT CATALOGUE (T-Shirts, Oversized T-Shirts, Hoodies & Caps)
   NOTE: Each product has its own `material` and `details` fields below.
   Replace the placeholder material notes with the exact fabric for each item!
   -------------------------------------------------------------------------- */
const PRODUCTS = [
  {
    id: 1,
    name: "Static Noise Oversized Tee",
    category: "oversized-tees",
    categoryLabel: "Oversized T-Shirt",
    price: 899,
    compareAtPrice: 1299,
    badge: "Bestseller",
    color: "Washed Black",
    fit: "Oversized Drop-Shoulder",
    material: "Material details will be updated here for this piece.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    inStock: true,
    image: "images/tee-static.jpg",
    alt: "Cloutless Static Noise oversized washed black graphic t-shirt",
    shortDescription:
      "Washed black oversized drop-shoulder t-shirt with a distressed bone-white and subtle red chest graphic.",
    description:
      "Cut wide for a relaxed everyday street fit that pairs easily with cargos, jeans, or shorts. Please check the size chart carefully before ordering — all orders are final sale with no returns or exchanges.",
    details: [
      "Fit: Unisex oversized drop-shoulder",
      "Colour: Washed Black with distressed graphic print",
      "Material: Exact fabric & GSM details provided per product (edit in js/products.js)",
      "Policy: No returns or exchanges — check the size chart before buying",
    ],
    care: "Wash cold inside-out with like colours. Do not iron directly on print. Dry in shade.",
    rating: 4.9,
    reviewCount: 18,
  },
  {
    id: 2,
    name: "No Signal Regular Tee",
    category: "tshirts",
    categoryLabel: "T-Shirt",
    price: 849,
    compareAtPrice: 1199,
    badge: "New",
    color: "Bone White",
    fit: "Relaxed Boxy Fit",
    material: "Material details will be updated here for this piece.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    inStock: true,
    image: "images/tee-nosignal.jpg",
    alt: "Cloutless No Signal bone white graphic t-shirt",
    shortDescription:
      "Clean bone-white everyday t-shirt finished with a minimal black geometric chest emblem.",
    description:
      "Simple enough for daily wear, sharp enough to stand on its own. Double-check your measurements against the size chart before placing your order since there are no returns or exchanges.",
    details: [
      "Fit: Unisex relaxed everyday fit",
      "Colour: Bone White with minimal black chest emblem",
      "Material: Exact fabric & GSM details provided per product (edit in js/products.js)",
      "Policy: No returns or exchanges — check the size chart before buying",
    ],
    care: "Wash cold with similar light colours. Avoid harsh bleach. Dry in shade.",
    rating: 4.8,
    reviewCount: 12,
  },
  {
    id: 3,
    name: "Concrete Riot Oversized Tee",
    category: "oversized-tees",
    categoryLabel: "Oversized T-Shirt",
    price: 999,
    compareAtPrice: 1499,
    badge: "Limited",
    color: "Acid Charcoal",
    fit: "Oversized Drop-Shoulder",
    material: "Material details will be updated here for this piece.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: true,
    inStock: true,
    image: "images/tee-concrete.jpg",
    alt: "Cloutless Concrete Riot oversized charcoal acid-wash backprint t-shirt",
    shortDescription:
      "Charcoal acid-wash oversized t-shirt with a bold monochrome architecture backprint and red stamp.",
    description:
      "Our standout backprint piece from Drop 01, released in a small startup batch. Double-check your size before buying — we do not offer returns or exchanges.",
    details: [
      "Fit: Unisex oversized drop-shoulder",
      "Colour: Acid Charcoal with monochrome backprint",
      "Material: Exact fabric & GSM details provided per product (edit in js/products.js)",
      "Policy: No returns or exchanges — check the size chart before buying",
    ],
    care: "Cold gentle wash inside-out. Do not tumble dry. Iron inside-out on low heat.",
    rating: 4.9,
    reviewCount: 16,
  },
  {
    id: 4,
    name: "Zero Clout Pullover Hoodie",
    category: "hoodies",
    categoryLabel: "Hoodie",
    price: 1499,
    compareAtPrice: 2199,
    badge: "Bestseller",
    color: "Pitch Black",
    fit: "Relaxed Boxy Fit",
    material: "Material details will be updated here for this piece.",
    sizes: ["S", "M", "L", "XL"],
    featured: true,
    inStock: true,
    image: "images/hoodie-zero.jpg",
    alt: "Cloutless Zero Clout pitch black pullover hoodie",
    shortDescription:
      "Clean pitch-black drawstring-free pullover hoodie with a subtle white chest mark and front kangaroo pocket.",
    description:
      "Built clean without loud prints or dangling drawstrings so it layers easily with everything in your rotation. Please confirm your size using our hoodie size chart before ordering — final sale, no returns or exchanges.",
    details: [
      "Fit: Unisex relaxed boxy hoodie",
      "Colour: Pitch Black with small white chest mark",
      "Material: Exact fabric & GSM details provided per product (edit in js/products.js)",
      "Policy: No returns or exchanges — check the size chart before buying",
    ],
    care: "Machine wash cold inside-out. Do not bleach. Dry flat in shade.",
    rating: 4.9,
    reviewCount: 11,
  },
  {
    id: 5,
    name: "Subway Drift Zip Hoodie",
    category: "hoodies",
    categoryLabel: "Hoodie",
    price: 1449,
    compareAtPrice: 1999,
    badge: "New",
    color: "Washed Slate",
    fit: "Relaxed Drop-Shoulder",
    material: "Material details will be updated here for this piece.",
    sizes: ["S", "M", "L", "XL"],
    featured: false,
    inStock: true,
    image: "images/hoodie-subway.jpg",
    alt: "Cloutless Subway Drift washed slate full-zip hoodie",
    shortDescription:
      "Washed slate-grey full-zip hoodie with a clean metal zipper and easy layering silhouette.",
    description:
      "Easy everyday zip-up that pairs straight over tees and oversized fits. Please verify your measurements in the hoodie size chart prior to ordering — no returns or exchanges.",
    details: [
      "Fit: Unisex relaxed zip-up fit",
      "Colour: Washed Slate Grey with metal zipper",
      "Material: Exact fabric & GSM details provided per product (edit in js/products.js)",
      "Policy: No returns or exchanges — check the size chart before buying",
    ],
    care: "Zip up before washing cold inside-out. Hang dry away from direct sunlight.",
    rating: 4.7,
    reviewCount: 9,
  },
  {
    id: 6,
    name: "Raw Utility Cap",
    category: "caps",
    categoryLabel: "Cap",
    price: 799,
    compareAtPrice: 1099,
    badge: "Drop 01",
    color: "Jet Black",
    fit: "Adjustable 6-Panel • Free Size",
    material: "Material details will be updated here for this piece.",
    sizes: ["FREE"],
    featured: false,
    inStock: true,
    image: "images/cap-utility.jpg",
    alt: "Cloutless Raw Utility matte jet black 6-panel streetwear cap",
    shortDescription:
      "Matte jet-black washed 6-panel cap with subtle brim distress and a minimal white front stitch.",
    description:
      "Low-profile everyday cap with an adjustable back strap designed to fit most head sizes comfortably. Final sale — no returns or exchanges.",
    details: [
      "Fit: Free size, adjustable back strap",
      "Colour: Jet Black with white embroidered mark",
      "Material: Exact fabric details provided per product (edit in js/products.js)",
      "Policy: No returns or exchanges",
    ],
    care: "Spot clean gently with cold water and mild soap. Air dry in shade.",
    rating: 4.8,
    reviewCount: 10,
  },
  {
    id: 7,
    name: "Overcast Everyday Tee",
    category: "tshirts",
    categoryLabel: "T-Shirt",
    price: 949,
    compareAtPrice: 1349,
    badge: "Essential",
    color: "Deep Ash",
    fit: "Relaxed Everyday Fit",
    material: "Material details will be updated here for this piece.",
    sizes: ["S", "M", "L", "XL", "XXL"],
    featured: false,
    inStock: true,
    image: "images/tee-overcast.jpg",
    alt: "Cloutless Overcast deep ash plain everyday t-shirt",
    shortDescription:
      "Minimal blank t-shirt in faded deep ash — zero prints, clean seams, built for daily rotation.",
    description:
      "For days when you want zero graphics and a clean, muted shade. Check the size chart before placing your order — no returns or exchanges are offered.",
    details: [
      "Fit: Unisex relaxed everyday fit",
      "Colour: Deep Ash (blank, no front print)",
      "Material: Exact fabric & GSM details provided per product (edit in js/products.js)",
      "Policy: No returns or exchanges — check the size chart before buying",
    ],
    care: "Machine wash cold inside-out with darks. Line dry in shade.",
    rating: 4.8,
    reviewCount: 14,
  },
];

/* --------------------------------------------------------------------------
   EARLY FEEDBACK (placeholder — swap with real customer messages as orders land)
   -------------------------------------------------------------------------- */
const REVIEWS = [
  {
    name: "Aarav K.",
    city: "Sample Feedback",
    product: "Static Noise Oversized Tee",
    rating: 5,
    quote:
      "Clean graphic and the washed black shade matches the photos. Checked the size chart first and M fit exactly how I wanted.",
  },
  {
    name: "Riya S.",
    city: "Sample Feedback",
    product: "Zero Clout Pullover Hoodie",
    rating: 5,
    quote:
      "Love the clean no-drawstring look. Ordered via COD on WhatsApp and got direct updates from the team.",
  },
  {
    name: "Kabir M.",
    city: "Sample Feedback",
    product: "Concrete Riot Oversized Tee",
    rating: 5,
    quote:
      "The backprint hits hard without feeling over-the-top. Simple, straightforward ordering process for a new startup.",
  },
  {
    name: "Neha D.",
    city: "Sample Feedback",
    product: "Raw Utility Cap",
    rating: 5,
    quote:
      "Matte black finish goes with every outfit. Really glad I asked about sizing on WhatsApp before placing the order.",
  },
];

/* --------------------------------------------------------------------------
   SIZE CHART (measurements in inches — verify before buying!)
   -------------------------------------------------------------------------- */
const SIZE_CHART = {
  tshirts: {
    title: "T-Shirt Size Chart (Inches)",
    note: "Measure a t-shirt you already like flat on a table and compare below. No returns or exchanges — please pick your size carefully.",
    rows: [
      { size: "S", chest: "40", length: "26.5", shoulder: "19.5" },
      { size: "M", chest: "42", length: "27.5", shoulder: "20.5" },
      { size: "L", chest: "44", length: "28.5", shoulder: "21.5" },
      { size: "XL", chest: "46", length: "29.5", shoulder: "22.5" },
      { size: "XXL", chest: "48", length: "30.5", shoulder: "23.5" },
    ],
  },
  "oversized-tees": {
    title: "Oversized Tee Size Chart (Inches)",
    note: "Boxy drop-shoulder cut. Check your measurements carefully before buying — we do not offer returns or exchanges.",
    rows: [
      { size: "S", chest: "42", length: "27.5", shoulder: "21.0" },
      { size: "M", chest: "44", length: "28.5", shoulder: "22.0" },
      { size: "L", chest: "46", length: "29.5", shoulder: "23.0" },
      { size: "XL", chest: "48", length: "30.5", shoulder: "24.0" },
      { size: "XXL", chest: "50", length: "31.5", shoulder: "25.0" },
    ],
  },
  hoodies: {
    title: "Hoodie Size Chart (Inches)",
    note: "Relaxed boxy hoodie cut. Check your measurements carefully before buying — we do not offer returns or exchanges.",
    rows: [
      { size: "S", chest: "44", length: "26.5", shoulder: "22.0" },
      { size: "M", chest: "46", length: "27.5", shoulder: "23.0" },
      { size: "L", chest: "48", length: "28.5", shoulder: "24.0" },
      { size: "XL", chest: "50", length: "29.5", shoulder: "25.0" },
    ],
  },
};

/* --------------------------------------------------------------------------
   FAQs (honest startup policies — NO returns/exchanges, COD active, UPI soon)
   -------------------------------------------------------------------------- */
const FAQS = [
  {
    q: "Do you offer returns or exchanges?",
    a: "No. As a lean early-stage startup, we do not have a return or exchange policy right now — all sales are final. Please check the size chart carefully before ordering, or message us on WhatsApp (9313025584) if you want help choosing your size before you buy.",
  },
  {
    q: "Is UPI available right now?",
    a: "UPI is temporarily down right now and will be back live soon. For the moment, please place your order using Cash on Delivery (COD) via our WhatsApp checkout.",
  },
  {
    q: "Where can I see the exact material of each product?",
    a: "We don't use one single fabric across every piece. Specific material details are listed individually under each product page below the description (and we're actively keeping each item updated).",
  },
  {
    q: "What products do you currently sell?",
    a: "Right now we are keeping things focused with four core categories: regular T-shirts, oversized T-shirts, hoodies, and caps.",
  },
  {
    q: "How does dispatch work since you are a startup?",
    a: "Every order is packed, checked by hand, and dispatched directly by our founding startup team. Because we aren't a massive warehouse yet, we confirm your order and share shipping updates personally on WhatsApp.",
  },
  {
    q: "Do you have coupon codes?",
    a: "Yes! You can apply a coupon code directly in your bag/checkout section before placing your order on WhatsApp. The discount will be calculated automatically and included in your order message.",
  },
];
