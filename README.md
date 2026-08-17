# Sweet Shop Sale System

Mobile-first React/Vite sweet shop ordering project.

## Features

- Sweet products stored in `src/data/sweets.js`
- Search by sweet name, category or description
- Quantity increment/decrement
- Cart persisted in `localStorage`
- Accordion-based cart and checkout form
- Customer details saved in the browser
- Minimum order validation of ₹1,000
- Configurable advance delivery date
- COD or online-payment-link flow
- Order ID generation
- WhatsApp message containing full order details
- Success popup
- Responsive CSS using centralized CSS variables

## Run

```bash
npm install
npm run dev
```

## Configure

Edit `src/config/shopConfig.js`:

- `adminWhatsAppNumber`
- `minimumOrderAmount`
- `minimumAdvanceDays`
- `onlinePaymentUrl`

## Important frontend-only limitation

WhatsApp cannot be sent silently from the browser. The project opens WhatsApp with a prefilled message; the customer must press Send.

A frontend-only site also cannot securely verify a real online payment. The included online flow opens a configurable payment link and lets the customer confirm manually. Real payment verification requires a backend or secure serverless function.
