import { SHOP_CONFIG } from '../config/shopConfig';


// Currency format
export function formatCurrency(amount) {
  return `${SHOP_CONFIG.currencySymbol}${Number(amount).toLocaleString(
    'en-IN',
    {
      maximumFractionDigits: 2,
    }
  )}`;
}


// Calculate GST + Packaging + Final Amount
export function calculateCharges(subtotal) {
  const gst =
    subtotal * SHOP_CONFIG.gstRate;

  const packaging =
    subtotal * SHOP_CONFIG.packagingRate;

  const total =
    subtotal + gst + packaging;

  return {
    subtotal,
    gst,
    packaging,
    total,
  };
}


// Generate Order ID
export function createOrderId() {
  return Math.floor(
    1000 + Math.random() * 9000
  ).toString();
}


// Minimum delivery date
// Same-day order allowed nahi hai
export function getMinimumDeliveryDate() {
  const date = new Date();

  date.setDate(
    date.getDate() +
    SHOP_CONFIG.minimumAdvanceDays
  );

  /*
   * Local date use kar rahe hain.
   * toISOString() timezone ki wajah se
   * wrong date de sakta hai.
   */

  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(2, '0');

  const day =
    String(
      date.getDate()
    ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}


// Order date/time
export function formatOrderDate(
  date = new Date()
) {
  return new Intl.DateTimeFormat(
    'en-IN',
    {
      dateStyle: 'medium',
      timeStyle: 'short',
    }
  ).format(date);
}


// WhatsApp message
export function buildWhatsAppMessage(order) {

  const itemLines =
    order.items
      .map(
        (item, index) =>
          `${index + 1}. ${item.name} (${item.weight}) × ${
            item.quantity
          } = ${formatCurrency(
            item.price * item.quantity
          )}`
      )
      .join('\n');


  const gstPercentage =
    SHOP_CONFIG.gstRate * 100;


  const packagingPercentage =
    SHOP_CONFIG.packagingRate * 100;


  const paymentLines = [
    `Payment Method: ${order.paymentMethod}`,
    `Payment Status: ${order.paymentStatus}`,
  ];


  /*
   * Razorpay details add only
   * when available.
   */

  if (order.paymentId) {
    paymentLines.push(
      `Razorpay Payment ID: ${order.paymentId}`
    );
  }


  if (order.razorpayOrderId) {
    paymentLines.push(
      `Razorpay Order ID: ${order.razorpayOrderId}`
    );
  }


  return [

    '🍬 NEW SWEET ORDER',

    '',

    `Order ID: ${order.orderId}`,

    `Order Date: ${order.orderDate}`,

    `Delivery Date: ${order.deliveryDate}`,

    `Delivery Time: ${order.deliveryTime}`,

    '',

    'CUSTOMER DETAILS',

    `Name: ${order.customer.name}`,

    `Mobile: ${order.customer.mobile}`,

    `Address: ${order.customer.address}`,

    '',

    'ORDER ITEMS',

    itemLines,

    '',

    `Total Quantity: ${order.totalQuantity}`,

    `Sweet Subtotal: ${formatCurrency(
      order.subtotal
    )}`,

    `GST (${gstPercentage}%): ${formatCurrency(
      order.gst
    )}`,

    `Packaging (${packagingPercentage}%): ${formatCurrency(
      order.packaging
    )}`,

    'Delivery Charge: EXTRA - To be calculated separately',

    '',

    `TOTAL PAID AMOUNT: ${formatCurrency(
      order.totalAmount
    )}`,

    '',

    'PAYMENT DETAILS',

    ...paymentLines,

    '',

    'NOTE:',

    'Delivery charges are not included in the paid amount.',

    'Delivery charges will be calculated separately by the shop based on delivery location.',

  ].join('\n');
}


// Open WhatsApp
export function openAdminWhatsApp(order) {

  const message =
    encodeURIComponent(
      buildWhatsAppMessage(order)
    );


  const url =
    `https://wa.me/${SHOP_CONFIG.adminWhatsAppNumber}?text=${message}`;


  window.open(
    url,
    '_blank',
    'noopener,noreferrer'
  );
}