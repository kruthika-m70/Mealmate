/**
 * MealMate – Day 10: Advanced Nutrition Routes
 * All endpoints require JWT authentication.
 */
const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const {
  getGoals,
  updateGoals,
  getRecipeNutrition,
  getConsumption,
  createConsumption,
  editConsumption,
  removeConsumption,
  getDailySummary,
  getMealAnalysis,
  getBalanceAnalysis,
  getSuggestions,
  getDailyReport,
  getWeeklyReport,
} = require('../controllers/nutritionController');

router.use(verifyToken);

// Goals
router.get('/goals', getGoals);
router.put('/goals', updateGoals);

// Recipe detailed nutrition
router.get('/recipes/:recipeId', getRecipeNutrition);

// Food intake consumption
router.get('/consumption', getConsumption);
router.post('/consumption', createConsumption);
router.put('/consumption/:id', editConsumption);
router.delete('/consumption/:id', removeConsumption);

// Summaries & Meal Analysis
router.get('/daily-summary', getDailySummary);
router.get('/meal-analysis', getMealAnalysis);

// Balance Analysis & Suggestions
router.get('/analysis', getBalanceAnalysis);
router.get('/suggestions', getSuggestions);

// Reports
router.get('/reports/daily', getDailyReport);
router.get('/reports/weekly', getWeeklyReport);

module.exports = router;
