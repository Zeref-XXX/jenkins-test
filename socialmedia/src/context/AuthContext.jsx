/**
 * AuthContext.jsx
 *
 * Provides authentication state to the entire app via React Context.
 * Exposes: user, isAuthenticated, login(), signup(), logout(), refreshUser()
 *
 * On mount it reads the current session from Local Storage so
 * the user stays logged in across page refreshes.
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getCurrentUser,
  login as lsLogin,
  createUser,
  clearCurrentUser,
  setCurrentUser,
  getUserById,
  sanitizeUser,
} from '../utils/localStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until we check LS

  // On mount, restore session from Local Storage
  useEffect(() => {
    const stored = getCurrentUser();
    if (stored) setUser(stored);
    setLoading(false);
  }, []);

  const login = useCallback((email, password) => {
    const result = lsLogin(email, password);
    if (result.success) {
      setUser(result.user);
    }
    return result;
  }, []);

  const signup = useCallback((formData) => {
    const result = createUser(formData);
    if (result.success) {
      // Auto-login after signup
      setCurrentUser(result.user);
      setUser(result.user);
    }
    return result;
  }, []);

  const logout = useCallback(() => {
    clearCurrentUser();
    setUser(null);
  }, []);

  /** Re-read the current user from LS (e.g. after profile edit) */
  const refreshUser = useCallback(() => {
    const stored = getCurrentUser();
    if (stored) setUser(stored);
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    signup,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Custom hook so consumers don't need to import useContext + AuthContext */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
