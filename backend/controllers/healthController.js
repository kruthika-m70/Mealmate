/**
 * MealMate – Day 9: Health Controller
 * Implements REST endpoints for Personalized Health Dashboard, Nutrition, Water, Steps, Weight & Goals.
 */
const {
  getHealthGoals,
  updateHealthGoals,
  calculateEstimatedTargets,
  recordMealConsumption,
  updateMealConsumptionStatus,
  getMealConsumptionForDate,
  addWaterIntake,
  getWaterIntakeForDate,
  updateWaterIntake,
  deleteWaterIntake,
  recordDailySteps,
  getDailyStepsForDate,
  getStepsHistory,
  recordWeight,
  getWeightHistory,
  updateWeight,
  deleteWeight,
  getDailyReport,
  getWeeklyReport,
  getHealthDashboardOverview,
} = require('../models/healthModel');

// ─────────────────────────────────────────────────────────────
// Dashboard Overview & Summary
// ─────────────────────────────────────────────────────────────

const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getHealthDashboardOverview(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getTargets = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const targets = await calculateEstimatedTargets(userId);
    return res.status(200).json({ success: true, data: targets });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Goals
// ─────────────────────────────────────────────────────────────

const getGoals = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const goals = await getHealthGoals(userId);
    return res.status(200).json({ success: true, data: goals });
  } catch (err) {
    next(err);
  }
};

const updateGoals = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { water_goal_ml, step_goal, custom_calorie_target } = req.body;

    if (water_goal_ml !== undefined && (isNaN(water_goal_ml) || Number(water_goal_ml) <= 0)) {
      return res.status(400).json({ success: false, message: 'Water goal must be a positive number.' });
    }
    if (step_goal !== undefined && (isNaN(step_goal) || Number(step_goal) <= 0)) {
      return res.status(400).json({ success: false, message: 'Step goal must be a positive number.' });
    }

    const updated = await updateHealthGoals(userId, { water_goal_ml, step_goal, custom_calorie_target });
    return res.status(200).json({ success: true, message: 'Health goals updated successfully.', data: updated });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Meal Consumption
// ─────────────────────────────────────────────────────────────

const logMealConsumption = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { meal_plan_item_id, recipe_id, consumed_date, consumption_status, meal_type } = req.body;

    if (!recipe_id) {
      return res.status(400).json({ success: false, message: 'recipe_id is required.' });
    }

    const result = await recordMealConsumption(userId, {
      meal_plan_item_id,
      recipe_id,
      consumed_date: consumed_date || new Date(),
      consumption_status: consumption_status || 'consumed',
      meal_type,
    });

    return res.status(201).json({
      success: true,
      message: `Meal marked as ${result.consumption_status}.`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const updateMealStatus = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const consumptionId = parseInt(req.params.id, 10);
    const { consumption_status } = req.body;

    if (isNaN(consumptionId)) {
      return res.status(400).json({ success: false, message: 'Invalid meal consumption ID.' });
    }
    if (!consumption_status || !['consumed', 'skipped'].includes(consumption_status)) {
      return res.status(400).json({ success: false, message: "consumption_status must be 'consumed' or 'skipped'." });
    }

    const updated = await updateMealConsumptionStatus(userId, consumptionId, consumption_status);
    return res.status(200).json({ success: true, message: 'Meal status updated successfully.', data: updated });
  } catch (err) {
    next(err);
  }
};

const getMealsForDate = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getMealConsumptionForDate(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Water Tracking
// ─────────────────────────────────────────────────────────────

const logWater = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { quantity_ml, recorded_date } = req.body;

    if (!quantity_ml || isNaN(quantity_ml) || Number(quantity_ml) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid water quantity in ml is required.' });
    }

    const entry = await addWaterIntake(userId, {
      quantity_ml: Number(quantity_ml),
      recorded_date: recorded_date || new Date(),
    });

    return res.status(201).json({ success: true, message: 'Water intake recorded.', data: entry });
  } catch (err) {
    next(err);
  }
};

const getWater = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getWaterIntakeForDate(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const editWater = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const id = parseInt(req.params.id, 10);
    const { quantity_ml } = req.body;

    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid water entry ID.' });
    if (!quantity_ml || isNaN(quantity_ml) || Number(quantity_ml) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid water quantity in ml is required.' });
    }

    const updated = await updateWaterIntake(userId, id, quantity_ml);
    return res.status(200).json({ success: true, message: 'Water intake updated.', data: updated });
  } catch (err) {
    next(err);
  }
};

const removeWater = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid water entry ID.' });

    const result = await deleteWaterIntake(userId, id);
    return res.status(200).json({ success: true, message: 'Water record deleted.', data: result });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Step Tracking
// ─────────────────────────────────────────────────────────────

const logSteps = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { step_count, recorded_date } = req.body;

    if (step_count === undefined || isNaN(step_count) || Number(step_count) < 0) {
      return res.status(400).json({ success: false, message: 'Valid non-negative step_count is required.' });
    }

    const result = await recordDailySteps(userId, {
      step_count: Number(step_count),
      recorded_date: recorded_date || new Date(),
    });

    return res.status(200).json({ success: true, message: 'Daily steps recorded.', data: result });
  } catch (err) {
    next(err);
  }
};

const getSteps = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getDailyStepsForDate(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getStepsHistoryRange = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { start_date, end_date } = req.query;

    if (!start_date || !end_date) {
      return res.status(400).json({ success: false, message: 'start_date and end_date query parameters are required.' });
    }

    const history = await getStepsHistory(userId, start_date, end_date);
    return res.status(200).json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Weight Tracking
// ─────────────────────────────────────────────────────────────

const logWeight = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { weight, recorded_date, notes } = req.body;

    if (!weight || isNaN(weight) || parseFloat(weight) <= 10) {
      return res.status(400).json({ success: false, message: 'Weight must be a realistic number in kg.' });
    }

    const record = await recordWeight(userId, {
      weight: parseFloat(weight),
      recorded_date: recorded_date || new Date(),
      notes,
    });

    return res.status(201).json({ success: true, message: 'Weight recorded successfully.', data: record });
  } catch (err) {
    next(err);
  }
};

const getWeight = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const history = await getWeightHistory(userId);
    return res.status(200).json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
};

const editWeight = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const id = parseInt(req.params.id, 10);
    const { weight, recorded_date, notes } = req.body;

    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid weight ID.' });
    if (!weight || isNaN(weight) || parseFloat(weight) <= 10) {
      return res.status(400).json({ success: false, message: 'Valid weight number in kg is required.' });
    }

    const updated = await updateWeight(userId, id, { weight, recorded_date, notes });
    return res.status(200).json({ success: true, message: 'Weight updated.', data: updated });
  } catch (err) {
    next(err);
  }
};

const removeWeight = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid weight ID.' });

    const result = await deleteWeight(userId, id);
    return res.status(200).json({ success: true, message: 'Weight record deleted.', data: result });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Daily & Weekly Reports
// ─────────────────────────────────────────────────────────────

const getDailyReportHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const report = await getDailyReport(userId, date);
    return res.status(200).json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
};

const getWeeklyReportHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const endDate = req.query.end_date || new Date();
    const report = await getWeeklyReport(userId, endDate);
    return res.status(200).json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
};

module.exports = {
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
};
