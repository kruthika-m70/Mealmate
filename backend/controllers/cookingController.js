/**
 * cookingController.js
 * Day 5 – Hybrid Smart Cooking Assistant
 *
 * Handles HTTP requests for:
 * - Recipe preparation guidance
 * - Allergy-aware ingredient substitutions
 * - Core cooking methods explanations
 * - Recipe-tailored healthy tips
 * - Hybrid AI & rule-based cooking assistant chat
 * - Persistent chat message history
 */
'use strict';

const cookingService = require('../services/cookingService');
const aiCookingService = require('../services/aiCookingService');

// ── Helper ────────────────────────────────────────────────────────────────────
const send = (res, statusCode, success, message, data = null) => {
  const payload = { success, message };
  if (data !== null) payload.data = data;
  return res.status(statusCode).json(payload);
};

// ── Controllers ──────────────────────────────────────────────────────────────

/**
 * GET /api/cooking/recipe/:recipeId/guidance
 */
const getRecipeGuidance = async (req, res, next) => {
  try {
    const recipeId = parseInt(req.params.recipeId, 10);
    if (!recipeId || isNaN(recipeId)) {
      return send(res, 400, false, 'Invalid recipe ID.');
    }

    const userId = req.user?.userId || null;
    const guidance = await cookingService.getRecipeGuidance(recipeId, userId);

    if (!guidance) {
      return send(res, 404, false, 'Recipe not found.');
    }

    return send(res, 200, true, 'Recipe guidance retrieved successfully.', guidance);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/cooking/substitutions
 * Body: { ingredient_name?: string, recipe_id?: number }
 */
const getSubstitutions = async (req, res, next) => {
  try {
    const { ingredient_name, recipe_id } = req.body;
    const userId = req.user?.userId || null;

    const parsedRecipeId = recipe_id ? parseInt(recipe_id, 10) : null;
    const results = await cookingService.getSubstitutions({
      ingredient_name: ingredient_name || null,
      recipe_id: parsedRecipeId,
      userId,
    });

    return send(res, 200, true, 'Ingredient substitutions retrieved.', results);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/cooking/methods
 */
const getCookingMethods = (req, res) => {
  const methods = cookingService.getCookingMethods();
  return send(res, 200, true, 'Cooking methods retrieved.', methods);
};

/**
 * GET /api/cooking/tips/:recipeId
 */
const getHealthyTips = async (req, res, next) => {
  try {
    const recipeId = parseInt(req.params.recipeId, 10);
    if (!recipeId || isNaN(recipeId)) {
      return send(res, 400, false, 'Invalid recipe ID.');
    }

    const userId = req.user?.userId || null;
    const tips = await cookingService.getHealthyTips(recipeId, userId);

    return send(res, 200, true, 'Healthy cooking recommendations retrieved.', tips);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/cooking/chat
 * Body: { message: string, recipe_id?: number }
 */
const handleCookingChat = async (req, res, next) => {
  try {
    const { message, recipe_id } = req.body;
    const userId = req.user?.userId || null;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return send(res, 400, false, 'Message text is required.');
    }

    const parsedRecipeId = recipe_id ? parseInt(recipe_id, 10) : null;

    // Call Hybrid Assistant (Gemini or expert culinary rule engine fallback)
    const assistantResult = await aiCookingService.getCookingAssistantResponse({
      message: message.trim(),
      recipeId: parsedRecipeId,
      userId,
    });

    // Save interaction to database if user is logged in
    if (userId) {
      try {
        await cookingService.saveChatMessage(userId, parsedRecipeId, 'user', message.trim());
        await cookingService.saveChatMessage(userId, parsedRecipeId, 'assistant', assistantResult.answer);
      } catch (dbErr) {
        console.warn('Could not save chat interaction to DB:', dbErr.message);
      }
    }

    return send(res, 200, true, 'Assistant response generated.', {
      message: assistantResult.answer,
      source: assistantResult.source,
      is_safe: assistantResult.is_safe,
      safety_warnings: assistantResult.safety_warnings || [],
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/cooking/chat/:recipeId
 */
const getChatHistory = async (req, res, next) => {
  try {
    const userId = req.user?.userId || null;
    if (!userId) {
      return send(res, 200, true, 'No history for guest user.', []);
    }

    const recipeId = req.params.recipeId ? parseInt(req.params.recipeId, 10) : null;
    const history = await cookingService.getChatHistory(userId, recipeId);

    return send(res, 200, true, 'Chat history retrieved.', history);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getRecipeGuidance,
  getSubstitutions,
  getCookingMethods,
  getHealthyTips,
  handleCookingChat,
  getChatHistory,
};
