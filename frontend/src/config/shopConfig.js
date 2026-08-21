export const SHOP_CONFIG = {
  shopName: 'Aswad Foods',

  // Owner WhatsApp number
  // Format: country code + mobile number, without "+" or spaces
  adminWhatsAppNumber: '917972427748',

  // Minimum order amount
  minimumOrderAmount: 1000,

  // Same-day delivery allowed nahi hai
  // Minimum 2 days advance booking required
  minimumAdvanceDays: 2,

  // Currency
  currencySymbol: '₹',

  // Charges
  gstRate: 0.05,        // 5% GST
  packagingRate: 0.03, // 3% Packaging charge

  // Delivery charge amount total me calculate nahi hoga.
  // Customer ko sirf bataya jayega ki delivery charge extra lagega.
  deliveryChargeMessage: 'Delivery charges will be applicable separately.',

  // Payment integration ke time actual payment URL/config yahan add karenge.
  onlinePaymentUrl: '',
};