/**
 * mealPlanRoutes.js
 * Day 4 – Personalized Meal Planning System
 *
 * All routes require authentication via verifyToken.
 * Static paths (/alternatives, /generate/daily, /generate/weekly) are declared
 * BEFORE the dynamic /:id route to prevent path conflicts in Express.
 */
'use strict';

const express = require('express');
const { verifyToken } = require('../middleware/authMiddleware');
const {
  generateDaily,
  generateWeekly,
  savePlan,
  getUserPlans,
  getPlanById,
  replaceMeal,
  deletePlan,
  getAlternatives,
} = require('../controllers/mealPlanController');

const router = express.Router();

// All meal-plan routes are protected
router.use(verifyToken);

// ── Static / action routes (must come before /:id) ────────────────────────────

// Generate plans (not saved to DB — preview only)
router.post('/generate/daily',  generateDaily);
router.post('/generate/weekly', generateWeekly);

// Get alternative recipes for the Replace Meal modal
router.get('/alternatives', getAlternatives);

// ── CRUD routes for saved plans ───────────────────────────────────────────────

router.get('/',    getUserPlans);
router.post('/',   savePlan);
router.get('/:id', getPlanById);
router.delete('/:id', deletePlan);

// Replace a single meal item within a saved plan
router.put('/:id/items/:itemId', replaceMeal);

module.exports = router;

