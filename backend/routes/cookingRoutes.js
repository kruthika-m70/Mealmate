/**
 * cookingRoutes.js
 * Day 5 – Hybrid Smart Cooking Assistant
 *
 * All endpoints use optionalVerifyToken to enhance guidance with user profile context
 * while remaining accessible to unauthenticated guests.
 */
'use strict';

const express = require('express');
const { optionalVerifyToken } = require('../middleware/authMiddleware');
const {
  getRecipeGuidance,
  getSubstitutions,
  getCookingMethods,
  getHealthyTips,
  handleCookingChat,
  getChatHistory,
} = require('../controllers/cookingController');

const router = express.Router();

// Apply optional auth across all cooking assistant endpoints
router.use(optionalVerifyToken);

// Module A: Smart Recipe Preparation Guidance
router.get('/recipe/:recipeId/guidance', getRecipeGuidance);

// Module B: Ingredient Substitution Assistant
router.post('/substitutions', getSubstitutions);

// Module C: Healthy Cooking Recommendations
router.get('/tips/:recipeId', getHealthyTips);

// Module D: Cooking Method Explanation
router.get('/methods', getCookingMethods);

// Module E: AI Cooking Chat Assistant
router.post('/chat', handleCookingChat);
router.get('/chat/:recipeId', getChatHistory);

module.exports = router;
