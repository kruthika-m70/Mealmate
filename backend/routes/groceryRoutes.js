/**
 * groceryRoutes.js
 * Day 6 – Smart Grocery List Management System Routes
 *
 * All endpoints require JWT authentication via verifyToken middleware.
 */
'use strict';

const express = require('express');
const { verifyToken } = require('../middleware/authMiddleware');
const {
  generateGroceryList,
  saveGroceryList,
  getUserGroceryLists,
  getGroceryListById,
  updateListItem,
  addCustomItem,
  deleteListItem,
  deleteGroceryList,
} = require('../controllers/groceryController');

const router = express.Router();

// Require authentication for all grocery endpoints
router.use(verifyToken);

// Generate grocery list from meal plan (preview/in-memory)
router.post('/generate', generateGroceryList);

// Save grocery list to database
router.post('/', saveGroceryList);

// Get all saved grocery lists for user
router.get('/', getUserGroceryLists);

// Get specific grocery list by ID
router.get('/:id', getGroceryListById);

// Update a grocery list item (purchased status, quantity, category, etc.)
router.put('/:id/items/:itemId', updateListItem);

// Add custom grocery item
router.post('/:id/items', addCustomItem);

// Delete an item from a grocery list
router.delete('/:id/items/:itemId', deleteListItem);

// Delete an entire grocery list
router.delete('/:id', deleteGroceryList);

module.exports = router;
