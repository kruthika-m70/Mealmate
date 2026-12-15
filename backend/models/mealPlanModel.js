/**
 * mealPlanModel.js
 * Day 4 – Personalized Meal Planning System
 *
 * Provides all database interactions for meal plan generation, persistence,
 * retrieval, meal replacement, and deletion.
 *
 * Key design decisions:
 * - Never trust user_id from the request body; always use req.user.userId (set by verifyToken).
 * - All SQL queries use parameterized inputs.
 * - Nutritional values come exclusively from the MySQL `recipes` table (never invented).
 * - Meal plans are NOT medical prescriptions — UI disclaimers are the frontend's responsibility.
 * - Allergen safety is advisory only when allergen data is unverified.
 * - "Evening Snacks" in meal plans maps to the `Snacks` category in the recipes table.
 */
'use strict';

const { pool } = require('../config/db');
const profileModel = require('./profileModel');

// ─── Category ↔ Meal-type mapping ─────────────────────────────────────────────
const MEAL_TO_CATEGORY = {
  'Breakfast'     : 'Breakfast',
  'Lunch'         : 'Lunch',
  'Evening Snacks': 'Snacks',
  'Dinner'        : 'Dinner',
};

const MEAL_ORDER = ['Breakfast', 'Lunch', 'Evening Snacks', 'Dinner'];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Fisher-Yates shuffle (in-place).
 */
const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

/**
 * Parse a JSON column that may already be an array/object.
 */
const safeJson = (val, fallback = []) => {
  if (!val) return fallback;
  if (Array.isArray(val) || (typeof val === 'object' && val !== null)) return val;
  try { return JSON.parse(val); } catch { return fallback; }
};

/**
 * Format a recipe row to a plain object (mirrors recipeModel.formatRecipe).
 */
const formatRecipe = (row) => {
  if (!row) return null;
  return {
    id              : row.id,
    name            : row.name,
    description     : row.description,
    category        : row.category,
    dietary_type    : row.dietary_type,
    image_url       : row.image_url,
    preparation_time: Number(row.preparation_time),
    servings        : Number(row.servings),
    calories        : Number(row.calories),
    protein         : parseFloat(row.protein),
    carbohydrates   : parseFloat(row.carbohydrates),
    fiber           : parseFloat(row.fiber),
    fat             : parseFloat(row.fat),
    allergen_verification_status: row.allergen_verification_status || 'Unverified',
    restriction_tags: safeJson(row.restriction_tags, []),
  };
};

/**
 * Sum nutritional values for an array of recipe objects.
 */
const sumNutrition = (recipes) => ({
  calories     : Math.round(recipes.reduce((s, r) => s + (r.calories || 0), 0)),
  protein      : parseFloat(recipes.reduce((s, r) => s + (r.protein || 0), 0).toFixed(1)),
  carbohydrates: parseFloat(recipes.reduce((s, r) => s + (r.carbohydrates || 0), 0).toFixed(1)),
  fiber        : parseFloat(recipes.reduce((s, r) => s + (r.fiber || 0), 0).toFixed(1)),
  fat          : parseFloat(recipes.reduce((s, r) => s + (r.fat || 0), 0).toFixed(1)),
});

// ─── Core query: get compatible recipes, grouped by category ─────────────────

/**
 * Load all active recipes compatible with the user's profile.
 * Applies dietary filter, allergen exclusion, and restriction tag exclusion.
 *
 * @param {object} profile - user_profiles row (already formatted by profileModel)
 * @returns {object} { Breakfast:[], Lunch:[], Snacks:[], Dinner:[] }
 */
const getCompatibleRecipesByCategory = async (profile) => {
  const conditions = ['r.is_active = TRUE'];
  const values = [];

  // 1. Dietary preference filter
  if (profile && profile.dietary_preference) {
    conditions.push('r.dietary_type = ?');
    values.push(profile.dietary_preference);
  }

  // 2. Allergen exclusion  — exclude recipes whose ingredient list contains known allergens
  //    We use a NOT EXISTS subquery against recipe_ingredients → ingredients.allergen_tags
  const allergies = safeJson(profile?.food_allergies, []);
  if (allergies.length) {
    // Build JSON_OVERLAPS for each allergen (MySQL 8+) — OR-combined
    // We check if the ingredient's allergen_tags JSON array overlaps with any user allergen
    const allergenPlaceholders = allergies.map(() =>
      `JSON_CONTAINS(i.allergen_tags, JSON_QUOTE(?))`
    ).join(' OR ');
    conditions.push(`
      NOT EXISTS (
        SELECT 1
        FROM recipe_ingredients ri2
        JOIN ingredients i ON i.id = ri2.ingredient_id
        WHERE ri2.recipe_id = r.id
          AND i.allergen_tags IS NOT NULL
          AND (${allergenPlaceholders})
      )
    `);
    allergies.forEach(a => values.push(a));
  }

  // 3. Restriction tag exclusion — exclude recipes whose restriction_tags include user restrictions
  const restrictions = safeJson(profile?.food_restrictions, []);
  if (restrictions.length) {
    const restrictionConditions = restrictions.map(() =>
      `JSON_CONTAINS(r.restriction_tags, JSON_QUOTE(?))`
    ).join(' OR ');
    conditions.push(`NOT (r.restriction_tags IS NOT NULL AND (${restrictionConditions}))`);
    restrictions.forEach(r => values.push(r));
  }

  const query = `
    SELECT r.*
    FROM recipes r
    WHERE ${conditions.join(' AND ')}
    ORDER BY r.category, r.id
  `;

  const [rows] = await pool.execute(query, values);
  const recipes = rows.map(formatRecipe);

  // Group by category
  const grouped = { Breakfast: [], Lunch: [], Snacks: [], Dinner: [] };
  for (const recipe of recipes) {
    if (grouped[recipe.category] !== undefined) {
      grouped[recipe.category].push(recipe);
    }
  }
  return grouped;
};

// ─── Plan generation helpers ───────────────────────────────────────────────────

/**
 * Pick one recipe for each meal slot from the grouped pools.
 * @param {object} pools   - { Breakfast:[], Lunch:[], Snacks:[], Dinner:[] }
 * @param {Set}    usedIds - recipe IDs already used (to minimise repetition in weekly plans)
 * @returns {{ meals: object, nutrition: object } | null}
 */
const pickOneDayMeals = (pools, usedIds = new Set()) => {
  const meals = {};

  for (const mealType of MEAL_ORDER) {
    const category = MEAL_TO_CATEGORY[mealType];
    const pool_arr = pools[category] || [];
    if (!pool_arr.length) return null; // no compatible recipe for this slot

    // Try to pick an unused recipe first
    let pick = pool_arr.find(r => !usedIds.has(r.id));
    if (!pick) pick = pool_arr[0]; // fall back to first if all used
    usedIds.add(pick.id);
    meals[mealType] = pick;
  }

  const recipeList = Object.values(meals);
  return { meals, nutrition: sumNutrition(recipeList) };
};

// ─── Public model functions ───────────────────────────────────────────────────

/**
 * Generate a daily meal plan object (not saved to DB).
 * @param {number} userId
 * @param {string} date   - ISO date string YYYY-MM-DD (defaults to today)
 */
const generateDailyPlan = async (userId, date) => {
  const targetDate = date || new Date().toISOString().slice(0, 10);
  const profile = await profileModel.getProfileByUserId(userId);
  const pools   = await getCompatibleRecipesByCategory(profile);

  const result = pickOneDayMeals(pools);
  if (!result) {
    throw new Error('Not enough compatible recipes to build a daily meal plan. Please update your profile preferences or contact support.');
  }

  return {
    plan_type  : 'Daily',
    start_date : targetDate,
    end_date   : targetDate,
    profile_summary: {
      dietary_preference: profile?.dietary_preference || null,
      health_goal       : profile?.health_goal        || null,
      activity_level    : profile?.activity_level     || null,
    },
    days: [{
      date     : targetDate,
      day_label: 'Today',
      meals    : result.meals,
      nutrition: result.nutrition,
    }],
    total_nutrition: result.nutrition,
  };
};

/**
 * Generate a 7-day weekly meal plan object (not saved to DB).
 * @param {number} userId
 * @param {string} startDate - ISO date string YYYY-MM-DD (defaults to today)
 */
const generateWeeklyPlan = async (userId, startDate) => {
  const start   = startDate ? new Date(startDate) : new Date();
  const profile = await profileModel.getProfileByUserId(userId);
  const pools   = await getCompatibleRecipesByCategory(profile);

  // Shuffle each category pool to maximise variety across days
  const shuffledPools = {
    Breakfast: shuffle([...pools.Breakfast]),
    Lunch    : shuffle([...pools.Lunch]),
    Snacks   : shuffle([...pools.Snacks]),
    Dinner   : shuffle([...pools.Dinner]),
  };

  const days = [];
  const usedIds = new Set();
  const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  let totalNutrition = { calories: 0, protein: 0, carbohydrates: 0, fiber: 0, fat: 0 };

  for (let d = 0; d < 7; d++) {
    const dateObj = new Date(start);
    dateObj.setDate(start.getDate() + d);
    const dateStr = dateObj.toISOString().slice(0, 10);

    const result = pickOneDayMeals(shuffledPools, usedIds);
    if (!result) {
      throw new Error(`Not enough compatible recipes to plan all 7 days. Only ${d} days planned. Update your dietary profile to get more compatible recipes.`);
    }

    days.push({
      date     : dateStr,
      day_label: DAY_NAMES[d],
      meals    : result.meals,
      nutrition: result.nutrition,
    });

    // Accumulate week total
    totalNutrition.calories      += result.nutrition.calories;
    totalNutrition.protein       += result.nutrition.protein;
    totalNutrition.carbohydrates += result.nutrition.carbohydrates;
    totalNutrition.fiber         += result.nutrition.fiber;
    totalNutrition.fat           += result.nutrition.fat;
  }

  // Round weekly totals
  totalNutrition = {
    calories     : Math.round(totalNutrition.calories),
    protein      : parseFloat(totalNutrition.protein.toFixed(1)),
    carbohydrates: parseFloat(totalNutrition.carbohydrates.toFixed(1)),
    fiber        : parseFloat(totalNutrition.fiber.toFixed(1)),
    fat          : parseFloat(totalNutrition.fat.toFixed(1)),
  };

  const endDate = days[days.length - 1].date;

  return {
    plan_type      : 'Weekly',
    start_date     : days[0].date,
    end_date       : endDate,
    profile_summary: {
      dietary_preference: profile?.dietary_preference || null,
      health_goal       : profile?.health_goal        || null,
      activity_level    : profile?.activity_level     || null,
    },
    days,
    total_nutrition: totalNutrition,
  };
};

/**
 * Save a generated meal plan to the database.
 * @param {number} userId
 * @param {object} planData - { plan_type, plan_name?, start_date, end_date, days[] }
 * @returns {Promise<number>} The inserted meal_plans.id
 */
const saveMealPlan = async (userId, planData) => {
  const { plan_type, plan_name, start_date, end_date, days } = planData;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Insert plan header
    const [planResult] = await conn.execute(
      `INSERT INTO meal_plans (user_id, plan_type, plan_name, start_date, end_date)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, plan_type, plan_name || null, start_date, end_date]
    );
    const planId = planResult.insertId;

    // Insert all meal items
    for (const day of days) {
      for (const mealType of MEAL_ORDER) {
        const recipe = day.meals[mealType];
        if (!recipe) continue;
        await conn.execute(
          `INSERT INTO meal_plan_items (meal_plan_id, recipe_id, plan_date, meal_type, servings)
           VALUES (?, ?, ?, ?, ?)`,
          [planId, recipe.id, day.date, mealType, 1]
        );
      }
    }

    await conn.commit();
    return planId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

/**
 * Get all meal plans saved by a user (summary list, no items).
 * @param {number} userId
 */
const getUserMealPlans = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT id, user_id, plan_type, plan_name, start_date, end_date, created_at
     FROM meal_plans
     WHERE user_id = ?
     ORDER BY created_at DESC`,
    [userId]
  );
  return rows;
};

/**
 * Get a single meal plan with all items and recipe details.
 * Verifies ownership (only returns if the plan belongs to userId).
 * @param {number} planId
 * @param {number} userId
 */
const getMealPlanById = async (planId, userId) => {
  // Ownership check
  const [planRows] = await pool.execute(
    `SELECT * FROM meal_plans WHERE id = ? AND user_id = ? LIMIT 1`,
    [planId, userId]
  );
  if (!planRows.length) return null;

  const plan = planRows[0];

  // Load all items with recipe details
  const [itemRows] = await pool.execute(
    `SELECT
       mpi.id         AS item_id,
       mpi.plan_date,
       mpi.meal_type,
       mpi.servings,
       r.id           AS recipe_id,
       r.name, r.description, r.category, r.dietary_type,
       r.image_url, r.preparation_time, r.servings AS recipe_servings,
       r.calories, r.protein, r.carbohydrates, r.fiber, r.fat,
       r.allergen_verification_status, r.restriction_tags
     FROM meal_plan_items mpi
     JOIN recipes r ON r.id = mpi.recipe_id
     WHERE mpi.meal_plan_id = ?
     ORDER BY mpi.plan_date, FIELD(mpi.meal_type, 'Breakfast','Lunch','Evening Snacks','Dinner')`,
    [planId]
  );

  // Group items into days
  const daysMap = {};
  for (const item of itemRows) {
    if (!daysMap[item.plan_date]) {
      daysMap[item.plan_date] = { date: item.plan_date, meals: {}, nutrition: null };
    }
    daysMap[item.plan_date].meals[item.meal_type] = {
      item_id         : item.item_id,
      id              : item.recipe_id,
      name            : item.name,
      description     : item.description,
      category        : item.category,
      dietary_type    : item.dietary_type,
      image_url       : item.image_url,
      preparation_time: Number(item.preparation_time),
      servings        : item.servings,
      calories        : Number(item.calories),
      protein         : parseFloat(item.protein),
      carbohydrates   : parseFloat(item.carbohydrates),
      fiber           : parseFloat(item.fiber),
      fat             : parseFloat(item.fat),
      allergen_verification_status: item.allergen_verification_status,
      restriction_tags: safeJson(item.restriction_tags, []),
    };
  }

  // Calculate per-day and total nutrition
  let totalNutrition = { calories: 0, protein: 0, carbohydrates: 0, fiber: 0, fat: 0 };
  const days = Object.values(daysMap).map(day => {
    const recipeList = Object.values(day.meals);
    day.nutrition = sumNutrition(recipeList);
    totalNutrition.calories      += day.nutrition.calories;
    totalNutrition.protein       += day.nutrition.protein;
    totalNutrition.carbohydrates += day.nutrition.carbohydrates;
    totalNutrition.fiber         += day.nutrition.fiber;
    totalNutrition.fat           += day.nutrition.fat;
    return day;
  });

  totalNutrition = {
    calories     : Math.round(totalNutrition.calories),
    protein      : parseFloat(totalNutrition.protein.toFixed(1)),
    carbohydrates: parseFloat(totalNutrition.carbohydrates.toFixed(1)),
    fiber        : parseFloat(totalNutrition.fiber.toFixed(1)),
    fat          : parseFloat(totalNutrition.fat.toFixed(1)),
  };

  return {
    id             : plan.id,
    user_id        : plan.user_id,
    plan_type      : plan.plan_type,
    plan_name      : plan.plan_name,
    start_date     : plan.start_date,
    end_date       : plan.end_date,
    created_at     : plan.created_at,
    days,
    total_nutrition: totalNutrition,
  };
};

/**
 * Replace a single meal item within a saved plan.
 * Verifies that the plan belongs to userId before updating.
 * @param {number} planId
 * @param {number} itemId
 * @param {number} newRecipeId
 * @param {number} userId
 */
const replaceMealItem = async (planId, itemId, newRecipeId, userId) => {
  // Ownership check
  const [planRows] = await pool.execute(
    `SELECT id FROM meal_plans WHERE id = ? AND user_id = ? LIMIT 1`,
    [planId, userId]
  );
  if (!planRows.length) return null;

  // Validate recipe exists and is active
  const [recipeRows] = await pool.execute(
    `SELECT id FROM recipes WHERE id = ? AND is_active = TRUE LIMIT 1`,
    [newRecipeId]
  );
  if (!recipeRows.length) throw new Error('Recipe not found or inactive.');

  await pool.execute(
    `UPDATE meal_plan_items SET recipe_id = ? WHERE id = ? AND meal_plan_id = ?`,
    [newRecipeId, itemId, planId]
  );

  return true;
};

/**
 * Delete a meal plan (and cascade-delete its items).
 * Verifies ownership before deletion.
 * @param {number} planId
 * @param {number} userId
 */
const deleteMealPlan = async (planId, userId) => {
  const [result] = await pool.execute(
    `DELETE FROM meal_plans WHERE id = ? AND user_id = ?`,
    [planId, userId]
  );
  return result.affectedRows > 0;
};

/**
 * Get alternative recipes for a given meal slot (for the Replace Meal modal).
 * Returns recipes compatible with the user's dietary preference and allergen profile,
 * in the category matching the meal type.
 * @param {number} userId
 * @param {string} mealType  - one of MEAL_ORDER values
 * @param {number} excludeId - current recipe id to exclude from results
 */
const getAlternativesForMealType = async (userId, mealType, excludeId = null) => {
  const profile  = await profileModel.getProfileByUserId(userId);
  const category = MEAL_TO_CATEGORY[mealType];
  if (!category) throw new Error(`Unknown meal type: ${mealType}`);

  const pools = await getCompatibleRecipesByCategory(profile);
  let alternatives = pools[category] || [];
  if (excludeId) {
    alternatives = alternatives.filter(r => r.id !== Number(excludeId));
  }
  return alternatives;
};

module.exports = {
  generateDailyPlan,
  generateWeeklyPlan,
  saveMealPlan,
  getUserMealPlans,
  getMealPlanById,
  replaceMealItem,
  deleteMealPlan,
  getAlternativesForMealType,
  MEAL_ORDER,
};

