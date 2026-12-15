/**
 * MealMate – Day 11: Health Tips & Recommendations Controller
 * Endpoints for personalized tips, goal recommendations, recipe suggestions,
 * hydration/activity guidance, daily/weekly insights, saved tips, and feedback.
 */
const {
  getPersonalizedHealthTips,
  getTipsByCategory,
  getGoalBasedRecommendations,
  getPersonalizedRecipes,
  getHydrationRecommendations,
  getActivityRecommendations,
  getDailyHealthInsights,
  getWeeklyHealthInsights,
  saveHealthTip,
  getSavedHealthTips,
  removeSavedHealthTip,
  recordTipFeedback,
} = require('../models/healthTipsModel');

// ─────────────────────────────────────────────────────────────
// Personalized & Category Tips
// ─────────────────────────────────────────────────────────────

const getPersonalizedTipsHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getPersonalizedHealthTips(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getTipsByCategoryHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const category = req.params.category;
    const validCategories = ['Nutrition', 'Hydration', 'Physical Activity', 'Meal Planning', 'Healthy Cooking', 'General Wellness'];

    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category. Must be one of: ${validCategories.join(', ')}`,
      });
    }

    const tips = await getTipsByCategory(userId, category);
    return res.status(200).json({ success: true, count: tips.length, data: tips });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Goal & Recipe Recommendations
// ─────────────────────────────────────────────────────────────

const getGoalRecommendationsHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const data = await getGoalBasedRecommendations(userId);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getRecommendedRecipesHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { category, limit } = req.query;
    const recipes = await getPersonalizedRecipes(userId, {
      category,
      limit: limit ? parseInt(limit, 10) : 6,
    });
    return res.status(200).json({ success: true, count: recipes.length, data: recipes });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Hydration & Activity
// ─────────────────────────────────────────────────────────────

const getHydrationHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getHydrationRecommendations(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getActivityHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getActivityRecommendations(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Daily & Weekly Insights
// ─────────────────────────────────────────────────────────────

const getDailyInsightsHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const date = req.query.date || new Date();
    const data = await getDailyHealthInsights(userId, date);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

const getWeeklyInsightsHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const endDate = req.query.end_date || new Date();
    const data = await getWeeklyHealthInsights(userId, endDate);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Saved Health Tips
// ─────────────────────────────────────────────────────────────

const getSavedTipsHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const category = req.query.category || null;
    const tips = await getSavedHealthTips(userId, category);
    return res.status(200).json({ success: true, count: tips.length, data: tips });
  } catch (err) {
    next(err);
  }
};

const saveTipHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { health_tip_id } = req.body;

    if (!health_tip_id) {
      return res.status(400).json({ success: false, message: 'health_tip_id is required' });
    }

    const result = await saveHealthTip(userId, health_tip_id);
    return res.status(201).json({
      success: true,
      message: 'Health tip saved successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const removeSavedTipHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const id = parseInt(req.params.id, 10);
    const result = await removeSavedHealthTip(userId, id);
    return res.status(200).json({
      success: true,
      message: 'Saved health tip removed.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// Feedback
// ─────────────────────────────────────────────────────────────

const submitFeedbackHandler = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { health_tip_id, is_helpful, feedback_text } = req.body;

    if (!health_tip_id) {
      return res.status(400).json({ success: false, message: 'health_tip_id is required' });
    }

    const result = await recordTipFeedback(userId, { health_tip_id, is_helpful, feedback_text });
    return res.status(200).json({
      success: true,
      message: 'Thank you for your feedback.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPersonalizedTipsHandler,
  getTipsByCategoryHandler,
  getGoalRecommendationsHandler,
  getRecommendedRecipesHandler,
  getHydrationHandler,
  getActivityHandler,
  getDailyInsightsHandler,
  getWeeklyInsightsHandler,
  getSavedTipsHandler,
  saveTipHandler,
  removeSavedTipHandler,
  submitFeedbackHandler,
};
