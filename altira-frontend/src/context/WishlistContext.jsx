import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { apiFetch } from '../api/client.js';
import { useAuth } from './AuthContext.jsx';

const WishlistContext = createContext(null);
const KEY = 'altira_wishlist';

const readLocal = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const wasAuthenticated = useRef(false);
  const [items, setItems] = useState(readLocal);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  // Sync guest wishlist with backend on login; reset client-side state on logout (preserve DB)
  useEffect(() => {
    if (wasAuthenticated.current && !isAuthenticated) {
      setItems([]);
      localStorage.removeItem(KEY);
    }
    wasAuthenticated.current = isAuthenticated;

    if (!isAuthenticated) return;
    let cancelled = false;
    const localIds = readLocal();
    apiFetch('/wishlist/sync', {
      method: 'POST',
      body: JSON.stringify(localIds),
    })
      .then((serverIds) => {
        if (!cancelled && Array.isArray(serverIds)) {
          setItems(serverIds);
        }
      })
      .catch(() => {
        // Keep local wishlist if backend sync fails
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  useEffect(() => {
    const handleLogout = () => {
      setItems([]);
      localStorage.removeItem(KEY);
    };
    window.addEventListener('altira:logout', handleLogout);
    return () => window.removeEventListener('altira:logout', handleLogout);
  }, []);

  const isWishlisted = (id) => items.includes(id);

  const toggleWishlist = (id) => {
    setItems((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev]));
    if (isAuthenticated) {
      apiFetch(`/wishlist/${encodeURIComponent(id)}`, { method: 'POST' }).catch(() => {});
    }
  };

  const removeFromWishlist = (id) => {
    setItems((prev) => prev.filter((x) => x !== id));
    if (isAuthenticated) {
      apiFetch(`/wishlist/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {});
    }
  };

  const clearWishlist = () => {
    setItems([]);
    if (isAuthenticated) {
      apiFetch('/wishlist', { method: 'DELETE' }).catch(() => {});
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        count: items.length,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
