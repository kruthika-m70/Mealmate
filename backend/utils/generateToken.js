/**
 * JWT and Cookie Utility Functions
 * Handles JWT generation and secure HTTP-only cookie attachment and clearing.
 */
const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT for the authenticated user
 * 
 * @param {object} payload
 * @param {number} payload.userId
 * @param {string} payload.email
 * @returns {string} Signed JWT token
 */
const generateToken = (payload) => {
  const secret = process.env.JWT_SECRET || 'mealmate_fallback_secret_key';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign(payload, secret, { expiresIn });
};

/**
 * Attaches the JWT in an HTTP-only cookie to the Express response
 * 
 * @param {import('express').Response} res
 * @param {string} token
 */
const sendTokenCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const cookieDays = parseInt(process.env.COOKIE_EXPIRES_DAYS, 10) || 7;
  const maxAge = cookieDays * 24 * 60 * 60 * 1000; // in milliseconds

  const cookieOptions = {
    httpOnly: true, // Prevents client-side JS (XSS) from reading the cookie
    secure: isProduction, // HTTPS only in production
    sameSite: isProduction ? 'strict' : 'lax', // CSRF mitigation
    maxAge: maxAge,
    path: '/',
  };

  res.cookie('token', token, cookieOptions);
};

/**
 * Clears the authentication HTTP-only cookie
 * 
 * @param {import('express').Response} res
 */
const clearTokenCookie = (res) => {
  const isProduction = process.env.NODE_ENV === 'production';

  res.clearCookie('token', {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    path: '/',
  });
};

module.exports = {
  generateToken,
  sendTokenCookie,
  clearTokenCookie,
};

