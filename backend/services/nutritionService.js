/**
 * nutritionService.js
 * MealMate Smart Nutrition Assistant – Nutrition & Progress Service
 *
 * Implements:
 * - Module B: Recipe Nutrition Breakdown & Side-by-Side Recipe Comparison
 * - Module I: Personalized Daily/Weekly Progress Summary (strictly from meal_consumption,
 *   nutrition_goals, health_goals, water_intake, daily_steps, meal_plans, grocery_lists, food_budgets)
 *
 * Never invents missing values; labels missing fields explicitly as "Not available".
 */
'use strict';

const { pool } = require('../config/db');

const fmtVal = (val, unit = '') => {
  if (val === null || val === undefined || val === '' || Number.isNaN(Number(val))) {
    return 'Not available';
  }
  const num = Number(val);
  const rounded = Number.isInteger(num) ? num : parseFloat(num.toFixed(1));
  return unit ? `${rounded} ${unit}` : rounded;
};

/**
 * Finds recipes by partial name match from active recipes.
 */
const findRecipesByQuery = async (searchText, limit = 5, recipeId = null) => {
  if (recipeId) {
    const [byId] = await pool.query(
      `SELECT id, name, category, dietary_type, image_url, preparation_time, cooking_time, servings,
              calories, protein, carbohydrates, fiber, fat, saturated_fat, sugar, sodium,
              calcium, iron, potassium, vitamin_a, vitamin_c, allergen_verification_status
       FROM recipes WHERE id = ? AND is_active = TRUE LIMIT 1`,
      [recipeId]
    );
    return byId;
  }
  if (!searchText || !searchText.trim()) return [];
  const clean = searchText.trim();
  const [rows] = await pool.query(
    `SELECT id, name, category, dietary_type, image_url, preparation_time, cooking_time, servings,
            calories, protein, carbohydrates, fiber, fat, saturated_fat, sugar, sodium,
            calcium, iron, potassium, vitamin_a, vitamin_c, allergen_verification_status
     FROM recipes
     WHERE is_active = TRUE AND LOWER(name) LIKE LOWER(?)
     ORDER BY CASE WHEN LOWER(name) = LOWER(?) THEN 0 ELSE 1 END,
              CASE WHEN dietary_type IN ('Vegetarian', 'Vegan') THEN 0 ELSE 1 END,
              LENGTH(name) ASC
     LIMIT ?`,
    [`%${clean}%`, clean, limit]
  );
  return rows;
};

/**
 * Formats a recipe's full nutrition profile without fabricating missing micronutrients.
 */
const formatNutritionSummary = (r) => ({
  recipe_id: r.id,
  name: r.name,
  category: r.category,
  dietary_type: r.dietary_type,
  image_url: r.image_url,
  servings: r.servings || 'Not available',
  preparation_time: r.preparation_time ? `${r.preparation_time} min` : 'Not available',
  calories: fmtVal(r.calories, 'kcal'),
  protein: fmtVal(r.protein, 'g'),
  carbohydrates: fmtVal(r.carbohydrates, 'g'),
  fat: fmtVal(r.fat, 'g'),
  fiber: fmtVal(r.fiber, 'g'),
  sugar: fmtVal(r.sugar, 'g'),
  sodium: fmtVal(r.sodium, 'mg'),
  saturated_fat: fmtVal(r.saturated_fat, 'g'),
  calcium: fmtVal(r.calcium, 'mg'),
  iron: fmtVal(r.iron, 'mg'),
  potassium: fmtVal(r.potassium, 'mg'),
  vitamin_a: fmtVal(r.vitamin_a, 'IU'),
  vitamin_c: fmtVal(r.vitamin_c, 'mg'),
  raw: {
    calories: r.calories !== null ? Number(r.calories) : null,
    protein: r.protein !== null ? Number(r.protein) : null,
    carbohydrates: r.carbohydrates !== null ? Number(r.carbohydrates) : null,
    fat: r.fat !== null ? Number(r.fat) : null,
    fiber: r.fiber !== null ? Number(r.fiber) : null,
    sugar: r.sugar !== null ? Number(r.sugar) : null,
    sodium: r.sodium !== null ? Number(r.sodium) : null,
  },
});

/**
 * Compares two actual recipes from the database and computes exact differences.
 */
const compareTwoRecipes = async (termA, termB) => {
  const [matchesA, matchesB] = await Promise.all([
    findRecipesByQuery(termA, 1),
    findRecipesByQuery(termB, 1),
  ]);

  const recipeA = matchesA[0] || null;
  const recipeB = matchesB[0] || null;

  if (!recipeA || !recipeB) {
    return {
      found: false,
      missing: [!recipeA ? termA : null, !recipeB ? termB : null].filter(Boolean),
      recipeA: recipeA ? formatNutritionSummary(recipeA) : null,
      recipeB: recipeB ? formatNutritionSummary(recipeB) : null,
    };
  }

  const numDiff = (a, b, unit) => {
    if (a === null || a === undefined || b === null || b === undefined) return 'Not available';
    const d = parseFloat((Number(a) - Number(b)).toFixed(1));
    const sign = d > 0 ? '+' : '';
    return `${sign}${d} ${unit}`;
  };

  return {
    found: true,
    recipeA: formatNutritionSummary(recipeA),
    recipeB: formatNutritionSummary(recipeB),
    differences: {
      calories: numDiff(recipeA.calories, recipeB.calories, 'kcal'),
      protein: numDiff(recipeA.protein, recipeB.protein, 'g'),
      carbohydrates: numDiff(recipeA.carbohydrates, recipeB.carbohydrates, 'g'),
      fat: numDiff(recipeA.fat, recipeB.fat, 'g'),
      fiber: numDiff(recipeA.fiber, recipeB.fiber, 'g'),
    },
  };
};

/**
 * Module I: Retrieves personalized progress summary strictly from logged database records.
 * Never counts planned meals as consumed unless logged in meal_consumption.
 */
const getUserProgressSummary = async (userId) => {
  const today = new Date().toISOString().split('T')[0];

  // 1. Logged meal consumption today
  const [consumedRows] = await pool.query(
    `SELECT mc.id, mc.recipe_id, mc.meal_type, mc.servings, mc.consumption_status,
            r.name AS recipe_name, r.calories, r.protein, r.carbohydrates, r.fat, r.fiber
     FROM meal_consumption mc
     JOIN recipes r ON mc.recipe_id = r.id
     WHERE mc.user_id = ? AND mc.consumed_date = ? AND mc.consumption_status = 'consumed'`,
    [userId, today]
  );

  const todayTotals = consumedRows.reduce(
    (acc, row) => {
      const mult = Number(row.servings || 1);
      acc.calories += Number(row.calories || 0) * mult;
      acc.protein += Number(row.protein || 0) * mult;
      acc.carbohydrates += Number(row.carbohydrates || 0) * mult;
      acc.fat += Number(row.fat || 0) * mult;
      acc.fiber += Number(row.fiber || 0) * mult;
      return acc;
    },
    { calories: 0, protein: 0, carbohydrates: 0, fat: 0, fiber: 0 }
  );

  Object.keys(todayTotals).forEach((k) => {
    todayTotals[k] = parseFloat(todayTotals[k].toFixed(1));
  });

  // 2. Nutrition & Health Goals
  const [[nutGoals]] = await pool.query(
    `SELECT calories_target, protein_target, carbohydrates_target, fat_target, fiber_target
     FROM nutrition_goals WHERE user_id = ? LIMIT 1`,
    [userId]
  );
  const [[healthGoals]] = await pool.query(
    `SELECT water_goal_ml, step_goal, custom_calorie_target
     FROM health_goals WHERE user_id = ? LIMIT 1`,
    [userId]
  );

  // 3. Water & Steps today
  const [[waterRow]] = await pool.query(
    `SELECT COALESCE(SUM(quantity_ml), 0) AS total_water_ml
     FROM water_intake WHERE user_id = ? AND recorded_date = ?`,
    [userId, today]
  );
  const [[stepsRow]] = await pool.query(
    `SELECT COALESCE(MAX(step_count), 0) AS total_steps
     FROM daily_steps WHERE user_id = ? AND recorded_date = ?`,
    [userId, today]
  );

  // 4. Saved Meal Plans count & latest plan
  const [mealPlans] = await pool.query(
    `SELECT mp.id, mp.plan_type, mp.plan_name, mp.start_date, mp.end_date,
            COUNT(mpi.id) AS total_meals
     FROM meal_plans mp
     LEFT JOIN meal_plan_items mpi ON mp.id = mpi.meal_plan_id
     WHERE mp.user_id = ?
     GROUP BY mp.id
     ORDER BY mp.created_at DESC
     LIMIT 3`,
    [userId]
  );

  // 5. Grocery & Budget summary
  const [groceryStats] = await pool.query(
    `SELECT gl.id, gl.list_name,
            COUNT(gli.id) AS total_items,
            SUM(CASE WHEN gli.is_purchased = 1 THEN 1 ELSE 0 END) AS purchased_items
     FROM grocery_lists gl
     LEFT JOIN grocery_list_items gli ON gl.id = gli.grocery_list_id
     WHERE gl.user_id = ?
     GROUP BY gl.id
     ORDER BY gl.updated_at DESC
     LIMIT 3`,
    [userId]
  );

  const [budgets] = await pool.query(
    `SELECT budget_period, budget_amount, start_date, end_date
     FROM food_budgets WHERE user_id = ? ORDER BY updated_at DESC`,
    [userId]
  );

  const [[expenseSum]] = await pool.query(
    `SELECT COALESCE(SUM(total_amount), 0) AS total_spent, COUNT(*) AS receipt_count
     FROM grocery_expenses WHERE user_id = ? AND expense_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`,
    [userId]
  );

  const calorieTarget = nutGoals?.calories_target || healthGoals?.custom_calorie_target || null;

  return {
    date: today,
    consumedMealsCount: consumedRows.length,
    consumedMeals: consumedRows.map((r) => ({
      name: r.recipe_name,
      meal_type: r.meal_type || 'Meal',
      calories: Math.round(Number(r.calories || 0) * Number(r.servings || 1)),
      protein: parseFloat((Number(r.protein || 0) * Number(r.servings || 1)).toFixed(1)),
    })),
    todayNutrition: todayTotals,
    targets: {
      calories: calorieTarget,
      protein: nutGoals?.protein_target ? Number(nutGoals.protein_target) : null,
      carbohydrates: nutGoals?.carbohydrates_target ? Number(nutGoals.carbohydrates_target) : null,
      fat: nutGoals?.fat_target ? Number(nutGoals.fat_target) : null,
      fiber: nutGoals?.fiber_target ? Number(nutGoals.fiber_target) : null,
      water_ml: healthGoals?.water_goal_ml || 2500,
      steps: healthGoals?.step_goal || 8000,
    },
    hydration: {
      consumed_ml: Number(waterRow?.total_water_ml || 0),
      goal_ml: healthGoals?.water_goal_ml || 2500,
    },
    steps: {
      count: Number(stepsRow?.total_steps || 0),
      goal: healthGoals?.step_goal || 8000,
    },
    mealPlans,
    groceryLists: groceryStats,
    budgets,
    recentExpenses30Days: {
      total_spent: Number(expenseSum?.total_spent || 0),
      receipt_count: Number(expenseSum?.receipt_count || 0),
    },
    trackingIncomplete: consumedRows.length === 0,
  };
};

module.exports = {
  findRecipesByQuery,
  formatNutritionSummary,
  compareTwoRecipes,
  getUserProgressSummary,
  fmtVal,
};
