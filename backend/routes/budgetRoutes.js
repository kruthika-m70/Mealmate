/**
 * budgetRoutes.js
 * Day 7 – Smart Food Budget Management Routes
 *
 * All endpoints require JWT authentication via verifyToken middleware.
 */
'use strict';

const express = require('express');
const { verifyToken } = require('../middleware/authMiddleware');
const {
  upsertBudget,
  getUserBudgets,
  updateBudget,
  deleteBudget,
  updateGroceryItemPrice,
  getGroceryCost,
  getBudgetSummary,
  getSpendingTrends,
  getCategoryExpenseSummary,
  getBudgetAlerts,
  getMealPlanCost,
} = require('../controllers/budgetController');

const router = express.Router();

router.use(verifyToken);

// Budget Analytics & Dashboard (placed before param routes)
router.get('/summary', getBudgetSummary);
router.get('/trends', getSpendingTrends);
router.get('/category-summary', getCategoryExpenseSummary);
router.get('/alerts', getBudgetAlerts);

// Grocery Cost Integration (Module B)
router.get('/grocery-cost/:groceryListId', getGroceryCost);
router.put('/grocery-items/:itemId/price', updateGroceryItemPrice);

// Meal Cost Estimation (Module H)
router.get('/meal-cost/:mealPlanId', getMealPlanCost);

// Budget CRUD (Module A)
router.post('/', upsertBudget);
router.get('/', getUserBudgets);
router.put('/:id', updateBudget);
router.delete('/:id', deleteBudget);

module.exports = router;
