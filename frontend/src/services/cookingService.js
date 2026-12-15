/**
 * cookingService.js
 * Day 5 – Hybrid Smart Cooking Assistant API Client
 * Uses the configured Axios instance with credentials for authenticated profile context.
 */
import api from './api';

/**
 * Fetch smart preparation guidance for a recipe.
 */
export const getRecipeGuidance = async (recipeId) => {
  const response = await api.get(`/cooking/recipe/${recipeId}/guidance`);
  return response.data;
};

/**
 * Fetch ingredient substitutions filtered by user profile allergies and restrictions.
 */
export const getSubstitutions = async ({ ingredient_name = null, recipe_id = null }) => {
  const response = await api.post('/cooking/substitutions', {
    ingredient_name,
    recipe_id,
  });
  return response.data;
};

/**
 * Fetch the 7 core cooking methods explanations.
 */
export const getCookingMethods = async () => {
  const response = await api.get('/cooking/methods');
  return response.data;
};

/**
 * Fetch healthy cooking recommendations tailored to a recipe.
 */
export const getHealthyTips = async (recipeId) => {
  const response = await api.get(`/cooking/tips/${recipeId}`);
  return response.data;
};

/**
 * Send a question to the Hybrid AI Cooking Chat Assistant.
 */
export const sendChatMessage = async ({ message, recipe_id = null }) => {
  const response = await api.post('/cooking/chat', {
    message,
    recipe_id,
  });
  return response.data;
};

/**
 * Retrieve saved cooking chat history for a recipe.
 */
export const getChatHistory = async (recipeId = null) => {
  const url = recipeId ? `/cooking/chat/${recipeId}` : '/cooking/chat';
  const response = await api.get(url);
  return response.data;
};

export default {
  getRecipeGuidance,
  getSubstitutions,
  getCookingMethods,
  getHealthyTips,
  sendChatMessage,
  getChatHistory,
};
