/**
 * MealMate – Day 9: Health & Activity Tracking Routes
 */
const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/authMiddleware');
const {
  getDashboard,
  getTargets,
  getGoals,
  updateGoals,
  logMealConsumption,
  updateMealStatus,
  getMealsForDate,
  logWater,
  getWater,
  editWater,
  removeWater,
  logSteps,
  getSteps,
  getStepsHistoryRange,
  logWeight,
  getWeight,
  editWeight,
  removeWeight,
  getDailyReportHandler,
  getWeeklyReportHandler,
} = require('../controllers/healthController');

// All health tracking endpoints require user authentication
router.use(verifyToken);

// Dashboard & Targets
router.get('/dashboard', getDashboard);
router.get('/summary', getDashboard);
router.get('/targets', getTargets);

// Configurable Health Goals
router.get('/goals', getGoals);
router.put('/goals', updateGoals);

// Daily Nutrition & Meal Consumption Tracking
router.get('/meals', getMealsForDate);
router.post('/meals/consume', logMealConsumption);
router.put('/meals/:id/status', updateMealStatus);

// Water Intake Tracking
router.get('/water', getWater);
router.post('/water', logWater);
router.put('/water/:id', editWater);
router.delete('/water/:id', removeWater);

// Step Tracking (Manual entry & goals)
router.get('/steps', getSteps);
router.post('/steps', logSteps);
router.get('/steps/history', getStepsHistoryRange);

// Weight Tracking
router.get('/weight', getWeight);
router.post('/weight', logWeight);
router.put('/weight/:id', editWeight);
router.delete('/weight/:id', removeWeight);

// Daily & Weekly Reports
router.get('/reports/daily', getDailyReportHandler);
router.get('/reports/weekly', getWeeklyReportHandler);

module.exports = router;
