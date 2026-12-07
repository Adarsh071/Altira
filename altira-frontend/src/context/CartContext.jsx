import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);
const KEY = 'altira_guest_cart';
const COUPON_KEY = 'altira_coupon';
const MAX_QTY = 10;

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const wasAuthenticated = useRef(false);
  const [items, setItems] = useState(() => read(KEY, []));
  const [couponCode, setCoupon] = useState(() => read(COUPON_KEY, null));

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(COUPON_KEY, JSON.stringify(couponCode));
  }, [couponCode]);

  // Reset client-side cart state when an authenticated user logs out
  useEffect(() => {
    if (wasAuthenticated.current && !isAuthenticated) {
      setItems([]);
      setCoupon(null);
      localStorage.removeItem(KEY);
      localStorage.removeItem(COUPON_KEY);
    }
    wasAuthenticated.current = isAuthenticated;
  }, [isAuthenticated]);

  useEffect(() => {
    const handleLogout = () => {
      setItems([]);
      setCoupon(null);
      localStorage.removeItem(KEY);
      localStorage.removeItem(COUPON_KEY);
    };
    window.addEventListener('altira:logout', handleLogout);
    return () => window.removeEventListener('altira:logout', handleLogout);
  }, []);

  const addToCart = (id, qty = 1) =>
    setItems((prev) => {
      const found = prev.find((i) => i.id === id);
      return found
        ? prev.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
        : [...prev, { id, qty: Math.min(MAX_QTY, qty) }];
    });

  const setQty = (id, qty) =>
    setItems((prev) =>
      qty < 1
        ? prev.filter((i) => i.id !== id)
        : prev.map((i) => (i.id === id ? { ...i, qty: Math.min(MAX_QTY, qty) } : i))
    );

  const removeItem = (id) => setItems((prev) => prev.filter((i) => i.id !== id));

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
  };

  const count = useMemo(() => items.reduce((n, i) => n + i.qty, 0), [items]);

  return (
    <CartContext.Provider
      value={{ items, count, addToCart, setQty, removeItem, clearCart, couponCode, setCoupon, MAX_QTY }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);