/**
 * API Service for MealMate Client
 * Centralized Axios instance with HTTP-only cookie support (withCredentials: true).
 */
import axios from 'axios';

// Backend base URL (can be customized via environment variable VITE_API_URL)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Crucial: enables sending and receiving HTTP-only cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Register a new user
 * @param {object} userData { fullName, email, password, confirmPassword }
 */
export const registerUser = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

/**
 * Log in a user (JWT token is set in HTTP-only cookie by backend)
 * @param {object} credentials { email, password }
 */
export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

/**
 * Authenticate or register with Google ID token
 * @param {object} payload { credential, linkPassword }
 */
export const loginWithGoogle = async (payload) => {
  const response = await api.post('/auth/google', payload);
  return response.data;
};

/**
 * Retrieve currently logged-in user profile to verify active session
 */
export const fetchCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

/**
 * Log out user (clears HTTP-only cookie on backend)
 */
export const logoutUser = async () => {
  const response = await api.post('/auth/logout');
  return response.data;
};

export default api;

