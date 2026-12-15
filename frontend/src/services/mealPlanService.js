/**
 * mealPlanService.js
 * Day 4 – Frontend API service for Personalized Meal Planning System.
 * Uses the existing `api` Axios instance (HttpOnly cookie auth).
 */
import api from './api';

/**
 * Generate a daily meal plan preview (not saved to DB).
 * @param {string|null} date - Optional ISO date string "YYYY-MM-DD"
 */
export const generateDailyPlan = async (date = null) => {
  const response = await api.post('/meal-plans/generate/daily', date ? { date } : {});
  return response.data;
};

/**
 * Generate a 7-day weekly meal plan preview (not saved to DB).
 * @param {string|null} startDate - Optional ISO date string "YYYY-MM-DD"
 */
export const generateWeeklyPlan = async (startDate = null) => {
  const response = await api.post('/meal-plans/generate/weekly', startDate ? { start_date: startDate } : {});
  return response.data;
};

/**
 * Save a generated meal plan to the database.
 * @param {object} planData - { plan_type, plan_name?, start_date, end_date, days[] }
 */
export const saveMealPlan = async (planData) => {
  const response = await api.post('/meal-plans', planData);
  return response.data;
};

/**
 * Get all saved meal plans for the authenticated user (summary list).
 */
export const getSavedPlans = async () => {
  const response = await api.get('/meal-plans');
  return response.data;
};

/**
 * Get a specific saved meal plan with full details.
 * @param {number} planId
 */
export const getPlanById = async (planId) => {
  const response = await api.get(`/meal-plans/${planId}`);
  return response.data;
};

/**
 * Replace a meal item in a saved plan.
 * @param {number} planId
 * @param {number} itemId
 * @param {number} newRecipeId
 */
export const replaceMeal = async (planId, itemId, newRecipeId) => {
  const response = await api.put(`/meal-plans/${planId}/items/${itemId}`, { recipe_id: newRecipeId });
  return response.data;
};

/**
 * Delete a saved meal plan.
 * @param {number} planId
 */
export const deletePlan = async (planId) => {
  const response = await api.delete(`/meal-plans/${planId}`);
  return response.data;
};

/**
 * Get compatible alternative recipes for a given meal slot.
 * @param {string} mealType   - "Breakfast" | "Lunch" | "Evening Snacks" | "Dinner"
 * @param {number|null} excludeId - Current recipe ID to exclude from results
 */
export const getAlternatives = async (mealType, excludeId = null) => {
  const params = { meal_type: mealType };
  if (excludeId) params.exclude_id = excludeId;
  const response = await api.get('/meal-plans/alternatives', { params });
  return response.data;
};

export default {
  generateDailyPlan,
  generateWeeklyPlan,
  saveMealPlan,
  getSavedPlans,
  getPlanById,
  replaceMeal,
  deletePlan,
  getAlternatives,
};

