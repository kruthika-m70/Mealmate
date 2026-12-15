/**
 * Recipe Service
 * Handles API communication for recipe catalog, search, filtering, and favorites.
 */
import api from './api';

/**
 * Fetch recipes with optional query parameters (category, dietary_type, search, etc.)
 */
export const getRecipes = async (params = {}) => {
  const response = await api.get('/recipes', { params });
  return response.data;
};

/**
 * Fetch recipe details by ID
 */
export const getRecipeById = async (id) => {
  const response = await api.get(`/recipes/${id}`);
  return response.data;
};

/**
 * Fetch the authenticated user's favorite recipes
 */
export const getFavorites = async () => {
  const response = await api.get('/recipes/favorites');
  return response.data;
};

/**
 * Add a recipe to user favorites
 */
export const addFavorite = async (recipeId) => {
  const response = await api.post(`/recipes/${recipeId}/favorite`);
  return response.data;
};

/**
 * Remove a recipe from user favorites
 */
export const removeFavorite = async (recipeId) => {
  const response = await api.delete(`/recipes/${recipeId}/favorite`);
  return response.data;
};

export default {
  getRecipes,
  getRecipeById,
  getFavorites,
  addFavorite,
  removeFavorite,
};

