/**
 * budgetService.js
 * Day 7 – Smart Food Budget Management API Service
 * Interacts with /api/budget and /api/expenses via configured Axios instance.
 */
import api from './api';

// ── Budget Endpoints (Module A) ───────────────────────────────────────────────

export const saveBudget = async (budgetData) => {
  const response = await api.post('/budget', budgetData);
  return response.data;
};

export const getUserBudgets = async () => {
  const response = await api.get('/budget');
  return response.data;
};

export const updateBudget = async (id, data) => {
  const response = await api.put(`/budget/${id}`, data);
  return response.data;
};

export const deleteBudget = async (id) => {
  const response = await api.delete(`/budget/${id}`);
  return response.data;
};

// ── Grocery Cost Management (Module B) ────────────────────────────────────────

export const getGroceryCost = async (groceryListId) => {
  const response = await api.get(`/budget/grocery-cost/${groceryListId}`);
  return response.data;
};

export const updateGroceryItemPrice = async (itemId, estimatedUnitPrice) => {
  const response = await api.put(`/budget/grocery-items/${itemId}/price`, {
    estimated_unit_price: estimatedUnitPrice,
  });
  return response.data;
};

// ── Actual Expense Tracking (Module C) ────────────────────────────────────────

export const recordExpense = async (payload) => {
  const response = await api.post('/expenses', payload);
  return response.data;
};

export const getUserExpenses = async (params = {}) => {
  const response = await api.get('/expenses', { params });
  return response.data;
};

export const getExpenseById = async (id) => {
  const response = await api.get(`/expenses/${id}`);
  return response.data;
};

export const updateExpense = async (id, payload) => {
  const response = await api.put(`/expenses/${id}`, payload);
  return response.data;
};

export const deleteExpense = async (id) => {
  const response = await api.delete(`/expenses/${id}`);
  return response.data;
};

// ── Dashboard Analytics & Summaries (Modules D, E, F, G) ─────────────────────

export const getBudgetSummary = async (period = 'monthly') => {
  const response = await api.get('/budget/summary', { params: { period } });
  return response.data;
};

export const getSpendingTrends = async () => {
  const response = await api.get('/budget/trends');
  return response.data;
};

export const getCategoryExpenseSummary = async (period = null) => {
  const response = await api.get('/budget/category-summary', { params: { period } });
  return response.data;
};

export const getBudgetAlerts = async (period = 'monthly') => {
  const response = await api.get('/budget/alerts', { params: { period } });
  return response.data;
};

// ── Meal Cost Estimation (Module H) ───────────────────────────────────────────

export const getMealPlanCost = async (mealPlanId) => {
  const response = await api.get(`/budget/meal-cost/${mealPlanId}`);
  return response.data;
};
