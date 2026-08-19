# 🍬 Sweet Shop Sale System

Live Website: https://sweet-shop-one-pi.vercel.app/

A mobile-first sweet shop ordering website built with **React + Vite**.

The project allows customers to browse sweets, search products, manage their cart, provide delivery details, calculate GST and packaging charges, and send the complete order details to the shop owner through WhatsApp.

## ✨ Features

- 📱 Mobile-first responsive design
- 🍬 Sweet products managed through `src/data/sweets.js`
- 🔍 Search sweets by name, category, or description
- ➕➖ Increase/decrease product quantity
- 🛒 Cart management with `localStorage` persistence
- 💰 Minimum order amount of ₹1,000
- 📅 Same-day delivery restriction
- 📦 Minimum 1-day advance delivery booking
- 🧾 GST calculation — 5%
- 📦 Packaging charge — 3%
- 🚚 Delivery charges shown separately and calculated by the shop
- 👤 Customer name, mobile number, address, and delivery date
- 🧮 Automatic order total calculation
- 🆔 Automatic order ID generation
- 📲 WhatsApp order message with complete order details
- ✅ Order success confirmation popup
- 📱 Responsive checkout and cart experience
- 🎨 Centralized CSS variables for consistent styling

## 🛒 Order Flow

```text
Customer visits website
        ↓
Browse / Search sweets
        ↓
Select quantity
        ↓
Add sweets to cart
        ↓
Minimum order ₹1,000 validation
        ↓
Enter customer & delivery details
        ↓
GST 5% + Packaging 3%
        ↓
Delivery charge shown as EXTRA
        ↓
Confirm order
        ↓
WhatsApp opens with complete order details
        ↓
Shop owner receives the order

## Run

```bash
npm install
npm run dev
```


