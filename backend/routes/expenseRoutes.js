/**
 * expenseRoutes.js
 * Day 7 – Actual Grocery Expense Tracking Routes
 *
 * All endpoints require JWT authentication via verifyToken middleware.
 */
'use strict';

const express = require('express');
const { verifyToken } = require('../middleware/authMiddleware');
const {
  recordExpense,
  getUserExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
} = require('../controllers/budgetController');

const router = express.Router();

router.use(verifyToken);

router.post('/', recordExpense);
router.get('/', getUserExpenses);
router.get('/:id', getExpenseById);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

module.exports = router;
