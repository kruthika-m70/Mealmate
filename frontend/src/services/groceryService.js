/**
 * groceryService.js
 * Day 6 – Smart Grocery List Management API Service
 * Interacts with /api/grocery endpoints via configured Axios instance.
 */
import api from './api';

/**
 * Generate an aggregated grocery list from a saved daily or weekly meal plan.
 * @param {number} mealPlanId
 */
export const generateGroceryList = async (mealPlanId) => {
  const response = await api.post('/grocery/generate', { meal_plan_id: mealPlanId });
  return response.data;
};

/**
 * Save a grocery list and its items to MySQL.
 * @param {{ meal_plan_id?: number, list_name: string, items: Array }} payload
 */
export const saveGroceryList = async (payload) => {
  const response = await api.post('/grocery', payload);
  return response.data;
};

/**
 * Fetch all saved grocery lists for the authenticated user.
 */
export const getUserGroceryLists = async () => {
  const response = await api.get('/grocery');
  return response.data;
};

/**
 * Fetch a specific grocery list by ID with all items and completion metadata.
 * @param {number} listId
 */
export const getGroceryListById = async (listId) => {
  const response = await api.get(`/grocery/${listId}`);
  return response.data;
};

/**
 * Update an item in a grocery list (quantity, unit, category, is_purchased).
 * @param {number} listId
 * @param {number} itemId
 * @param {Object} updateData
 */
export const updateListItem = async (listId, itemId, updateData) => {
  const response = await api.put(`/grocery/${listId}/items/${itemId}`, updateData);
  return response.data;
};

/**
 * Add a custom grocery item to an existing grocery list.
 * @param {number} listId
 * @param {{ ingredient_name: string, quantity?: string, unit?: string, category?: string }} itemData
 */
export const addCustomItem = async (listId, itemData) => {
  const response = await api.post(`/grocery/${listId}/items`, itemData);
  return response.data;
};

/**
 * Delete a single item from a grocery list.
 * @param {number} listId
 * @param {number} itemId
 */
export const deleteListItem = async (listId, itemId) => {
  const response = await api.delete(`/grocery/${listId}/items/${itemId}`);
  return response.data;
};

/**
 * Delete an entire grocery list.
 * @param {number} listId
 */
export const deleteGroceryList = async (listId) => {
  const response = await api.delete(`/grocery/${listId}`);
  return response.data;
};

/**
 * Shopping application directory & search URL builders for India.
 */
export const SHOPPING_APPS = [
  {
    key: 'blinkit',
    name: 'Blinkit',
    badge: '10 Mins Delivery',
    color: '#F8CB46',
    textColor: '#1F2937',
    icon: '⚡',
    getSearchUrl: (query) => `https://blinkit.com/s/?q=${encodeURIComponent(query)}`,
  },
  {
    key: 'zepto',
    name: 'Zepto',
    badge: 'Instant Grocery',
    color: '#8B5CF6',
    textColor: '#FFFFFF',
    icon: '🚀',
    getSearchUrl: (query) => `https://www.zeptonow.com/search?query=${encodeURIComponent(query)}`,
  },
  {
    key: 'instamart',
    name: 'Swiggy Instamart',
    badge: 'Grocery in Minutes',
    color: '#FC8019',
    textColor: '#FFFFFF',
    icon: '🛵',
    getSearchUrl: (query) => `https://www.swiggy.com/instamart/search?custom_back=true&query=${encodeURIComponent(query)}`,
  },
  {
    key: 'bigbasket',
    name: 'BigBasket',
    badge: 'Fresh & Supermarket',
    color: '#84C225',
    textColor: '#FFFFFF',
    icon: '🧺',
    getSearchUrl: (query) => `https://www.bigbasket.com/ps/?q=${encodeURIComponent(query)}`,
  },
];

/**
 * Standard categories order for display
 */
export const ORDERED_CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Grains and Cereals',
  'Dairy Products',
  'Pulses and Legumes',
  'Spices and Seasonings',
  'Oils and Condiments',
  'Nuts and Seeds',
  'Other Items',
];

/**
 * Category icons dictionary
 */
export const CATEGORY_ICONS = {
  'Vegetables': '🥦',
  'Fruits': '🍎',
  'Grains and Cereals': '🌾',
  'Dairy Products': '🥛',
  'Pulses and Legumes': '🫘',
  'Spices and Seasonings': '🧂',
  'Oils and Condiments': '🫒',
  'Nuts and Seeds': '🥜',
  'Other Items': '📦',
};
