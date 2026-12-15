/**
 * MealMate – Day 9: Health Service API Client
 * Interacts with /api/health endpoints for tracking nutrition, water, steps, weight, and goals.
 */
import api from './api';

// Dashboard & Targets
export const getHealthDashboard = (date) =>
  api.get('/health/dashboard', { params: date ? { date } : {} });

export const getHealthTargets = () =>
  api.get('/health/targets');

// Goals
export const getHealthGoals = () =>
  api.get('/health/goals');

export const updateHealthGoals = (payload) =>
  api.put('/health/goals', payload);

// Meal Consumption
export const getMealsForDate = (date) =>
  api.get('/health/meals', { params: date ? { date } : {} });

export const logMealConsumption = (payload) =>
  api.post('/health/meals/consume', payload);

export const updateMealStatus = (id, payload) =>
  api.put(`/health/meals/${id}/status`, payload);

// Water Intake
export const getWaterForDate = (date) =>
  api.get('/health/water', { params: date ? { date } : {} });

export const logWaterIntake = (payload) =>
  api.post('/health/water', payload);

export const editWaterIntake = (id, payload) =>
  api.put(`/health/water/${id}`, payload);

export const deleteWaterIntake = (id) =>
  api.delete(`/health/water/${id}`);

// Step Tracking
export const getStepsForDate = (date) =>
  api.get('/health/steps', { params: date ? { date } : {} });

export const logDailySteps = (payload) =>
  api.post('/health/steps', payload);

export const getStepsHistory = (startDate, endDate) =>
  api.get('/health/steps/history', { params: { start_date: startDate, end_date: endDate } });

// Weight Tracking
export const getWeightHistory = () =>
  api.get('/health/weight');

export const logWeight = (payload) =>
  api.post('/health/weight', payload);

export const editWeight = (id, payload) =>
  api.put(`/health/weight/${id}`, payload);

export const deleteWeight = (id) =>
  api.delete(`/health/weight/${id}`);

// Reports
export const getDailyReport = (date) =>
  api.get('/health/reports/daily', { params: date ? { date } : {} });

export const getWeeklyReport = (endDate) =>
  api.get('/health/reports/weekly', { params: endDate ? { end_date: endDate } : {} });
