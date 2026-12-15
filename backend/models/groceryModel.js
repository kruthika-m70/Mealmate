/**
 * groceryModel.js
 * Day 6 – Smart Grocery List Management System
 *
 * Implements:
 * - Aggregation of ingredients from saved meal plans (daily or weekly)
 * - Intelligent duplicate merging and quantity calculations (handling fractions & decimals)
 * - Automated categorization into 9 grocery departments
 * - Parameterized MySQL queries with strict user ownership validation
 */
'use strict';

const { pool } = require('../config/db');

// ── 1. Category Definitions & Categorization Engine ───────────────────────────
const GROCERY_CATEGORIES = [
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

const CATEGORY_RULES = {
  Vegetables: [
    'tomato', 'onion', 'carrot', 'capsicum', 'ginger', 'garlic', 'spinach', 'potato',
    'peas', 'cauliflower', 'coriander', 'mint', 'curry leaves', 'green chilli', 'chilli',
    'cucumber', 'bell pepper', 'cabbage', 'beans', 'vegetable', 'veggies', 'lemon',
  ],
  Fruits: [
    'apple', 'banana', 'orange', 'berries', 'pomegranate', 'papaya', 'mango',
    'grapes', 'fruit', 'lime', 'kiwi', 'pear', 'watermelon',
  ],
  'Grains and Cereals': [
    'rice', 'idli rice', 'basmati', 'oats', 'wheat', 'atta', 'poha', 'rava',
    'semolina', 'millet', 'flour', 'bread', 'brown bread', 'noodles', 'pasta', 'cereal',
  ],
  'Dairy Products': [
    'milk', 'yogurt', 'curd', 'paneer', 'butter', 'cheese', 'cream', 'ghee',
    'buttermilk', 'cottage cheese',
  ],
  'Pulses and Legumes': [
    'dal', 'urad dal', 'toor dal', 'moong dal', 'chana', 'chickpeas', 'lentils',
    'sprouts', 'edamame', 'soy', 'beans', 'rajma', 'besan',
  ],
  'Spices and Seasonings': [
    'turmeric', 'cumin', 'mustard', 'salt', 'rock salt', 'pepper', 'black pepper',
    'cardamom', 'cloves', 'cinnamon', 'fenugreek', 'methi', 'chaat masala',
    'garam masala', 'asafoetida', 'hing', 'chilli powder', 'spice',
  ],
  'Oils and Condiments': [
    'oil', 'olive oil', 'sesame oil', 'coconut oil', 'mustard oil', 'sunflower oil',
    'vinegar', 'soy sauce', 'honey', 'syrup', 'dressing', 'mayonnaise',
  ],
  'Nuts and Seeds': [
    'almonds', 'walnuts', 'cashews', 'chia seeds', 'pumpkin seeds', 'sunflower seeds',
    'peanuts', 'groundnuts', 'flaxseed', 'sesame seeds', 'nuts', 'seeds',
  ],
};

/**
 * Automatically assigns a grocery department category based on ingredient name.
 */
const categorizeIngredient = (ingredientName) => {
  if (!ingredientName) return 'Other Items';
  const name = ingredientName.toLowerCase().trim();

  for (const [category, keywords] of Object.entries(CATEGORY_RULES)) {
    if (keywords.some((kw) => name.includes(kw))) {
      return category;
    }
  }
  return 'Other Items';
};

// ── 2. Fractional Parsing & Unit Normalization ─────────────────────────────────

const UNIT_ALIASES = {
  cup: 'cups',
  cups: 'cups',
  tsp: 'tsp',
  teaspoon: 'tsp',
  teaspoons: 'tsp',
  tbsp: 'tbsp',
  tablespoon: 'tbsp',
  tablespoons: 'tbsp',
  g: 'g',
  gm: 'g',
  gram: 'g',
  grams: 'g',
  kg: 'kg',
  kgs: 'kg',
  kilogram: 'kg',
  kilograms: 'kg',
  ml: 'ml',
  milliliter: 'ml',
  milliliters: 'ml',
  l: 'L',
  liter: 'L',
  liters: 'L',
  pinch: 'pinch',
  pinches: 'pinch',
};

const normalizeUnit = (unit) => {
  if (!unit) return '';
  const u = String(unit).trim().toLowerCase();
  return UNIT_ALIASES[u] || unit;
};

const parseQuantityNumber = (qtyStr) => {
  if (!qtyStr) return null;
  const str = String(qtyStr).trim();

  // Mixed fractions (e.g., "1 1/2")
  if (str.includes(' ') && str.includes('/')) {
    const parts = str.split(' ');
    const whole = parseFloat(parts[0]);
    const frac = parts[1].split('/');
    if (frac.length === 2) {
      const num = parseFloat(frac[0]);
      const den = parseFloat(frac[1]);
      if (!isNaN(whole) && !isNaN(num) && !isNaN(den) && den !== 0) {
        return whole + num / den;
      }
    }
  }

  // Pure fractions (e.g., "1/2", "3/4")
  if (str.includes('/')) {
    const parts = str.split('/');
    if (parts.length === 2) {
      const num = parseFloat(parts[0]);
      const den = parseFloat(parts[1]);
      if (!isNaN(num) && !isNaN(den) && den !== 0) {
        return num / den;
      }
    }
  }

  const val = parseFloat(str);
  return isNaN(val) ? null : val;
};

const formatQuantityNumber = (val) => {
  if (val === null || val === undefined) return '';
  const whole = Math.floor(val);
  const frac = val - whole;

  const fractions = [
    { dec: 0.25, str: '1/4' },
    { dec: 0.333, str: '1/3' },
    { dec: 0.5, str: '1/2' },
    { dec: 0.666, str: '2/3' },
    { dec: 0.75, str: '3/4' },
  ];

  for (const f of fractions) {
    if (Math.abs(frac - f.dec) < 0.04) {
      return whole > 0 ? `${whole} ${f.str}` : f.str;
    }
  }

  return Number.isInteger(val) ? String(val) : String(parseFloat(val.toFixed(2)));
};

// ── 3. Combine Duplicate Ingredients ──────────────────────────────────────────

/**
 * Combines an array of raw ingredient rows across multiple recipes into consolidated grocery items.
 */
const aggregateIngredients = (rawIngredients) => {
  const mergedMap = new Map();

  rawIngredients.forEach((item) => {
    const rawName = (item.ingredient_name || item.name || '').trim();
    if (!rawName) return;

    const normUnit = normalizeUnit(item.unit);
    // Key by normalized name and unit so incompatible units are not mixed
    const key = `${rawName.toLowerCase()}___${normUnit.toLowerCase()}`;

    const numVal = parseQuantityNumber(item.quantity);

    if (mergedMap.has(key)) {
      const existing = mergedMap.get(key);
      if (numVal !== null && existing.numericTotal !== null) {
        existing.numericTotal += numVal;
        existing.quantity = formatQuantityNumber(existing.numericTotal);
      } else {
        // Qualitative quantities: maintain cleanly
        if (!existing.quantity.includes(item.quantity)) {
          existing.quantity = `${existing.quantity}, ${item.quantity}`;
        }
      }
      if (item.recipe_name && !existing.recipe_sources.includes(item.recipe_name)) {
        existing.recipe_sources.push(item.recipe_name);
      }
      existing.recipeCount += 1;
    } else {
      mergedMap.set(key, {
        ingredient_name: rawName,
        quantity: numVal !== null ? formatQuantityNumber(numVal) : String(item.quantity || '1'),
        numericTotal: numVal,
        unit: normUnit,
        category: categorizeIngredient(rawName),
        is_purchased: 0,
        recipe_sources: item.recipe_name ? [item.recipe_name] : [],
        recipeCount: 1,
      });
    }
  });

  return Array.from(mergedMap.values());
};

// ── 4. Database Methods ───────────────────────────────────────────────────────

/**
 * Generates an aggregated grocery list from a saved meal plan without immediately inserting it.
 */
const generateFromMealPlan = async (mealPlanId, userId) => {
  // 1. Verify meal plan exists and belongs to user
  const [planRows] = await pool.execute(
    `SELECT id, plan_type, plan_name, start_date, end_date
     FROM meal_plans
     WHERE id = ? AND user_id = ?
     LIMIT 1`,
    [mealPlanId, userId]
  );

  if (planRows.length === 0) {
    return null;
  }

  const plan = planRows[0];

  // 2. Fetch all unique recipe ingredients in the meal plan
  const query = `
    SELECT
      i.name AS ingredient_name,
      ri.quantity,
      ri.unit,
      r.name AS recipe_name
    FROM meal_plan_items mpi
    JOIN recipes r ON r.id = mpi.recipe_id
    JOIN recipe_ingredients ri ON ri.recipe_id = r.id
    JOIN ingredients i ON i.id = ri.ingredient_id
    WHERE mpi.meal_plan_id = ?
    ORDER BY i.name ASC
  `;

  const [rawRows] = await pool.execute(query, [mealPlanId]);

  if (rawRows.length === 0) {
    return {
      meal_plan_id: plan.id,
      list_name: `Groceries for ${plan.plan_name || plan.plan_type + ' Plan'}`,
      items: [],
      total_items: 0,
    };
  }

  // 3. Aggregate duplicates and calculate quantities
  const aggregatedItems = aggregateIngredients(rawRows);

  return {
    meal_plan_id: plan.id,
    list_name: `Groceries for ${plan.plan_name || plan.plan_type + ' Plan'}`,
    plan_type: plan.plan_type,
    start_date: plan.start_date,
    end_date: plan.end_date,
    items: aggregatedItems,
    total_items: aggregatedItems.length,
  };
};

/**
 * Saves a grocery list and its items to MySQL within a database transaction.
 */
const saveGroceryList = async (userId, { meal_plan_id = null, list_name, items = [] }) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Insert list header
    const [listResult] = await conn.execute(
      `INSERT INTO grocery_lists (user_id, meal_plan_id, list_name)
       VALUES (?, ?, ?)`,
      [userId, meal_plan_id || null, list_name || 'My Grocery List']
    );
    const listId = listResult.insertId;

    // Insert items
    if (Array.isArray(items) && items.length > 0) {
      for (const item of items) {
        const cat = item.category || categorizeIngredient(item.ingredient_name);
        await conn.execute(
          `INSERT INTO grocery_list_items (grocery_list_id, ingredient_name, quantity, unit, category, is_purchased)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            listId,
            item.ingredient_name,
            String(item.quantity || '1'),
            item.unit || '',
            cat,
            item.is_purchased ? 1 : 0,
          ]
        );
      }
    }

    await conn.commit();
    return listId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

/**
 * Retrieves all saved grocery lists for a user with purchase completion stats.
 */
const getUserGroceryLists = async (userId) => {
  const query = `
    SELECT
      gl.id,
      gl.user_id,
      gl.meal_plan_id,
      gl.list_name,
      gl.created_at,
      gl.updated_at,
      COUNT(gli.id) AS total_items,
      SUM(CASE WHEN gli.is_purchased = 1 THEN 1 ELSE 0 END) AS purchased_items
    FROM grocery_lists gl
    LEFT JOIN grocery_list_items gli ON gli.grocery_list_id = gl.id
    WHERE gl.user_id = ?
    GROUP BY gl.id
    ORDER BY gl.updated_at DESC
  `;

  const [rows] = await pool.execute(query, [userId]);
  return rows.map((r) => ({
    id: r.id,
    user_id: r.user_id,
    meal_plan_id: r.meal_plan_id,
    list_name: r.list_name,
    total_items: Number(r.total_items || 0),
    purchased_items: Number(r.purchased_items || 0),
    completion_percentage:
      r.total_items > 0 ? Math.round((Number(r.purchased_items) / Number(r.total_items)) * 100) : 0,
    created_at: r.created_at,
    updated_at: r.updated_at,
  }));
};

/**
 * Retrieves a single grocery list with all categorized items, verifying user ownership.
 */
const getGroceryListById = async (listId, userId) => {
  const [listRows] = await pool.execute(
    `SELECT id, user_id, meal_plan_id, list_name, created_at, updated_at
     FROM grocery_lists
     WHERE id = ? AND user_id = ?
     LIMIT 1`,
    [listId, userId]
  );

  if (listRows.length === 0) return null;
  const list = listRows[0];

  const [itemRows] = await pool.execute(
    `SELECT id, grocery_list_id, ingredient_name, quantity, unit, category, is_purchased, created_at, updated_at
     FROM grocery_list_items
     WHERE grocery_list_id = ?
     ORDER BY category ASC, ingredient_name ASC`,
    [listId]
  );

  const formattedItems = itemRows.map((i) => ({
    ...i,
    is_purchased: Boolean(i.is_purchased),
  }));

  const total = formattedItems.length;
  const purchased = formattedItems.filter((i) => i.is_purchased).length;
  const percentage = total > 0 ? Math.round((purchased / total) * 100) : 0;

  return {
    ...list,
    items: formattedItems,
    total_items: total,
    purchased_items: purchased,
    remaining_items: total - purchased,
    completion_percentage: percentage,
    all_purchased: total > 0 && purchased === total,
  };
};

/**
 * Retrieves a single grocery item by ID and list ID.
 */
const getItemById = async (itemId, listId) => {
  const [rows] = await pool.execute(
    `SELECT id, grocery_list_id, ingredient_name, quantity, unit, category, is_purchased, created_at, updated_at
     FROM grocery_list_items
     WHERE id = ? AND grocery_list_id = ?
     LIMIT 1`,
    [itemId, listId]
  );
  if (rows.length === 0) return null;
  return {
    ...rows[0],
    is_purchased: Boolean(rows[0].is_purchased),
  };
};

/**
 * Updates a grocery item within a list, ensuring the parent list belongs to the user.
 */
const updateListItem = async (listId, itemId, userId, updateData) => {
  // 1. Verify list ownership
  const [listRows] = await pool.execute(
    `SELECT id FROM grocery_lists WHERE id = ? AND user_id = ? LIMIT 1`,
    [listId, userId]
  );
  if (listRows.length === 0) return null;

  // 2. Build dynamic update clause
  const fields = [];
  const values = [];

  if (updateData.quantity !== undefined) {
    fields.push('quantity = ?');
    values.push(String(updateData.quantity));
  }
  if (updateData.unit !== undefined) {
    fields.push('unit = ?');
    values.push(updateData.unit);
  }
  if (updateData.category !== undefined) {
    fields.push('category = ?');
    values.push(updateData.category);
  }
  if (updateData.ingredient_name !== undefined) {
    fields.push('ingredient_name = ?');
    values.push(updateData.ingredient_name);
  }
  if (updateData.is_purchased !== undefined) {
    fields.push('is_purchased = ?');
    values.push(updateData.is_purchased ? 1 : 0);
  }

  if (fields.length === 0) return true;

  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(itemId, listId);

  const [res] = await pool.execute(
    `UPDATE grocery_list_items SET ${fields.join(', ')} WHERE id = ? AND grocery_list_id = ?`,
    values
  );

  return res.affectedRows > 0;
};

/**
 * Adds a custom grocery item to an existing list.
 */
const addCustomItem = async (listId, userId, itemData) => {
  const [listRows] = await pool.execute(
    `SELECT id FROM grocery_lists WHERE id = ? AND user_id = ? LIMIT 1`,
    [listId, userId]
  );
  if (listRows.length === 0) return null;

  const name = itemData.ingredient_name?.trim();
  if (!name) throw new Error('Ingredient name is required.');

  const category = itemData.category || categorizeIngredient(name);

  const [result] = await pool.execute(
    `INSERT INTO grocery_list_items (grocery_list_id, ingredient_name, quantity, unit, category, is_purchased)
     VALUES (?, ?, ?, ?, ?, 0)`,
    [listId, name, String(itemData.quantity || '1'), itemData.unit || '', category]
  );

  return result.insertId;
};

/**
 * Deletes a single grocery list item.
 */
const deleteListItem = async (listId, itemId, userId) => {
  const [listRows] = await pool.execute(
    `SELECT id FROM grocery_lists WHERE id = ? AND user_id = ? LIMIT 1`,
    [listId, userId]
  );
  if (listRows.length === 0) return null;

  const [res] = await pool.execute(
    `DELETE FROM grocery_list_items WHERE id = ? AND grocery_list_id = ?`,
    [itemId, listId]
  );

  return res.affectedRows > 0;
};

/**
 * Deletes an entire grocery list (cascading items).
 */
const deleteGroceryList = async (listId, userId) => {
  const [res] = await pool.execute(
    `DELETE FROM grocery_lists WHERE id = ? AND user_id = ?`,
    [listId, userId]
  );
  return res.affectedRows > 0;
};

module.exports = {
  GROCERY_CATEGORIES,
  categorizeIngredient,
  aggregateIngredients,
  generateFromMealPlan,
  saveGroceryList,
  getUserGroceryLists,
  getGroceryListById,
  updateListItem,
  addCustomItem,
  deleteListItem,
  deleteGroceryList,
  getItemById,
};
