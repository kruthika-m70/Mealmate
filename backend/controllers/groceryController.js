/**
 * groceryController.js
 * Day 6 – Smart Grocery List Management System
 *
 * Handles HTTP requests for:
 * - Automatic grocery list generation from daily/weekly meal plans
 * - Saving and loading user grocery lists
 * - Checking off items and tracking completion percentage
 * - Adding, updating, and deleting grocery items
 * - Enforcing strict user authentication and ownership
 */
'use strict';

const groceryModel = require('../models/groceryModel');
const { logActivity } = require('../services/auditService');

// ── Helper ────────────────────────────────────────────────────────────────────
const send = (res, statusCode, success, message, data = null) => {
  const payload = { success, message };
  if (data !== null) payload.data = data;
  return res.status(statusCode).json(payload);
};

// ── Controllers ──────────────────────────────────────────────────────────────

/**
 * POST /api/grocery/generate
 * Body: { meal_plan_id: number }
 */
const generateGroceryList = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { meal_plan_id } = req.body;

    if (!meal_plan_id || isNaN(Number(meal_plan_id))) {
      return send(res, 400, false, 'Valid meal_plan_id is required.');
    }

    const generated = await groceryModel.generateFromMealPlan(Number(meal_plan_id), userId);
    if (!generated) {
      return send(res, 404, false, 'Meal plan not found or access denied.');
    }

    return send(res, 200, true, 'Grocery list generated from meal plan.', generated);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/grocery
 * Body: { meal_plan_id?: number, list_name: string, items: Array }
 */
const saveGroceryList = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { meal_plan_id, list_name, items } = req.body;

    if (!list_name || typeof list_name !== 'string' || !list_name.trim()) {
      return send(res, 400, false, 'List name is required.');
    }

    if (!Array.isArray(items)) {
      return send(res, 400, false, 'Items must be an array.');
    }

    const listId = await groceryModel.saveGroceryList(userId, {
      meal_plan_id: meal_plan_id ? Number(meal_plan_id) : null,
      list_name: list_name.trim(),
      items,
    });

    await logActivity({
      userId,
      userEmail: req.user.email,
      userRole: req.user.role || 'user',
      actionType: 'CREATE',
      moduleName: 'Grocery',
      description: `Saved grocery list "${list_name.trim()}" with ${items.length} items`,
      recordId: listId,
    });

    return send(res, 201, true, 'Grocery list saved successfully.', { id: listId });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/grocery
 */
const getUserGroceryLists = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const lists = await groceryModel.getUserGroceryLists(userId);
    return send(res, 200, true, 'Grocery lists retrieved.', lists);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/grocery/:id
 */
const getGroceryListById = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const listId = Number(req.params.id);

    if (!listId || isNaN(listId)) {
      return send(res, 400, false, 'Invalid grocery list ID.');
    }

    const list = await groceryModel.getGroceryListById(listId, userId);
    if (!list) {
      return send(res, 404, false, 'Grocery list not found or access denied.');
    }

    return send(res, 200, true, 'Grocery list retrieved.', list);
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/grocery/:id/items/:itemId
 * Body: { quantity?, unit?, is_purchased?, category?, ingredient_name? }
 */
const updateListItem = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const listId = Number(req.params.id);
    const itemId = Number(req.params.itemId);

    if (!listId || !itemId || isNaN(listId) || isNaN(itemId)) {
      return send(res, 400, false, 'Invalid list ID or item ID.');
    }

    const updated = await groceryModel.updateListItem(listId, itemId, userId, req.body);
    if (updated === null) {
      return send(res, 404, false, 'Grocery list not found or access denied.');
    }
    if (!updated) {
      return send(res, 404, false, 'Item not found in this grocery list.');
    }

    const item = await groceryModel.getItemById(itemId, listId);

    if (req.body.is_purchased !== undefined) {
      await logActivity({
        userId,
        userEmail: req.user.email,
        userRole: req.user.role || 'user',
        actionType: 'STATUS_CHANGE',
        moduleName: 'Grocery',
        description: `Grocery item #${itemId} (${item?.ingredient_name || ''}) marked as ${req.body.is_purchased ? 'purchased' : 'pending'}`,
        recordId: itemId,
      });
    }

    return send(res, 200, true, 'Grocery item updated successfully.', item);
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/grocery/:id/items
 * Body: { ingredient_name: string, quantity: string, unit?: string, category?: string }
 */
const addCustomItem = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const listId = Number(req.params.id);

    if (!listId || isNaN(listId)) {
      return send(res, 400, false, 'Invalid grocery list ID.');
    }

    const { ingredient_name, quantity, unit, category } = req.body;
    if (!ingredient_name || !ingredient_name.trim()) {
      return send(res, 400, false, 'Ingredient name is required.');
    }

    const itemId = await groceryModel.addCustomItem(listId, userId, {
      ingredient_name: ingredient_name.trim(),
      quantity: quantity ? String(quantity).trim() : '1',
      unit: unit ? String(unit).trim() : '',
      category: category ? String(category).trim() : undefined,
    });

    if (!itemId) {
      return send(res, 404, false, 'Grocery list not found or access denied.');
    }

    const item = await groceryModel.getItemById(itemId, listId);
    return send(res, 201, true, 'Grocery item added successfully.', item);
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/grocery/:id/items/:itemId
 */
const deleteListItem = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const listId = Number(req.params.id);
    const itemId = Number(req.params.itemId);

    if (!listId || !itemId || isNaN(listId) || isNaN(itemId)) {
      return send(res, 400, false, 'Invalid list ID or item ID.');
    }

    const deleted = await groceryModel.deleteListItem(listId, itemId, userId);
    if (deleted === null) {
      return send(res, 404, false, 'Grocery list not found or access denied.');
    }
    if (!deleted) {
      return send(res, 404, false, 'Item not found in this grocery list.');
    }

    return send(res, 200, true, 'Grocery item removed successfully.');
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/grocery/:id
 */
const deleteGroceryList = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const listId = Number(req.params.id);

    if (!listId || isNaN(listId)) {
      return send(res, 400, false, 'Invalid grocery list ID.');
    }

    const deleted = await groceryModel.deleteGroceryList(listId, userId);
    if (!deleted) {
      return send(res, 404, false, 'Grocery list not found or access denied.');
    }

    return send(res, 200, true, 'Grocery list deleted successfully.');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  generateGroceryList,
  saveGroceryList,
  getUserGroceryLists,
  getGroceryListById,
  updateListItem,
  addCustomItem,
  deleteListItem,
  deleteGroceryList,
};
