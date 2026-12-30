/* ==========================================================================
   CLOUTLESS — STORE CONFIG, COUPONS, SIZE CHARTS & PRODUCT CATALOG
   --------------------------------------------------------------------------
   Plain JS data file. Zero build step required.

   HOW TO ADD A NEW PRODUCT:
   1. Place product photos inside `images/products/` (recommended 3:4 portrait,
      e.g. 900x1200 JPG/WebP).
   2. Copy the commented template object inside `PRODUCTS` below.
   3. Fill in your exact details (id, sku, slug, name, category, price, etc.).
   4. Save and push to GitHub. Homepage, shop, search, product page, bag
      drawer, and checkout all update automatically.
   ========================================================================== */

const STORE_CONFIG = {
  brandName: "Cloutless",
  domain: "https://wearcloutless.in",
  displayDomain: "wearcloutless.in",

  // WhatsApp number in international format (no "+", no spaces)
  whatsappNumber: "919313025584",
  displayPhone: "+91 93130 25584",
  email: "wearcloutless@gmail.com",
  instagramHandle: "@wearcloutless.in",
  instagramUrl: "https://www.instagram.com/wearcloutless.in/",

  // Currency & shipping rules (INR)
  currency: "₹",
  freeShippingThreshold: 1199,
  shippingCharge: 79,

  // Slim top bar text (keep understated)
  announcement: "FREE SHIPPING ₹1,199+ · PAN-INDIA COD",

  // Payment toggle: keep `false` for COD-only; flip to `true` when UPI is live
  upiEnabled: false,
  upiId: "",
  upiPayeeName: "Cloutless",
  upiQrImage: "images/upi-qr-placeholder.svg",

  // Default pre-filled WhatsApp inquiry message
  defaultWhatsAppMessage:
    "Hi Cloutless, I would like updates on the next drop / sizing help.",
};

/* --------------------------------------------------------------------------
   OPTIONAL COUPON CODES
   --------------------------------------------------------------------------
   Leave empty `{}` for no active codes. Example:
   const COUPONS = {
     CLOUT10: {
       code: "CLOUT10",
       type: "percent", // "percent" or "flat"
       value: 10,
       minOrder: 1500,
       label: "10% off orders ₹1,500+",
     },
   };
   -------------------------------------------------------------------------- */
const COUPONS = {};

/* --------------------------------------------------------------------------
   SIZE CHARTS (Key referenced by product `sizeChartKey`)
   --------------------------------------------------------------------------
   Example:
   const SIZE_CHARTS = {
     "oversized-tee": {
       title: "Oversized Tee — Measurements (Inches)",
       headers: ["Size", "Chest", "Length", "Shoulder"],
       note: "Measured flat. Allow +/- 0.5 in variance. Final sale — no returns or exchanges.",
       image: "", // optional path e.g. "images/products/sizechart-tee.jpg"
       rows: [
         ["XS", "42", "27.5", "20.5"],
         ["S", "44", "28.5", "21.5"],
         ["M", "46", "29.5", "22.5"],
         ["L", "48", "30.5", "23.5"],
         ["XL", "50", "31.5", "24.5"],
       ],
     },
   };
   -------------------------------------------------------------------------- */
const SIZE_CHARTS = {};

/* --------------------------------------------------------------------------
   PRODUCTS (Currently empty — add your new drop below)
   --------------------------------------------------------------------------
   Allowed `category` values for shop tabs:
   "tees" | "oversized" | "hoodies" | "caps"

   TEMPLATE OBJECT (copy inside the array below and remove leading //):

   {
     id: 1,
     sku: "CL-001",
     slug: "heavyweight-boxy-tee-black",
     name: "Heavyweight Boxy Tee",
     category: "oversized",
     price: 999,
     compareAtPrice: null, // optional integer e.g. 1299
     gsm: "240 GSM",
     fit: "Oversized Boxy Fit",
     printMethod: "Screen Print",
     material: "100% Combed Cotton, pre-shrunk",
     description:
       "Clean, structured everyday tee cut with a dropped shoulder and thick ribbed collar.",
     details: [
       "240 GSM heavyweight combed cotton",
       "Relaxed drop-shoulder silhouette",
       "Ribbed mock-crew collar",
       "Pre-shrunk, bio-washed finish",
     ],
     care: "Machine wash cold inside-out with similar colors. Do not bleach or iron directly on print. Line dry in shade.",
     colors: [
       {
         name: "Washed Black",
         hex: "#1C1C1C",
         images: [
           "images/products/tee-black-front.jpg",
           "images/products/tee-black-back.jpg",
         ],
       },
       {
         name: "Bone",
         hex: "#E8E4DC",
         images: [
           "images/products/tee-bone-front.jpg",
           "images/products/tee-bone-back.jpg",
         ],
       },
     ],
     sizes: ["XS", "S", "M", "L", "XL"],
     outOfStockSizes: [], // e.g. ["XS"]
     inStock: true,
     featured: true,
     badge: "", // optional plain text: "NEW", "LOW STOCK", or "SOLD OUT"
     sizeChartKey: "", // matches a key in SIZE_CHARTS
     modelNote: "Model is 5'10\" wearing size L",
   }
   -------------------------------------------------------------------------- */
const PRODUCTS = [];

/* --------------------------------------------------------------------------
   ARCHIVE (Past drops — optional entries shown on archive.html)
   --------------------------------------------------------------------------
   Example:
   {
     season: "001",
     title: "First Study",
     date: "2027",
     note: "Small-batch debut essentials. Sold out.",
   }
   -------------------------------------------------------------------------- */
const ARCHIVE_DROPS = [];

/* --------------------------------------------------------------------------
   FAQs (Displayed cleanly on about.html)
   -------------------------------------------------------------------------- */
const FAQS = [
  {
    q: "How do I place an order?",
    a: "Choose your size and color, add items to your bag, and continue to checkout. Fill in your shipping details and confirm your Cash on Delivery order directly on WhatsApp.",
  },
  {
    q: "How long does dispatch and delivery take?",
    a: "In-stock orders dispatch within 24–48 hours. Standard pan-India delivery typically arrives in 4–7 working days depending on pincode.",
  },
  {
    q: "What are the shipping charges?",
    a: "Flat ₹79 shipping across India on orders under ₹1,199. Orders of ₹1,199 and above ship free.",
  },
  {
    q: "Do you offer returns or exchanges?",
    a: "All orders are final sale with no returns or exchanges. Please review the size guide carefully or message us on WhatsApp before ordering if you are between sizes.",
  },
  {
    q: "Which payment methods are accepted?",
    a: "Cash on Delivery (COD) is available on all orders across India. Online payment options will be added directly at checkout when enabled.",
  },
];
