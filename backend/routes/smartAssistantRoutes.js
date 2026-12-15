/**
 * smartAssistantRoutes.js
 * MealMate Smart Nutrition Assistant – Express Router
 */
'use strict';

const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const smartAssistantController = require('../controllers/smartAssistantController');
const { verifyToken, optionalVerifyToken } = require('../middleware/authMiddleware');

// Sensible rate limit for chat endpoint
const assistantLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // up to 30 messages per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many assistant requests. Please wait a moment before sending more messages.',
  },
});

// Chat & Suggestions (works for authenticated users + limited general mode for guests)
router.post('/chat', assistantLimiter, optionalVerifyToken, smartAssistantController.chat);
router.get('/suggestions', optionalVerifyToken, smartAssistantController.getSuggestions);

// Protected History & Confirmed Action Endpoints
router.get('/history', verifyToken, smartAssistantController.getHistory);
router.delete('/history', verifyToken, smartAssistantController.deleteHistory);
router.post('/actions/meal-plan', verifyToken, smartAssistantController.confirmMealPlanAction);
router.post('/actions/grocery', verifyToken, smartAssistantController.confirmGroceryAction);

module.exports = router;
