/**
 * Authentication Middleware
 * Protects routes by verifying the JWT stored in HTTP-only cookie (or Authorization header).
 */
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

/**
 * Middleware to verify user authentication
 */
const verifyToken = async (req, res, next) => {
  try {
    // 1. Extract token from HTTP-only cookie or Authorization header (Bearer token fallback for Postman)
    let token = req.cookies ? req.cookies.token : null;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No authentication token provided. Please log in.',
      });
    }

    // 2. Verify JWT signature and expiration
    const secret = process.env.JWT_SECRET || 'mealmate_fallback_secret_key';
    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Your session has expired. Please log in again.',
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid or malformed authentication token. Please log in again.',
      });
    }

    // 3. Fetch user details from database to ensure user still exists
    const user = await userModel.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account associated with this session no longer exists.',
      });
    }

    // 4. Attach sanitized user object to request
    req.user = {
      userId: user.user_id,
      fullName: user.full_name,
      email: user.email,
      role: user.role || 'user',
      authProvider: user.auth_provider || 'local',
      avatarUrl: user.avatar_url || null,
      createdAt: user.created_at,
    };

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Optional Authentication Middleware
 * If a valid token is present, sets req.user. If not, sets req.user to null and proceeds.
 */
const optionalVerifyToken = async (req, res, next) => {
  try {
    let token = req.cookies ? req.cookies.token : null;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      req.user = null;
      return next();
    }

    const secret = process.env.JWT_SECRET || 'mealmate_fallback_secret_key';
    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch {
      req.user = null;
      return next();
    }

    const user = await userModel.findById(decoded.userId);
    if (user) {
      req.user = {
        userId: user.user_id,
        fullName: user.full_name,
        email: user.email,
        role: user.role || 'user',
        createdAt: user.created_at,
      };
    } else {
      req.user = null;
    }

    next();
  } catch {
    req.user = null;
    next();
  }
};

/**
 * Role-Based Access Control Middleware for Administrators
 */
const verifyAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please log in as an administrator.',
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access forbidden: Administrator privileges required.',
    });
  }

  next();
};

module.exports = {
  verifyToken,
  optionalVerifyToken,
  verifyAdmin,
};

