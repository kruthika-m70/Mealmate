// Profile Routes
// Maps profile endpoints and applies authentication middleware.

const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const { createProfile, getProfile, updateProfile } = require('../controllers/profileController');

// All routes require authentication
router.post('/', verifyToken, createProfile);
router.get('/', verifyToken, getProfile);
router.put('/', verifyToken, updateProfile);

module.exports = router;

