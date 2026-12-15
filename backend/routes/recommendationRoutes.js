/**
 * MealMate – Day 8: Recommendation Routes
 */
const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const {
  getIngredients,
  getRecommendations,
  getRecipeDetails,
  addMissingIngredients,
} = require('../controllers/recommendationController');

// All routes require authentication
router.use(verifyToken);

// GET  /api/recommendations/ingredients?search=<query>
router.get('/ingredients', getIngredients);

// POST /api/recommendations/by-ingredients
router.post('/by-ingredients', getRecommendations);

// GET  /api/recommendations/:recipeId/details
router.get('/:recipeId/details', getRecipeDetails);

// POST /api/recommendations/:recipeId/add-missing-ingredients
router.post('/:recipeId/add-missing-ingredients', addMissingIngredients);

module.exports = router;
