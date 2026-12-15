/**
 * Authentication Routes
 * Maps auth endpoints to their respective controller methods and middlewares.
 */
const express = require('express');
const router = express.Router();

const { register, login, googleLogin, getMe, logout } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

// Public endpoints
router.post('/register', register);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/logout', logout); // Allows clearing cookie anytime

// Protected endpoints
router.get('/me', verifyToken, getMe);

module.exports = router;

