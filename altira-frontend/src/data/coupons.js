import { formatPrice } from './products.js';

export const FREE_SHIPPING_MIN = 999; // free delivery on orders of ₹999 and above
export const DELIVERY_FEE = 99;

export const coupons = {
  ALTIRA10: { label: '10% off, up to ₹500', type: 'percent', value: 10, cap: 500, min: 0 },
  WELCOME200: { label: '₹200 off on orders above ₹1,500', type: 'flat', value: 200, min: 1500 },
  FREESHIP: { label: 'Free delivery on any order', type: 'shipping', min: 0 },
};

export function evaluateCoupon(code, subtotal) {
  const c = coupons[code];
  if (!c) return { valid: false, error: 'This coupon code is not valid.' };
  if (subtotal < c.min) {
    return { valid: false, error: `Add items worth ${formatPrice(c.min - subtotal)} more to use ${code}.` };
  }
  let discount = 0;
  if (c.type === 'percent') discount = Math.min(Math.round((subtotal * c.value) / 100), c.cap ?? Infinity);
  if (c.type === 'flat') discount = Math.min(c.value, subtotal);
  return { valid: true, discount, freeShip: c.type === 'shipping' };
}

// Free delivery is based on the cart value before any discount.
export const shippingFor = (subtotal, freeShipCoupon) =>
  subtotal === 0 || freeShipCoupon || subtotal >= FREE_SHIPPING_MIN ? 0 : DELIVERY_FEE;