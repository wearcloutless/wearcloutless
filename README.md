# Cloutless — Streetwear Storefront (`wearcloutless.in`)

A fast, mobile-first static ecommerce website for **Cloutless**, an independent Indian streetwear startup selling **T-shirts, oversized T-shirts, hoodies, and caps**.

Built with **plain HTML, CSS, and vanilla JavaScript** — no React, no npm, and no build step required. Just open `index.html` in a browser or deploy directly to GitHub Pages, Netlify, Vercel, or Cloudflare Pages.

## Features

- **Mobile-first design** tested down to phone widths with a slide-out hamburger menu and `44px+` tap targets
- **Product catalogue & filtering** (`T-Shirts`, `Oversized Tees`, `Hoodies`, `Caps`) + price sorting
- **Dynamic product detail pages** (`product.html?id=1`) with size selector, size chart modal, and per-product material details
- **Working shopping bag** using `localStorage` (survives page refreshes)
- **Coupon code support** at checkout (`START10`, `CLOUT100` — editable in `js/products.js`)
- **Cash on Delivery (COD) WhatsApp checkout** with pre-filled order message
- **UPI toggle** (`upiEnabled: false` right now with a "Temporarily Down" notice; switch to `true` when live)
- **No returns / no exchanges notice** reminding buyers to check the size chart before ordering
- **Sticky WhatsApp floating button** & SEO/Open Graph tags on every page
- **Brand logo kit** inside `brand/` (PNG + SVG in dark, light, transparent, and square DP versions)

## Project Structure

```text
Cloutless/
├── index.html          # Home page
├── shop.html           # All products + category filters & sort
├── product.html        # Dynamic product detail page (?id=1)
├── cart.html           # Shopping bag, coupons & WhatsApp checkout
├── about.html          # Startup story, dispatch info & FAQs
├── contact.html        # WhatsApp, phone, email, website & contact form
├── css/style.css       # Single organized stylesheet
├── js/products.js      # EDIT THIS FILE to update details, coupons & products
├── js/main.js          # Cart, filters, checkout, modals & UI logic
├── images/             # Product photos, lookbook banner & QR placeholder
├── brand/              # Cloutless logo files (PNG & SVG)
└── PROJECT_BRIEF.md    # Original discovery brief
```

## How to Edit Your Store

Open **`js/products.js`** in any text editor (Notepad or VS Code). You can update everything in one place:
- Store email, phone/WhatsApp number, Instagram handle, and website domain
- Turn UPI back on (`upiEnabled: true`) and set your UPI ID
- Add, edit, or remove coupon codes (`COUPONS`)
- Update products, prices, sizes, and exact material details (`PRODUCTS`)
- Edit FAQs and customer feedback (`FAQS`, `REVIEWS`)

## How to Preview Locally

Double-click `index.html` to open the store right in your browser. No local server needed.

## Contact

- **Website:** https://wearcloutless.in
- **WhatsApp / Phone:** +91 93130 25584
- **Email:** wearcloutless@gmail.com
