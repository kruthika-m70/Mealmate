/**
 * budgetController.js
 * Day 7 – Smart Food Budget Management Controller
 *
 * Handles HTTP requests for:
 * - Budget creation, updates, and period retrieval
 * - Grocery cost estimation with manual unit price inputs
 * - Actual purchase recording and receipt management
 * - Budget utilization monitoring, warnings, and spending trends
 * - Category-wise expenditure breakdown
 * - Meal plan ingredient and per-serving cost estimation
 */
'use strict';

const budgetModel = require('../models/budgetModel');
const { logActivity } = require('../services/auditService');

// ── Helper ────────────────────────────────────────────────────────────────────
const send = (res, statusCode, success, message, data = null) => {
  const payload = { success, message };
  if (data !== null) payload.data = data;
  return res.status(statusCode).json(payload);
};

// ── Budget Controllers (Module A) ─────────────────────────────────────────────

const upsertBudget = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { budget_period, budget_amount, start_date, end_date } = req.body;

    if (!budget_period || !['daily', 'weekly', 'monthly'].includes(String(budget_period).toLowerCase())) {
      return send(res, 400, false, 'Valid budget_period is required (daily, weekly, or monthly).');
    }

    if (budget_amount === undefined || isNaN(Number(budget_amount)) || Number(budget_amount) <= 0) {
      return send(res, 400, false, 'Valid positive budget_amount is required.');
    }

    const budget = await budgetModel.upsertBudget(userId, {
      budget_period: String(budget_period).toLowerCase(),
      budget_amount: Number(budget_amount),
      start_date,
      end_date,
    });

    await logActivity({
      userId,
      userEmail: req.user.email,
      userRole: req.user.role || 'user',
      actionType: 'UPDATE',
      moduleName: 'Budget',
      description: `User set ${String(budget_period).toLowerCase()} food budget to ₹${Number(budget_amount).toFixed(2)}`,
      recordId: budget?.id,
    });

    return send(res, 201, true, `${budget.budget_period} budget saved successfully.`, budget);
  } catch (err) {
    next(err);
  }
};

const getUserBudgets = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const budgets = await budgetModel.getUserBudgets(userId);
    return send(res, 200, true, 'User food budgets retrieved.', budgets);
  } catch (err) {
    next(err);
  }
};

const updateBudget = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const id = Number(req.params.id);
    const { budget_amount, start_date, end_date } = req.body;

    if (!id || isNaN(id)) {
      return send(res, 400, false, 'Invalid budget ID.');
    }

    if (budget_amount === undefined || isNaN(Number(budget_amount)) || Number(budget_amount) <= 0) {
      return send(res, 400, false, 'Valid positive budget_amount is required.');
    }

    const updated = await budgetModel.updateBudgetById(id, userId, {
      budget_amount: Number(budget_amount),
      start_date,
      end_date,
    });

    if (!updated) {
      return send(res, 404, false, 'Budget not found or access denied.');
    }

    return send(res, 200, true, 'Budget updated successfully.', updated);
  } catch (err) {
    next(err);
  }
};

const deleteBudget = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const id = Number(req.params.id);

    if (!id || isNaN(id)) {
      return send(res, 400, false, 'Invalid budget ID.');
    }

    const deleted = await budgetModel.deleteBudgetById(id, userId);
    if (!deleted) {
      return send(res, 404, false, 'Budget not found or access denied.');
    }

    return send(res, 200, true, 'Budget deleted successfully.');
  } catch (err) {
    next(err);
  }
};

// ── Grocery Cost Controllers (Module B) ───────────────────────────────────────

const updateGroceryItemPrice = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const itemId = Number(req.params.itemId);
    const { estimated_unit_price } = req.body;

    if (!itemId || isNaN(itemId)) {
      return send(res, 400, false, 'Invalid grocery item ID.');
    }

    const updated = await budgetModel.updateGroceryItemPrice(itemId, userId, estimated_unit_price);
    if (!updated) {
      return send(res, 404, false, 'Grocery item not found or access denied.');
    }

    return send(res, 200, true, 'Estimated item price updated.', updated);
  } catch (err) {
    next(err);
  }
};

const getGroceryCost = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const groceryListId = Number(req.params.groceryListId);

    if (!groceryListId || isNaN(groceryListId)) {
      return send(res, 400, false, 'Invalid grocery list ID.');
    }

    const costData = await budgetModel.getGroceryCost(groceryListId, userId);
    if (!costData) {
      return send(res, 404, false, 'Grocery list not found or access denied.');
    }

    return send(res, 200, true, 'Grocery list cost calculation retrieved.', costData);
  } catch (err) {
    next(err);
  }
};

// ── Expense Controllers (Module C) ────────────────────────────────────────────

const recordExpense = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { grocery_list_id, expense_date, total_amount, notes, items } = req.body;

    const expense = await budgetModel.recordExpense(userId, {
      grocery_list_id: grocery_list_id ? Number(grocery_list_id) : null,
      expense_date,
      total_amount,
      notes,
      items,
    });

    return send(res, 201, true, 'Grocery expense recorded successfully.', expense);
  } catch (err) {
    next(err);
  }
};

const getUserExpenses = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { startDate, endDate, limit, offset } = req.query;

    const result = await budgetModel.getUserExpenses(userId, {
      startDate,
      endDate,
      limit: limit ? Number(limit) : 50,
      offset: offset ? Number(offset) : 0,
    });

    return send(res, 200, true, 'User grocery expenses retrieved.', result);
  } catch (err) {
    next(err);
  }
};

const getExpenseById = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const id = Number(req.params.id);

    if (!id || isNaN(id)) {
      return send(res, 400, false, 'Invalid expense ID.');
    }

    const expense = await budgetModel.getExpenseById(id, userId);
    if (!expense) {
      return send(res, 404, false, 'Expense receipt not found or access denied.');
    }

    return send(res, 200, true, 'Expense details retrieved.', expense);
  } catch (err) {
    next(err);
  }
};

const updateExpense = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const id = Number(req.params.id);

    if (!id || isNaN(id)) {
      return send(res, 400, false, 'Invalid expense ID.');
    }

    const updated = await budgetModel.updateExpense(id, userId, req.body);
    if (!updated) {
      return send(res, 404, false, 'Expense not found or access denied.');
    }

    return send(res, 200, true, 'Expense updated successfully.', updated);
  } catch (err) {
    next(err);
  }
};

const deleteExpense = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const id = Number(req.params.id);

    if (!id || isNaN(id)) {
      return send(res, 400, false, 'Invalid expense ID.');
    }

    const deleted = await budgetModel.deleteExpense(id, userId);
    if (!deleted) {
      return send(res, 404, false, 'Expense not found or access denied.');
    }

    return send(res, 200, true, 'Expense deleted successfully.');
  } catch (err) {
    next(err);
  }
};

// ── Dashboard & Analytics Controllers (Modules D, E, F, G) ────────────────────

const getBudgetSummary = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const period = req.query.period || 'monthly';

    const summary = await budgetModel.getBudgetSummary(userId, period);
    return send(res, 200, true, 'Food budget summary retrieved.', summary);
  } catch (err) {
    next(err);
  }
};

const getSpendingTrends = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const trends = await budgetModel.getSpendingTrends(userId);
    return send(res, 200, true, 'Spending trends retrieved.', trends);
  } catch (err) {
    next(err);
  }
};

const getCategoryExpenseSummary = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const period = req.query.period || null;

    const breakdown = await budgetModel.getCategoryExpenseSummary(userId, period);
    return send(res, 200, true, 'Category-wise spending summary retrieved.', breakdown);
  } catch (err) {
    next(err);
  }
};

const getBudgetAlerts = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const period = req.query.period || 'monthly';

    const alerts = await budgetModel.getBudgetAlertsAndSuggestions(userId, period);
    return send(res, 200, true, 'Budget alerts and suggestions retrieved.', alerts);
  } catch (err) {
    next(err);
  }
};

// ── Meal Cost Controller (Module H) ───────────────────────────────────────────

const getMealPlanCost = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const mealPlanId = Number(req.params.mealPlanId);

    if (!mealPlanId || isNaN(mealPlanId)) {
      return send(res, 400, false, 'Invalid meal plan ID.');
    }

    const costEstimate = await budgetModel.getMealPlanCost(mealPlanId, userId);
    if (!costEstimate) {
      return send(res, 404, false, 'Meal plan not found or access denied.');
    }

    return send(res, 200, true, 'Meal plan cost estimation calculated.', costEstimate);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  upsertBudget,
  getUserBudgets,
  updateBudget,
  deleteBudget,
  updateGroceryItemPrice,
  getGroceryCost,
  recordExpense,
  getUserExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getBudgetSummary,
  getSpendingTrends,
  getCategoryExpenseSummary,
  getBudgetAlerts,
  getMealPlanCost,
};
