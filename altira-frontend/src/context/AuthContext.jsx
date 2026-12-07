import { createContext, useContext, useEffect, useState } from 'react';
import { apiFetch, TOKEN_KEY } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    apiFetch('/auth/me')
      .then((u) => {
        if (!cancelled) setUser(u);
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const saveAuth = (res) => {
    localStorage.setItem(TOKEN_KEY, res.token);
    setToken(res.token);
    setUser(res.user);
    return res.user;
  };

  const sendOtp = async (email) => {
    return apiFetch('/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  };

  const login = async (email, password) => {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return saveAuth(res);
  };

  const register = async (firstName, lastName, phone, email, password, otp) => {
    const res = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ firstName, lastName, phone, email, password, otp }),
    });
    return saveAuth(res);
  };

  const sendForgotPasswordOtp = async (email) => {
    return apiFetch('/auth/forgot-password/send-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  };

  const verifyForgotPasswordOtp = async (email, otp) => {
    return apiFetch('/auth/forgot-password/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  };

  const resetPassword = async (email, otp, newPassword) => {
    return apiFetch('/auth/forgot-password/reset', {
      method: 'POST',
      body: JSON.stringify({ email, otp, newPassword }),
    });
  };

  const updateProfile = async (firstName, lastName, phone) => {
    const updatedUser = await apiFetch('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({ firstName, lastName, phone }),
    });
    setUser(updatedUser);
    return updatedUser;
  };

  const changePassword = async (currentPassword, newPassword) => {
    return apiFetch('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('altira_guest_cart');
    localStorage.removeItem('altira_coupon');
    localStorage.removeItem('altira_wishlist');
    sessionStorage.removeItem('altira_selected_address');
    setToken(null);
    setUser(null);
    window.dispatchEvent(new Event('altira:logout'));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        sendOtp,
        login,
        register,
        sendForgotPasswordOtp,
        verifyForgotPasswordOtp,
        resetPassword,
        updateProfile,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
