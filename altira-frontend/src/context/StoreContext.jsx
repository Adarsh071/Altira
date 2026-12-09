import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api/client.js';
import { products as fallbackProducts } from '../data/products.js';
import {
  DELIVERY_FEE as DEFAULT_DELIVERY_FEE,
  FREE_SHIPPING_MIN as DEFAULT_FREE_SHIPPING_MIN,
  coupons as fallbackCoupons,
} from '../data/coupons.js';

const StoreContext = createContext(null);

function mapBackendProduct(p) {
  const isGift = p.category === 'gift-sets';
  return {
    id: p.id,
    name: p.name,
    type: p.type || (isGift ? 'Gift Set' : 'Eau de Parfum'),
    size: p.size || '100ml',
    price: p.discountPrice ?? p.price,
    originalPrice: p.discountPrice ? p.price : null,
    category: p.category,
    variant: p.variant || (isGift ? 'gift' : 'black-square'),
    imageUrl: p.imageUrl || null,
    description: p.description || '',
    notes: isGift
      ? {
          Includes: p.notesTop || 'Curated Altira fragrances',
          Packaging: p.notesHeart || 'Luxury gift box',
        }
      : {
          Top: p.notesTop || 'Bergamot, Citrus',
          Heart: p.notesHeart || 'Jasmine, Woods',
          Base: p.notesBase || 'Amber, Musk',
        },
    details: isGift
      ? { 'Best for': p.notesBase || 'Gifting', Delivery: 'Gift-wrapped', Returns: '7 days' }
      : { Longevity: '8–10 hours', Sillage: 'Moderate to strong', 'Best for': 'All-day' },
    stock: p.stock ?? 0,
    status: p.status || 'ACTIVE',
    featured: Boolean(p.featured),
    bestSeller: Boolean(p.bestSeller),
    newArrival: Boolean(p.newArrival),
  };
}

function mapBackendCoupons(list) {
  const map = {};
  for (const c of list) {
    if (!c.active) continue;
    const isPct = String(c.discountType).toUpperCase() === 'PERCENTAGE';
    map[c.code] = {
      type: isPct ? 'percent' : 'flat',
      value: c.discountValue,
      min: c.minOrderAmount || 0,
      label: `${isPct ? `${c.discountValue}% off` : `₹${c.discountValue} off`}${
        c.minOrderAmount > 0 ? ` on orders above ₹${c.minOrderAmount}` : ''
      }`,
    };
  }
  return map;
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(fallbackProducts);
  const [coupons, setCoupons] = useState(fallbackCoupons);
  const [siteConfig, setSiteConfig] = useState({
    brandName: 'Altira',
    promoText: 'Free Shipping on Orders Above ₹999',
    bannerHeading: 'Altira',
    bannerSubheading: 'More Than a Perfume',
    bannerButtonText: 'Shop Now',
    bannerImageUrl: null,
    shippingCharge: DEFAULT_DELIVERY_FEE,
    freeShippingThreshold: DEFAULT_FREE_SHIPPING_MIN,
    featuredProductIds: '',
    bestSellerProductIds: '',
    newArrivalProductIds: '',
  });

  useEffect(() => {
    Promise.all([
      apiFetch('/products').catch(() => null),
      apiFetch('/site-config').catch(() => null),
      apiFetch('/coupons').catch(() => null),
    ]).then(([prods, cfg, dbCoupons]) => {
      if (Array.isArray(prods) && prods.length > 0) {
        const mapped = prods.map(mapBackendProduct);
        const byId = new Map(mapped.map((p) => [p.id, p]));
        const merged = [
          ...mapped,
          ...fallbackProducts.filter((fp) => !byId.has(fp.id)),
        ];
        setProducts(merged);
      }
      if (cfg) {
        setSiteConfig((prev) => ({ ...prev, ...cfg }));
      }
      if (Array.isArray(dbCoupons) && dbCoupons.length > 0) {
        setCoupons(mapBackendCoupons(dbCoupons));
      }
    });
  }, []);

  const deliveryFee = siteConfig.shippingCharge ?? DEFAULT_DELIVERY_FEE;
  const freeShippingMin = siteConfig.freeShippingThreshold ?? DEFAULT_FREE_SHIPPING_MIN;

  const evaluateCoupon = (rawCode, subtotal) => {
    const code = rawCode.trim().toUpperCase();
    const coupon = coupons[code];
    if (!coupon) return { valid: false, error: 'Invalid coupon code.' };
    if (subtotal < coupon.min) {
      return { valid: false, error: `Minimum order of ₹${coupon.min.toLocaleString('en-IN')} required for ${code}.` };
    }
    const discount =
      coupon.type === 'percent'
        ? Math.round((subtotal * coupon.value) / 100)
        : coupon.type === 'flat'
        ? Math.min(coupon.value, subtotal)
        : 0;
    return { valid: true, code, discount, freeShip: coupon.type === 'ship' };
  };

  const shippingFor = (subtotal, freeShipCoupon = false) =>
    subtotal === 0 || subtotal >= freeShippingMin || freeShipCoupon ? 0 : deliveryFee;

  const bestSellers = useMemo(() => {
    const ids = (siteConfig.bestSellerProductIds || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (ids.length > 0) {
      const matched = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
      if (matched.length > 0) return matched.slice(0, 4);
    }
    const flagged = products.filter((p) => p.bestSeller);
    return (flagged.length > 0 ? flagged : products).slice(0, 4);
  }, [products, siteConfig.bestSellerProductIds]);

  return (
    <StoreContext.Provider
      value={{
        products,
        bestSellers,
        coupons,
        siteConfig,
        deliveryFee,
        freeShippingMin,
        evaluateCoupon,
        shippingFor,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
