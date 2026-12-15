/**
 * MealMate – Day 10: Nutrition Controller
 * Endpoints for personalized targets, recipe nutrition, food consumption tracking,
 * meal analysis, balance observations, reports, and recipe suggestions.
 */
const {
  getNutritionTargets,
  updateNutritionGoals,
  getRecipeNutritionDetails,
  logFoodConsumption,
  updateFoodConsumption,
  deleteFoodConsumption,
  getFoodConsumptionByDate,
  getDailyNutritionSummary,
  getMealWiseAnalysis,
  getNutritionBalanceAnalysis,
  getNutritionSuggestions,
  getWeeklyNutritionReport,
} = require('../models/nutritionModel');

// ─────────────────────────────────────────────────────────────
// Nutrition Goals & Targets
// ─────────────────────────────────────────────────────────────

const getGoals = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const data = await getNutritionTargets(userId);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const updateGoals = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const updated = await updateNutritionGoals(userId, req.body);
    return res.status(200).json({
      success: true,
      message: 'Nutrition goals updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Recipe Nutrition Details
// ─────────────────────────────────────────────────────────────

const getRecipeNutrition = async (req, res, next) => {
  try {
    const recipeId = parseInt(req.params.recipeId, 10);
    if (isNaN(recipeId) || recipeId <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid recipe ID.' });
    }

    const data = await getRecipeNutritionDetails(recipeId);
    if (!data) {
      return res.status(404).json({ success: false, message: 'Recipe not found.' });
    }

    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Food Consumption Tracking
// ─────────────────────────────────────────────────────────────

const getConsumption = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getFoodConsumptionByDate(userId, date);
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

const createConsumption = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const result = await logFoodConsumption(userId, req.body);
    return res.status(201).json({
      success: true,
      message: 'Food consumption logged successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const editConsumption = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const id = parseInt(req.params.id, 10);
    const updated = await updateFoodConsumption(userId, id, req.body);
    return res.status(200).json({
      success: true,
      message: 'Food consumption updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

const removeConsumption = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const id = parseInt(req.params.id, 10);
    const result = await deleteFoodConsumption(userId, id);
    return res.status(200).json({
      success: true,
      message: 'Food consumption record deleted.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Daily Summary & Meal-Wise Analysis
// ─────────────────────────────────────────────────────────────

const getDailySummary = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getDailyNutritionSummary(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getMealAnalysis = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getMealWiseAnalysis(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Balance Observations & Recipe Suggestions
// ─────────────────────────────────────────────────────────────

const getBalanceAnalysis = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getNutritionBalanceAnalysis(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getSuggestions = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getNutritionSuggestions(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Reports
// ─────────────────────────────────────────────────────────────

const getDailyReport = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getDailyNutritionSummary(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getWeeklyReport = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const endDate = req.query.end_date || new Date();
    const data = await getWeeklyNutritionReport(userId, endDate);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getGoals,
  updateGoals,
  getRecipeNutrition,
  getConsumption,
  createConsumption,
  editConsumption,
  removeConsumption,
  getDailySummary,
  getMealAnalysis,
  getBalanceAnalysis,
  getSuggestions,
  getDailyReport,
  getWeeklyReport,
};
