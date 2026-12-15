/**
 * AuthContext.jsx
 * Global Authentication Context for MealMate.
 * Manages user authentication state, session persistence, login, registration, and logout.
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchCurrentUser, loginUser, loginWithGoogle, logoutUser, registerUser } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  /**
   * Checks the user's active session by querying /api/auth/me.
   * If valid HTTP-only cookie exists, user object is restored.
   */
  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchCurrentUser();
      if (data && data.success && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      // 401 response means no valid session cookie; user is unauthenticated
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Verify session on initial app mount / browser refresh
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  /**
   * Log in user with credentials and update global state
   */
  const login = async ({ email, password }) => {
    setAuthError(null);
    try {
      const data = await loginUser({ email, password });
      if (data.success && data.user) {
        setUser(data.user);
        return { success: true, message: data.message };
      }
      return { success: false, message: data.message || 'Login failed.' };
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        (err.request ? 'Unable to reach backend server. Please verify the server is running.' : err.message);
      setAuthError(errorMsg);
      return { success: false, message: errorMsg };
    }
  };

  /**
   * Log in or register with Google credential
   */
  const googleLogin = async ({ credential, linkPassword }) => {
    setAuthError(null);
    try {
      const data = await loginWithGoogle({ credential, linkPassword });
      if (data.requireLinking) {
        return {
          success: false,
          requireLinking: true,
          email: data.email,
          fullName: data.fullName,
          message: data.message,
        };
      }
      if (data.success && data.user) {
        setUser(data.user);
        return { success: true, message: data.message };
      }
      return { success: false, message: data.message || 'Google authentication failed.' };
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        (err.request ? 'Unable to reach backend server. Please verify the server is running.' : err.message);
      setAuthError(errorMsg);
      return { success: false, message: errorMsg };
    }
  };

  /**
   * Register a new user
   */
  const register = async ({ fullName, email, password, confirmPassword }) => {
    setAuthError(null);
    try {
      const data = await registerUser({ fullName, email, password, confirmPassword });
      return { success: true, message: data.message };
    } catch (err) {
      const errorMsg =
        err.response?.data?.message ||
        (err.request ? 'Unable to reach backend server. Please verify the server is running.' : err.message);
      setAuthError(errorMsg);
      return { success: false, message: errorMsg };
    }
  };

  /**
   * Log out user, clear HTTP-only cookie on backend and reset state
   */
  const logout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error('Error during logout:', err);
    } finally {
      setUser(null);
      setAuthError(null);
    }
  };

  const clearError = () => setAuthError(null);

  const value = {
    user,
    isAdmin: user?.role === 'admin',
    loading,
    authError,
    login,
    googleLogin,
    register,
    logout,
    checkAuth,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook to consume AuthContext safely
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;

