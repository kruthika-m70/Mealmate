/**
 * smartAssistantService.js
 * Frontend API service for MealMate Smart Nutrition Assistant.
 */
import api from './api';

export const sendChatMessage = async ({ message, conversation_id = null, language = 'en' }) => {
  const response = await api.post('/assistant/chat', {
    message,
    conversation_id,
    language,
  });
  return response.data;
};

export const getChatHistory = async (conversationId = null) => {
  const params = conversationId ? { conversation_id: conversationId } : {};
  const response = await api.get('/assistant/history', { params });
  return response.data;
};

export const clearChatHistory = async (conversationId = null) => {
  const params = conversationId ? { conversation_id: conversationId } : {};
  const response = await api.delete('/assistant/history', { params });
  return response.data;
};

export const getSuggestedPrompts = async () => {
  const response = await api.get('/assistant/suggestions');
  return response.data;
};

export const confirmSaveMealPlan = async (planData) => {
  const response = await api.post('/assistant/actions/meal-plan', planData);
  return response.data;
};

export const confirmGroceryAction = async (actionData) => {
  const response = await api.post('/assistant/actions/grocery', actionData);
  return response.data;
};
