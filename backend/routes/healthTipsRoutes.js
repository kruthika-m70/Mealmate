/**
 * MealMate – Day 11: Health Tips & Recommendations Routes
 * All endpoints require JWT authentication.
 */
const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const {
  getPersonalizedTipsHandler,
  getTipsByCategoryHandler,
  getGoalRecommendationsHandler,
  getRecommendedRecipesHandler,
  getHydrationHandler,
  getActivityHandler,
  getDailyInsightsHandler,
  getWeeklyInsightsHandler,
  getSavedTipsHandler,
  saveTipHandler,
  removeSavedTipHandler,
  submitFeedbackHandler,
} = require('../controllers/healthTipsController');

// All health tips routes require valid JWT authentication
router.use(verifyToken);

// Module 1: Personalized Health Tips
router.get('/personalized', getPersonalizedTipsHandler);

// Category filtering: Nutrition, Hydration, Physical Activity, Meal Planning, Healthy Cooking, General Wellness
router.get('/category/:category', getTipsByCategoryHandler);

// Module 2: Goal-Based Recommendations
router.get('/goals', getGoalRecommendationsHandler);

// Module 3: Personalized Recipe Recommendations (Allergy-aware, Nutritional target-based)
router.get('/recipes', getRecommendedRecipesHandler);

// Module 4: Hydration Recommendations
router.get('/hydration', getHydrationHandler);

// Module 5: Physical Activity Recommendations
router.get('/activity', getActivityHandler);

// Module 6: Daily Health Insights
router.get('/insights/daily', getDailyInsightsHandler);

// Module 7: Weekly Health Insights
router.get('/insights/weekly', getWeeklyInsightsHandler);

// Module 8: Save and Manage Health Tips & Feedback
router.get('/saved', getSavedTipsHandler);
router.post('/saved', saveTipHandler);
router.delete('/saved/:id', removeSavedTipHandler);
router.post('/feedback', submitFeedbackHandler);

module.exports = router;
