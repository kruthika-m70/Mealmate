/**
 * MealMate – Day 11: Health Tips & Recommendations API Client
 * Interacts with /api/health-tips endpoints.
 */
import api from './api';

// Module 1: Personalized Health Tips
export const getPersonalizedHealthTips = (date) =>
  api.get('/health-tips/personalized', { params: date ? { date } : {} });

// Category Filtering
export const getHealthTipsByCategory = (category) =>
  api.get(`/health-tips/category/${encodeURIComponent(category)}`);

// Module 2: Goal-Based Recommendations
export const getGoalRecommendations = () =>
  api.get('/health-tips/goals');

// Module 3: Allergy-Aware Recipe Recommendations
export const getRecommendedRecipes = (params = {}) =>
  api.get('/health-tips/recipes', { params });

// Module 4: Hydration Guidance
export const getHydrationGuidance = (date) =>
  api.get('/health-tips/hydration', { params: date ? { date } : {} });

// Module 5: Activity Guidance
export const getActivityGuidance = (date) =>
  api.get('/health-tips/activity', { params: date ? { date } : {} });

// Module 6: Daily Health Insights
export const getDailyHealthInsights = (date) =>
  api.get('/health-tips/insights/daily', { params: date ? { date } : {} });

// Module 7: Weekly Health Insights
export const getWeeklyHealthInsights = (endDate) =>
  api.get('/health-tips/insights/weekly', { params: endDate ? { end_date: endDate } : {} });

// Module 8: Save & Manage Health Tips
export const getSavedHealthTips = (category) =>
  api.get('/health-tips/saved', { params: category ? { category } : {} });

export const saveHealthTip = (healthTipId) =>
  api.post('/health-tips/saved', { health_tip_id: healthTipId });

export const removeSavedHealthTip = (savedIdOrTipId) =>
  api.delete(`/health-tips/saved/${savedIdOrTipId}`);

export const submitHealthTipFeedback = (healthTipId, isHelpful, feedbackText = '') =>
  api.post('/health-tips/feedback', {
    health_tip_id: healthTipId,
    is_helpful: isHelpful,
    feedback_text: feedbackText,
  });
