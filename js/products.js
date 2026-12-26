/* ==========================================================================
   CLOUTLESS — STORE CONFIG, COUPONS & PRODUCT DATA
   --------------------------------------------------------------------------
   DEMO ITEMS REMOVED: `PRODUCTS` is empty until DROP 001 goes live.
   When you're ready to launch, just add your real items inside `PRODUCTS = []`
   and update the announcement/copy — the shop grid turns on automatically!
   ========================================================================== */

const STORE_CONFIG = {
  brandName: "Cloutless",
  tagline: "DROP 001 coming soon — T-shirts, oversized tees, hoodies & caps.",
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

  // UPI status: set to true when UPI payments go live
  upiEnabled: false,
  upiStatusTitle: "UPI Temporarily Down",
  upiStatusMessage:
    "UPI payments are down right now and will start soon. Orders can be placed using Cash on Delivery (COD) once Drop 001 goes live.",
  upiId: "cloutless@upi",
  upiPayeeName: "Cloutless",
  upiQrImage: "images/upi-qr-placeholder.svg",

  // Shipping & currency settings (Indian Rupees)
  currency: "₹",
  freeShippingThreshold: 999,
  shippingCharge: 79,

  // Top announcement bar text
  announcement: "DROP 001 COMING SOON — JOIN THE EARLY ACCESS LIST • LIMITED FIRST BATCH",

  // Pre-filled WhatsApp message for Drop 001 VIP waitlist leads
  vipWhatsAppMessage:
    "Hi Cloutless! Add me to the DROP 001 early access list. Send me the link as soon as it goes live.",
};

/* --------------------------------------------------------------------------
   UPCOMING DROP 001 CATEGORIES (Displayed while vault is locked)
   -------------------------------------------------------------------------- */
const DROP_CATEGORIES = [
  {
    id: "tshirts",
    label: "T-Shirts",
    note: "Clean everyday cuts — material details shared at launch.",
    status: "Locked",
  },
  {
    id: "oversized-tees",
    label: "Oversized Tees",
    note: "Boxy drop-shoulder silhouettes built for street layering.",
    status: "Locked",
  },
  {
    id: "hoodies",
    label: "Hoodies",
    note: "Pullover & zip-up layers dropping in limited quantities.",
    status: "Locked",
  },
  {
    id: "caps",
    label: "Caps",
    note: "Adjustable everyday streetwear caps to finish the fit.",
    status: "Locked",
  },
];

/* --------------------------------------------------------------------------
   COUPON CODES (Ready for checkout once Drop 001 opens)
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
   PRODUCT CATALOGUE — Intentionally empty until real DROP 001 items launch!
   Example entry when ready:
   {
     id: 1,
     name: "Your Real Product Name",
     category: "oversized-tees", // tshirts | oversized-tees | hoodies | caps
     categoryLabel: "Oversized T-Shirt",
     price: 899,
     compareAtPrice: 1199,
     badge: "Drop 001",
     color: "Black",
     fit: "Oversized Drop-Shoulder",
     material: "Exact fabric details here",
     sizes: ["S", "M", "L", "XL"],
     featured: true,
     inStock: true,
     image: "images/your-photo.jpg",
     alt: "Description of your real photo",
     shortDescription: "Short hook here.",
     description: "Full description here.",
     details: ["Point 1", "Point 2"],
     care: "Wash care here.",
     rating: 5,
     reviewCount: 0,
   }
   -------------------------------------------------------------------------- */
const PRODUCTS = [];

/* --------------------------------------------------------------------------
   REVIEWS — Empty pre-launch (real customer reviews will be added after Drop 001)
   -------------------------------------------------------------------------- */
const REVIEWS = [];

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
   FAQs (honest pre-launch startup policies)
   -------------------------------------------------------------------------- */
const FAQS = [
  {
    q: "When is DROP 001 launching?",
    a: "Very soon! We are finalizing our first small batch right now. Join the early-access list by email or ping us on WhatsApp (9313025584) so you get the private launch link before anyone else.",
  },
  {
    q: "What will be in DROP 001?",
    a: "We are keeping our first release focused on four core essentials: T-shirts, oversized T-shirts, hoodies, and caps. Exact material details will be listed individually on every product page once the drop opens.",
  },
  {
    q: "Do you offer returns or exchanges?",
    a: "No. As a lean early-stage startup, we do not have a return or exchange policy — all sales are final. Please check the size chart carefully before buying, or message us on WhatsApp (9313025584) for sizing help before ordering.",
  },
  {
    q: "Which payment methods will be accepted?",
    a: "Cash on Delivery (COD) will be open first when Drop 001 goes live. UPI payments are temporarily down right now and will start soon.",
  },
  {
    q: "How does dispatch work since you are a startup?",
    a: "Every order is packed, checked by hand, and dispatched directly by our founding startup team. Updates are shared personally on WhatsApp.",
  },
  {
    q: "Will there be early-access discounts or coupon codes?",
    a: "Yes — early-access members who join the Drop 001 list will get launch coupon codes first to use at checkout.",
  },
];
