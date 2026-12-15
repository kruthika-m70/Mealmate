/**
 * mealPlanController.js
 * Day 4 – Personalized Meal Planning System
 *
 * Handles HTTP request/response logic for all meal plan endpoints.
 * All endpoints require authentication (verifyToken middleware).
 * user_id is ALWAYS taken from req.user.userId (never from request body).
 */
'use strict';

const mealPlanModel = require('../models/mealPlanModel');

// ─── Helper ───────────────────────────────────────────────────────────────────
const send = (res, statusCode, success, message, data = null) => {
  const payload = { success, message };
  if (data !== null) payload.data = data;
  return res.status(statusCode).json(payload);
};

// ─── Controllers ─────────────────────────────────────────────────────────────

/**
 * POST /api/meal-plans/generate/daily
 * Body: { date?: "YYYY-MM-DD" }
 */
const generateDaily = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date   = req.body.date || null;
    const plan   = await mealPlanModel.generateDailyPlan(userId, date);
    return send(res, 200, true, 'Daily meal plan generated successfully.', plan);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/meal-plans/generate/weekly
 * Body: { start_date?: "YYYY-MM-DD" }
 */
const generateWeekly = async (req, res, next) => {
  try {
    const userId    = req.user.userId;
    const startDate = req.body.start_date || null;
    const plan      = await mealPlanModel.generateWeeklyPlan(userId, startDate);
    return send(res, 200, true, 'Weekly meal plan generated successfully.', plan);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/meal-plans
 * Body: { plan_type, plan_name?, start_date, end_date, days[] }
 * Saves a generated plan to the database.
 */
const savePlan = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { plan_type, plan_name, start_date, end_date, days } = req.body;

    if (!plan_type || !start_date || !end_date || !days || !Array.isArray(days)) {
      return send(res, 400, false, 'Missing required fields: plan_type, start_date, end_date, days.');
    }
    if (!['Daily', 'Weekly'].includes(plan_type)) {
      return send(res, 400, false, 'plan_type must be "Daily" or "Weekly".');
    }

    const planId = await mealPlanModel.saveMealPlan(userId, {
      plan_type, plan_name, start_date, end_date, days,
    });

    return send(res, 201, true, 'Meal plan saved successfully.', { id: planId });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/meal-plans
 * Returns all saved meal plans for the authenticated user (summary only).
 */
const getUserPlans = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const plans  = await mealPlanModel.getUserMealPlans(userId);
    return send(res, 200, true, 'Meal plans retrieved.', plans);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/meal-plans/:id
 * Returns a single meal plan with all items and recipe details.
 */
const getPlanById = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const planId = Number(req.params.id);
    if (!planId || isNaN(planId)) return send(res, 400, false, 'Invalid plan ID.');

    const plan = await mealPlanModel.getMealPlanById(planId, userId);
    if (!plan) return send(res, 404, false, 'Meal plan not found or access denied.');

    return send(res, 200, true, 'Meal plan retrieved.', plan);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/meal-plans/:id/items/:itemId
 * Body: { recipe_id: number }
 * Replaces one meal item in a saved plan.
 */
const replaceMeal = async (req, res, next) => {
  try {
    const userId     = req.user.userId;
    const planId     = Number(req.params.id);
    const itemId     = Number(req.params.itemId);
    const { recipe_id } = req.body;

    if (!planId || !itemId || !recipe_id) {
      return send(res, 400, false, 'Missing required fields: recipe_id.');
    }

    const updated = await mealPlanModel.replaceMealItem(planId, itemId, recipe_id, userId);
    if (updated === null) return send(res, 404, false, 'Meal plan not found or access denied.');

    return send(res, 200, true, 'Meal updated successfully.');
  } catch (err) {
    if (err.message.includes('not found')) return send(res, 404, false, err.message);
    next(err);
  }
};

/**
 * DELETE /api/meal-plans/:id
 * Deletes a meal plan and all its items.
 */
const deletePlan = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const planId = Number(req.params.id);
    if (!planId || isNaN(planId)) return send(res, 400, false, 'Invalid plan ID.');

    const deleted = await mealPlanModel.deleteMealPlan(planId, userId);
    if (!deleted) return send(res, 404, false, 'Meal plan not found or access denied.');

    return send(res, 200, true, 'Meal plan deleted successfully.');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/meal-plans/alternatives?meal_type=Breakfast&exclude_id=3
 * Returns compatible alternative recipes for a given meal slot.
 */
const getAlternatives = async (req, res, next) => {
  try {
    const userId    = req.user.userId;
    const mealType  = req.query.meal_type;
    const excludeId = req.query.exclude_id ? Number(req.query.exclude_id) : null;

    if (!mealType) return send(res, 400, false, 'meal_type query parameter is required.');

    const alternatives = await mealPlanModel.getAlternativesForMealType(userId, mealType, excludeId);
    return send(res, 200, true, 'Alternative recipes retrieved.', alternatives);
  } catch (err) {
    if (err.message.includes('Unknown meal type')) return send(res, 400, false, err.message);
    next(err);
  }
};

module.exports = {
  generateDaily,
  generateWeekly,
  savePlan,
  getUserPlans,
  getPlanById,
  replaceMeal,
  deletePlan,
  getAlternatives,
};

