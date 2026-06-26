export const FREE_SHIPPING_THRESHOLD = 199;
export const STANDARD_SHIPPING_FEE = 9.99;
export const EXPRESS_SHIPPING_FEE = 19.99;
export const PACKAGE_PROTECTION_FEE = 3.19;
export const CHECKOUT_TAX_RATE = 0.088;

export const calculateShippingFee = (subtotal, shippingMethod = "standard") => {
  if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return shippingMethod === "express" ? EXPRESS_SHIPPING_FEE : STANDARD_SHIPPING_FEE;
};

export const calculateOrderTotals = (items, discount = 0, shippingMethod = "standard") => {
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shippingFee = calculateShippingFee(subtotal, shippingMethod);
  const safeDiscount = Math.max(0, Math.min(discount, subtotal));

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    shippingFee: Math.round(shippingFee * 100) / 100,
    discount: Math.round(safeDiscount * 100) / 100,
    total: Math.round(Math.max(0, subtotal + shippingFee - safeDiscount) * 100) / 100,
  };
};

export const calculateCheckoutTotals = (items, options = {}) => {
  const {
    discount = 0,
    shippingMethod = "standard",
    packageProtection = false,
  } = options;

  const base = calculateOrderTotals(items, discount, shippingMethod);
  const protectionFee = packageProtection ? PACKAGE_PROTECTION_FEE : 0;
  const taxable = base.subtotal - base.discount + base.shippingFee + protectionFee;
  const tax = Math.round(taxable * CHECKOUT_TAX_RATE * 100) / 100;
  const total = Math.round((taxable + tax) * 100) / 100;
  const itemCount =
    items.reduce((sum, item) => sum + item.quantity, 0) + (packageProtection ? 1 : 0);

  return {
    subtotal: base.subtotal,
    shippingFee: base.shippingFee,
    discount: base.discount,
    protectionFee: Math.round(protectionFee * 100) / 100,
    tax,
    total,
    itemCount,
  };
};

export const toPortoneAmount = (usdTotal) => {
  const rate = Number(process.env.USD_KRW_RATE) || 1350;
  return Math.round(usdTotal * rate);
};
