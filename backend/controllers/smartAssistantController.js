/**
 * smartAssistantController.js
 * MealMate Smart Nutrition Assistant – REST API Controller
 *
 * Enforces input validation, length limits, user-level authorization (req.user.userId),
 * and safe error handling without exposing sensitive internal data.
 */
'use strict';

const smartAssistantService = require('../services/smartAssistantService');

const MAX_MESSAGE_LENGTH = 1000;
const SUPPORTED_LANGUAGES = ['en'];

/**
 * POST /api/assistant/chat
 * Access: Public (Guest gets general info; Authenticated user gets personalized DB features)
 */
const chat = async (req, res, next) => {
  try {
    const userId = req.user ? req.user.userId : null;
    const { message, conversation_id, language } = req.body || {};

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid message.',
      });
    }

    const sanitizedMessage = message.trim();
    if (sanitizedMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Message is too long. Maximum ${MAX_MESSAGE_LENGTH} characters allowed.`,
      });
    }

    const validLang = SUPPORTED_LANGUAGES.includes(language) ? language : 'en';
    const parsedConvId = conversation_id ? parseInt(conversation_id, 10) : null;

    const responseData = await smartAssistantService.processChat({
      userId,
      message: sanitizedMessage,
      conversationId: parsedConvId && !isNaN(parsedConvId) ? parsedConvId : null,
      language: validLang,
    });

    return res.status(200).json({
      success: true,
      data: responseData,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/assistant/history
 * Access: Protected (Authenticated users only)
 */
const getHistory = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const conversationId = req.query.conversation_id ? parseInt(req.query.conversation_id, 10) : null;
    const history = await smartAssistantService.getConversationHistory(
      userId,
      conversationId && !isNaN(conversationId) ? conversationId : null
    );

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/assistant/history
 * Access: Protected (Deletes ONLY user's own assistant conversation history)
 */
const deleteHistory = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const conversationId = req.query.conversation_id ? parseInt(req.query.conversation_id, 10) : null;
    await smartAssistantService.clearConversationHistory(
      userId,
      conversationId && !isNaN(conversationId) ? conversationId : null
    );

    return res.status(200).json({
      success: true,
      message: 'Assistant conversation history cleared.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/assistant/suggestions
 * Access: Public (Enhanced when authenticated)
 */
const getSuggestions = async (req, res) => {
  const isAuthenticated = Boolean(req.user && req.user.userId);
  const suggestions = smartAssistantService.getSuggestedPrompts(isAuthenticated);
  return res.status(200).json({
    success: true,
    data: suggestions,
  });
};

/**
 * POST /api/assistant/actions/meal-plan
 * Access: Protected (Confirmed save of a previewed meal plan)
 */
const confirmMealPlanAction = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const result = await smartAssistantService.confirmSaveMealPlan(userId, req.body);
    return res.status(201).json({
      success: true,
      message: 'Meal plan saved successfully to your MealMate Meal Planner!',
      data: result,
    });
  } catch (error) {
    if (error.message && error.message.includes('Invalid')) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
};

/**
 * POST /api/assistant/actions/grocery
 * Access: Protected (Confirmed grocery list create/add/remove)
 */
const confirmGroceryAction = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const result = await smartAssistantService.confirmGroceryAction(userId, req.body);
    return res.status(200).json({
      success: true,
      message: 'Grocery list updated successfully!',
      data: result,
    });
  } catch (error) {
    if (error.message && (error.message.includes('required') || error.message.includes('not found') || error.message.includes('Unsupported'))) {
      return res.status(400).json({ success: false, message: error.message });
    }
    next(error);
  }
};

module.exports = {
  chat,
  getHistory,
  deleteHistory,
  getSuggestions,
  confirmMealPlanAction,
  confirmGroceryAction,
};
