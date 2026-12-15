/**
 * MealMate – Day 8: Recommendation Controller
 * Handles ingredient-based recipe recommendation requests.
 */
const {
  getAllIngredients,
  getRecipesByIngredients,
  getRecipeWithIngredients,
  addMissingToGroceryList,
} = require('../models/recommendationModel');

// ─────────────────────────────────────────────────────────────
// GET /api/recommendations/ingredients?search=<query>
// ─────────────────────────────────────────────────────────────
const getIngredients = async (req, res, next) => {
  try {
    const search = req.query.search || '';
    const ingredients = await getAllIngredients(search);
    return res.status(200).json({
      success: true,
      count: ingredients.length,
      data: ingredients,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// POST /api/recommendations/by-ingredients
// Body: { ingredients: [{id, name, quantity, unit}], filters: {category, sort_by, min_match_percentage} }
// ─────────────────────────────────────────────────────────────
const getRecommendations = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { ingredients = [], filters = {} } = req.body;

    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one ingredient.',
      });
    }

    // Validate min_match_percentage
    const minMatch = Number(filters.min_match_percentage) || 0;
    if (minMatch < 0 || minMatch > 100) {
      return res.status(400).json({
        success: false,
        message: 'min_match_percentage must be between 0 and 100.',
      });
    }

    const recommendations = await getRecipesByIngredients(userId, ingredients, {
      ...filters,
      min_match_percentage: minMatch,
    });

    // Group by match_category for summary
    const summary = {
      can_prepare: recommendations.filter(r => r.match_category === 'can_prepare').length,
      almost_complete: recommendations.filter(r => r.match_category === 'almost_complete').length,
      partial_match: recommendations.filter(r => r.match_category === 'partial_match').length,
      low_match: recommendations.filter(r => r.match_category === 'low_match').length,
      total: recommendations.length,
    };

    return res.status(200).json({
      success: true,
      summary,
      data: recommendations,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/recommendations/:recipeId/details
// ─────────────────────────────────────────────────────────────
const getRecipeDetails = async (req, res, next) => {
  try {
    const recipeId = parseInt(req.params.recipeId, 10);
    if (isNaN(recipeId) || recipeId <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid recipe ID.' });
    }

    const recipe = await getRecipeWithIngredients(recipeId);
    if (!recipe) {
      return res.status(404).json({ success: false, message: 'Recipe not found.' });
    }

    return res.status(200).json({ success: true, data: recipe });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────
// POST /api/recommendations/:recipeId/add-missing-ingredients
// Body: { grocery_list_id: number, missing_ingredients: [{ingredient_name, quantity, unit, category}] }
// ─────────────────────────────────────────────────────────────
const addMissingIngredients = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const recipeId = parseInt(req.params.recipeId, 10);
    const { grocery_list_id, missing_ingredients = [] } = req.body;

    if (isNaN(recipeId) || recipeId <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid recipe ID.' });
    }
    if (!grocery_list_id) {
      return res.status(400).json({ success: false, message: 'grocery_list_id is required.' });
    }
    if (!Array.isArray(missing_ingredients) || missing_ingredients.length === 0) {
      return res.status(400).json({ success: false, message: 'No ingredients provided.' });
    }

    const result = await addMissingToGroceryList(userId, grocery_list_id, missing_ingredients);

    return res.status(200).json({
      success: true,
      message: `${result.added} ingredient(s) added, ${result.skipped} skipped (already in list).`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getIngredients,
  getRecommendations,
  getRecipeDetails,
  addMissingIngredients,
};
