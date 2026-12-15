/**
 * Recipe Controller
 * Handles recipe listing, filtering, detail retrieval, and favorite management.
 */
const recipeModel = require('../models/recipeModel');
const profileModel = require('../models/profileModel');

/**
 * @desc    Retrieve recipes with filters, search, allergen exclusions, and optional user profile match
 * @route   GET /api/recipes
 * @access  Public (Enhanced when authenticated)
 */
const getRecipes = async (req, res, next) => {
  try {
    const currentUserId = req.user ? req.user.userId : null;
    const filters = { ...req.query };

    // If profile_match is requested and user is authenticated, merge user's Day 2 profile preferences
    if (filters.profile_match === 'true' && currentUserId) {
      const profile = await profileModel.getProfileByUserId(currentUserId);
      if (profile) {
        if (!filters.dietary_type && profile.dietary_preference) {
          filters.dietary_type = profile.dietary_preference;
        }

        if (profile.food_allergies && profile.food_allergies.length > 0) {
          const userAllergies = Array.isArray(profile.food_allergies)
            ? profile.food_allergies
            : [profile.food_allergies];
          filters.exclude_allergies = filters.exclude_allergies
            ? [...new Set([...userAllergies, ...[].concat(filters.exclude_allergies)])]
            : userAllergies;
        }

        if (profile.food_restrictions && profile.food_restrictions.length > 0) {
          const userRestrictions = Array.isArray(profile.food_restrictions)
            ? profile.food_restrictions
            : [profile.food_restrictions];
          filters.exclude_restrictions = filters.exclude_restrictions
            ? [...new Set([...userRestrictions, ...[].concat(filters.exclude_restrictions)])]
            : userRestrictions;
        }
      }
    }

    const recipes = await recipeModel.getAllRecipes(filters, currentUserId);

    return res.status(200).json({
      success: true,
      count: recipes.length,
      data: recipes,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve recipe details by ID including ingredients and nutritional breakdown
 * @route   GET /api/recipes/:id
 * @access  Public (Enhanced when authenticated)
 */
const getRecipeById = async (req, res, next) => {
  try {
    const recipeId = parseInt(req.params.id, 10);
    if (isNaN(recipeId) || recipeId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid recipe ID provided. Recipe ID must be a positive integer.',
      });
    }

    const currentUserId = req.user ? req.user.userId : null;
    const recipe = await recipeModel.getRecipeById(recipeId, currentUserId);

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: `Recipe with ID #${recipeId} was not found.`,
      });
    }

    // Check user profile for allergen warnings
    let userAllergenWarnings = [];
    if (currentUserId) {
      const profile = await profileModel.getProfileByUserId(currentUserId);
      if (profile && Array.isArray(profile.food_allergies)) {
        const userAllergiesClean = profile.food_allergies
          .map(a => String(a).toLowerCase())
          .filter(a => !/no known|none|no allergy/i.test(a));

        if (recipe.allergens && recipe.allergens.length > 0) {
          userAllergenWarnings = recipe.allergens.filter(a =>
            userAllergiesClean.some(ua => ua.includes(a.toLowerCase()) || a.toLowerCase().includes(ua))
          );
        }
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        ...recipe,
        user_allergen_warnings: userAllergenWarnings,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve the authenticated user's favorite recipes
 * @route   GET /api/recipes/favorites
 * @access  Private (JWT Protected)
 */
const getFavorites = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const favorites = await recipeModel.getUserFavorites(userId);

    return res.status(200).json({
      success: true,
      count: favorites.length,
      data: favorites,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a recipe to user favorites
 * @route   POST /api/recipes/:id/favorite
 * @access  Private (JWT Protected)
 */
const addFavorite = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const recipeId = parseInt(req.params.id, 10);

    if (isNaN(recipeId) || recipeId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid recipe ID. Recipe ID must be a positive integer.',
      });
    }

    const result = await recipeModel.addFavorite(userId, recipeId);

    if (result.notFound) {
      return res.status(404).json({
        success: false,
        message: `Recipe with ID #${recipeId} not found.`,
      });
    }

    return res.status(result.alreadyExisted ? 200 : 201).json({
      success: true,
      message: result.message,
      data: {
        recipe_id: recipeId,
        recipe_name: result.recipeName,
        is_favorite: true,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove a recipe from user favorites
 * @route   DELETE /api/recipes/:id/favorite
 * @access  Private (JWT Protected)
 */
const removeFavorite = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const recipeId = parseInt(req.params.id, 10);

    if (isNaN(recipeId) || recipeId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid recipe ID. Recipe ID must be a positive integer.',
      });
    }

    const result = await recipeModel.removeFavorite(userId, recipeId);

    return res.status(200).json({
      success: true,
      message: result.message,
      data: {
        recipe_id: recipeId,
        is_favorite: false,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRecipes,
  getRecipeById,
  getFavorites,
  addFavorite,
  removeFavorite,
};

