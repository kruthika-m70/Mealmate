/**
 * MealMate – Day 10: Nutrition Service API Client
 * Interacts with /api/nutrition endpoints for advanced nutrition management.
 */
import api from './api';

// Goals & Targets
export const getNutritionGoals = () =>
  api.get('/nutrition/goals');

export const updateNutritionGoals = (payload) =>
  api.put('/nutrition/goals', payload);

// Recipe Nutrition Details
export const getRecipeNutrition = (recipeId) =>
  api.get(`/nutrition/recipes/${recipeId}`);

// Food Intake Tracking
export const getConsumption = (date) =>
  api.get('/nutrition/consumption', { params: date ? { date } : {} });

export const logFoodConsumption = (payload) =>
  api.post('/nutrition/consumption', payload);

export const updateFoodConsumption = (id, payload) =>
  api.put(`/nutrition/consumption/${id}`, payload);

export const deleteFoodConsumption = (id) =>
  api.delete(`/nutrition/consumption/${id}`);

// Daily Summary & Meal-Wise Analysis
export const getDailyNutritionSummary = (date) =>
  api.get('/nutrition/daily-summary', { params: date ? { date } : {} });

export const getMealWiseAnalysis = (date) =>
  api.get('/nutrition/meal-analysis', { params: date ? { date } : {} });

// Balance Analysis & Suggestions
export const getNutritionBalanceAnalysis = (date) =>
  api.get('/nutrition/analysis', { params: date ? { date } : {} });

export const getNutritionSuggestions = (date) =>
  api.get('/nutrition/suggestions', { params: date ? { date } : {} });

// Reports
export const getWeeklyNutritionReport = (endDate) =>
  api.get('/nutrition/reports/weekly', { params: endDate ? { end_date: endDate } : {} });
