/**
 * MealMate – Day 10: Advanced Nutrition Management Model
 * Handles personalized nutrition targets, food intake tracking, macro/micronutrient
 * analysis, meal-wise breakdown, balance analysis, and rule-based suggestions.
 */
const { pool } = require('../config/db');

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

const formatDateStr = (d = new Date()) => {
  if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  const dateObj = new Date(d);
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const safeJson = (val, fallback = []) => {
  if (!val) return fallback;
  if (typeof val === 'object') return val;
  try { return JSON.parse(val); } catch { return fallback; }
};

// ─────────────────────────────────────────────────────────────
// Module 1: Personalized Nutrition Targets
// ─────────────────────────────────────────────────────────────

/**
 * Get personalized nutrition targets for a user.
 * Combines custom configured targets from nutrition_goals or dynamically
 * calculates non-medical estimated targets from the user profile.
 */
async function getNutritionTargets(userId) {
  // Check if custom nutrition goals are saved
  const [goalRows] = await pool.query(
    'SELECT calories_target, protein_target, carbohydrates_target, fat_target, fiber_target, updated_at FROM nutrition_goals WHERE user_id = ?',
    [userId]
  );

  // Fetch user profile for personal metrics and context
  const [profileRows] = await pool.query(
    `SELECT age, gender, height_cm, current_weight_kg, target_weight_kg, fitness_goal, health_goal, activity_level, dietary_preference
     FROM user_profiles WHERE user_id = ?`,
    [userId]
  );
  const profile = profileRows[0] || {};

  const hasCustom = goalRows.length > 0;
  const custom = goalRows[0] || {};

  // Check if essential profile metrics exist
  const age = Number(profile.age) || null;
  const weight = Number(profile.current_weight_kg) || null;
  const height = Number(profile.height_cm) || null;
  const gender = (profile.gender || 'unspecified').toLowerCase();
  const activity = (profile.activity_level || 'moderately active').toLowerCase();
  const healthGoal = (profile.health_goal || profile.fitness_goal || 'Balanced Nutrition').toLowerCase();

  const isProfileComplete = Boolean(age && weight && height);

  let baselineCalories = 2000;
  if (hasCustom && custom.calories_target) {
    baselineCalories = Number(custom.calories_target);
  } else if (isProfileComplete) {
    // Mifflin-St Jeor formula estimate
    let bmr;
    if (gender === 'male') {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else if (gender === 'female') {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 78;
    }

    let multiplier = 1.55; // moderate default
    if (activity.includes('sedentary')) multiplier = 1.2;
    else if (activity.includes('light')) multiplier = 1.375;
    else if (activity.includes('very') || activity.includes('active')) multiplier = 1.725;
    else if (activity.includes('super')) multiplier = 1.9;

    const tdee = Math.round(bmr * multiplier);

    if (healthGoal.includes('lose') || healthGoal.includes('loss') || healthGoal.includes('weight management')) {
      baselineCalories = Math.max(1400, tdee - 400);
    } else if (healthGoal.includes('gain') || healthGoal.includes('build') || healthGoal.includes('muscle')) {
      baselineCalories = tdee + 350;
    } else {
      baselineCalories = tdee;
    }
  }

  // Estimated balanced macronutrient targets
  const targetProtein = hasCustom && custom.protein_target
    ? Number(custom.protein_target)
    : Math.round((baselineCalories * 0.22) / 4);

  const targetCarbs = hasCustom && custom.carbohydrates_target
    ? Number(custom.carbohydrates_target)
    : Math.round((baselineCalories * 0.50) / 4);

  const targetFat = hasCustom && custom.fat_target
    ? Number(custom.fat_target)
    : Math.round((baselineCalories * 0.28) / 9);

  const targetFiber = hasCustom && custom.fiber_target
    ? Number(custom.fiber_target)
    : 28;

  // Micronutrient recommended reference guidelines (ICMR / WHO standards for Indian adults)
  const micronutrientGuidelines = {
    saturated_fat_max: parseFloat(((baselineCalories * 0.10) / 9).toFixed(1)), // < 10% total calories
    sugar_max: 50.0, // WHO recommended max added sugar 50g
    sodium_max: 2000.0, // ICMR/WHO max sodium 2000mg
    calcium_target: 1000.0, // ICMR guideline 1000mg
    iron_target: gender === 'female' ? 29.0 : 19.0, // ICMR guideline
    potassium_target: 3500.0, // ICMR guideline
    vitamin_a_target: gender === 'female' ? 840.0 : 1000.0, // mcg
    vitamin_c_target: 80.0, // mg
  };

  return {
    is_custom: hasCustom,
    profile_complete: isProfileComplete,
    disclaimer: 'Nutritional targets are non-medical estimates designed to support balanced meal planning.',
    targets: {
      calories: baselineCalories,
      protein: targetProtein,
      carbohydrates: targetCarbs,
      fat: targetFat,
      fiber: targetFiber,
    },
    micronutrient_guidelines: micronutrientGuidelines,
    profile_summary: {
      health_goal: profile.health_goal || profile.fitness_goal || 'Balanced Nutrition',
      dietary_preference: profile.dietary_preference || 'Vegetarian',
      activity_level: profile.activity_level || 'Moderately Active',
    },
  };
}

/**
 * Update user custom nutrition goals.
 */
async function updateNutritionGoals(userId, goalsData) {
  const {
    calories_target,
    protein_target,
    carbohydrates_target,
    fat_target,
    fiber_target,
  } = goalsData;

  const cal = parseInt(calories_target, 10);
  const prot = parseFloat(protein_target);
  const carbs = parseFloat(carbohydrates_target);
  const fat = parseFloat(fat_target);
  const fiber = parseFloat(fiber_target);

  if (isNaN(cal) || cal < 800 || cal > 8000) {
    throw Object.assign(new Error('Calories target must be a realistic number between 800 and 8000 kcal'), { statusCode: 400 });
  }
  if (isNaN(prot) || prot < 20 || prot > 400) {
    throw Object.assign(new Error('Protein target must be between 20g and 400g'), { statusCode: 400 });
  }
  if (isNaN(carbs) || carbs < 30 || carbs > 800) {
    throw Object.assign(new Error('Carbohydrates target must be between 30g and 800g'), { statusCode: 400 });
  }
  if (isNaN(fat) || fat < 10 || fat > 300) {
    throw Object.assign(new Error('Fat target must be between 10g and 300g'), { statusCode: 400 });
  }
  if (isNaN(fiber) || fiber < 5 || fiber > 100) {
    throw Object.assign(new Error('Fiber target must be between 5g and 100g'), { statusCode: 400 });
  }

  await pool.query(
    `INSERT INTO nutrition_goals (user_id, calories_target, protein_target, carbohydrates_target, fat_target, fiber_target)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       calories_target = VALUES(calories_target),
       protein_target = VALUES(protein_target),
       carbohydrates_target = VALUES(carbohydrates_target),
       fat_target = VALUES(fat_target),
       fiber_target = VALUES(fiber_target)`,
    [userId, cal, prot, carbs, fat, fiber]
  );

  // Sync custom calorie target to health_goals to maintain cross-module consistency with Day 9
  await pool.query(
    `INSERT INTO health_goals (user_id, custom_calorie_target)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE custom_calorie_target = VALUES(custom_calorie_target)`,
    [userId, cal]
  );

  return {
    user_id: userId,
    calories_target: cal,
    protein_target: prot,
    carbohydrates_target: carbs,
    fat_target: fat,
    fiber_target: fiber,
  };
}

// ─────────────────────────────────────────────────────────────
// Module 2: Detailed Recipe Nutritional Information
// ─────────────────────────────────────────────────────────────

/**
 * Retrieve recipe with full nutritional details, per-serving values,
 * full-recipe values, and explicit tracking of missing/unavailable values.
 */
async function getRecipeNutritionDetails(recipeId) {
  const [rows] = await pool.query(
    `SELECT id, name, category, dietary_type, servings, preparation_time, cooking_time,
            calories, protein, carbohydrates, fiber, fat,
            saturated_fat, sugar, sodium, calcium, iron, potassium, vitamin_a, vitamin_c,
            allergen_verification_status, restriction_tags
     FROM recipes WHERE id = ? AND is_active = 1`,
    [recipeId]
  );

  if (rows.length === 0) {
    return null;
  }

  const r = rows[0];
  const servings = Number(r.servings) || 1;

  // Build per-serving and full recipe nutrient structures
  const parseVal = (val) => (val !== null && val !== undefined ? parseFloat(val) : null);

  const nutrientKeys = [
    { key: 'calories', unit: 'kcal', label: 'Calories', isMacro: true },
    { key: 'protein', unit: 'g', label: 'Protein', isMacro: true },
    { key: 'carbohydrates', unit: 'g', label: 'Carbohydrates', isMacro: true },
    { key: 'fat', unit: 'g', label: 'Total Fat', isMacro: true },
    { key: 'fiber', unit: 'g', label: 'Dietary Fiber', isMacro: true },
    { key: 'saturated_fat', unit: 'g', label: 'Saturated Fat', isMacro: false },
    { key: 'sugar', unit: 'g', label: 'Total Sugars', isMacro: false },
    { key: 'sodium', unit: 'mg', label: 'Sodium', isMacro: false },
    { key: 'calcium', unit: 'mg', label: 'Calcium', isMacro: false },
    { key: 'iron', unit: 'mg', label: 'Iron', isMacro: false },
    { key: 'potassium', unit: 'mg', label: 'Potassium', isMacro: false },
    { key: 'vitamin_a', unit: 'mcg', label: 'Vitamin A', isMacro: false },
    { key: 'vitamin_c', unit: 'mg', label: 'Vitamin C', isMacro: false },
  ];

  const perServing = {};
  const fullRecipe = {};
  const unavailableNutrients = [];

  for (const n of nutrientKeys) {
    const val = parseVal(r[n.key]);
    if (val !== null) {
      perServing[n.key] = { value: val, unit: n.unit, is_available: true };
      fullRecipe[n.key] = { value: parseFloat((val * servings).toFixed(2)), unit: n.unit, is_available: true };
    } else {
      perServing[n.key] = { value: null, unit: n.unit, is_available: false };
      fullRecipe[n.key] = { value: null, unit: n.unit, is_available: false };
      unavailableNutrients.push(n.label);
    }
  }

  return {
    id: r.id,
    name: r.name,
    category: r.category,
    dietary_type: r.dietary_type,
    servings,
    allergen_verification_status: r.allergen_verification_status,
    restriction_tags: safeJson(r.restriction_tags, []),
    per_serving: perServing,
    full_recipe: fullRecipe,
    unavailable_nutrients: unavailableNutrients,
    data_completeness_percentage: Math.round(((nutrientKeys.length - unavailableNutrients.length) / nutrientKeys.length) * 100),
  };
}

// ─────────────────────────────────────────────────────────────
// Module 3: Daily Food Intake Tracking
// ─────────────────────────────────────────────────────────────

/**
 * Log actual food consumption.
 * Supports decimal servings, meal category, date, and optional time.
 */
async function logFoodConsumption(userId, data) {
  const {
    recipe_id,
    meal_category,
    servings = 1.0,
    consumed_date,
    consumed_time = null,
    meal_plan_item_id = null,
  } = data;

  const recipeId = parseInt(recipe_id, 10);
  const servingsNum = parseFloat(servings);
  const dateStr = formatDateStr(consumed_date);

  if (isNaN(recipeId) || recipeId <= 0) {
    throw Object.assign(new Error('Valid recipe_id is required'), { statusCode: 400 });
  }
  if (isNaN(servingsNum) || servingsNum <= 0 || servingsNum > 50) {
    throw Object.assign(new Error('Servings must be a positive number up to 50'), { statusCode: 400 });
  }

  // Validate recipe exists
  const [recCheck] = await pool.query('SELECT id, name FROM recipes WHERE id = ? AND is_active = 1', [recipeId]);
  if (recCheck.length === 0) {
    throw Object.assign(new Error('Recipe not found or inactive'), { statusCode: 404 });
  }

  const category = meal_category || 'Other';

  const [insertRes] = await pool.query(
    `INSERT INTO meal_consumption (user_id, recipe_id, meal_plan_item_id, consumed_date, consumed_time, consumption_status, meal_type, servings)
     VALUES (?, ?, ?, ?, ?, 'consumed', ?, ?)`,
    [userId, recipeId, meal_plan_item_id, dateStr, consumed_time, category, servingsNum]
  );

  const loggedDetails = await getRecipeNutritionDetails(recipeId);

  return {
    id: insertRes.insertId,
    user_id: userId,
    recipe_id: recipeId,
    recipe_name: recCheck[0].name,
    meal_category: category,
    servings: servingsNum,
    consumed_date: dateStr,
    consumed_time: consumed_time,
    nutrition_consumed: calculateScaledNutrition(loggedDetails.per_serving, servingsNum),
  };
}

/**
 * Helper to scale nutritional values by servings consumed.
 */
function calculateScaledNutrition(perServing, servings) {
  const scaled = {};
  for (const [key, item] of Object.entries(perServing)) {
    if (item.value !== null) {
      scaled[key] = {
        value: parseFloat((item.value * servings).toFixed(2)),
        unit: item.unit,
        is_available: true,
      };
    } else {
      scaled[key] = { value: null, unit: item.unit, is_available: false };
    }
  }
  return scaled;
}

/**
 * Update an existing food consumption entry.
 */
async function updateFoodConsumption(userId, id, data) {
  const consumptionId = parseInt(id, 10);
  if (isNaN(consumptionId)) {
    throw Object.assign(new Error('Invalid consumption ID'), { statusCode: 400 });
  }

  const [existing] = await pool.query(
    'SELECT id, recipe_id, consumed_date, meal_type, servings, consumed_time FROM meal_consumption WHERE id = ? AND user_id = ?',
    [consumptionId, userId]
  );
  if (existing.length === 0) {
    throw Object.assign(new Error('Consumption record not found or access denied'), { statusCode: 404 });
  }

  const current = existing[0];
  const recipeId = data.recipe_id ? parseInt(data.recipe_id, 10) : current.recipe_id;
  const servings = data.servings !== undefined ? parseFloat(data.servings) : current.servings;
  const mealCategory = data.meal_category !== undefined ? data.meal_category : current.meal_type;
  const dateStr = data.consumed_date ? formatDateStr(data.consumed_date) : formatDateStr(current.consumed_date);
  const timeVal = data.consumed_time !== undefined ? data.consumed_time : current.consumed_time;

  if (isNaN(servings) || servings <= 0) {
    throw Object.assign(new Error('Servings must be a positive number'), { statusCode: 400 });
  }

  await pool.query(
    `UPDATE meal_consumption
     SET recipe_id = ?, servings = ?, meal_type = ?, consumed_date = ?, consumed_time = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND user_id = ?`,
    [recipeId, servings, mealCategory, dateStr, timeVal, consumptionId, userId]
  );

  return {
    id: consumptionId,
    recipe_id: recipeId,
    servings,
    meal_category: mealCategory,
    consumed_date: dateStr,
    consumed_time: timeVal,
  };
}

/**
 * Delete a food consumption entry.
 */
async function deleteFoodConsumption(userId, id) {
  const consumptionId = parseInt(id, 10);
  if (isNaN(consumptionId)) {
    throw Object.assign(new Error('Invalid consumption ID'), { statusCode: 400 });
  }

  const [result] = await pool.query(
    'DELETE FROM meal_consumption WHERE id = ? AND user_id = ?',
    [consumptionId, userId]
  );

  if (result.affectedRows === 0) {
    throw Object.assign(new Error('Consumption record not found or access denied'), { statusCode: 404 });
  }

  return { success: true, deleted_id: consumptionId };
}

/**
 * Retrieve all food consumption entries for a given date.
 */
async function getFoodConsumptionByDate(userId, date) {
  const dateStr = formatDateStr(date);

  const [rows] = await pool.query(
    `SELECT mc.id, mc.recipe_id, mc.meal_plan_item_id, mc.consumed_date, mc.consumed_time,
            mc.consumption_status, mc.meal_type AS meal_category, mc.servings,
            r.name AS recipe_name, r.category AS recipe_category, r.dietary_type, r.image_url,
            r.calories, r.protein, r.carbohydrates, r.fiber, r.fat,
            r.saturated_fat, r.sugar, r.sodium, r.calcium, r.iron, r.potassium, r.vitamin_a, r.vitamin_c
     FROM meal_consumption mc
     JOIN recipes r ON r.id = mc.recipe_id
     WHERE mc.user_id = ? AND mc.consumed_date = ?
     ORDER BY mc.consumed_time ASC, mc.id ASC`,
    [userId, dateStr]
  );

  return rows.map(row => {
    const s = parseFloat(row.servings) || 1.0;
    return {
      id: row.id,
      recipe_id: row.recipe_id,
      recipe_name: row.recipe_name,
      meal_category: row.meal_category || 'Other',
      dietary_type: row.dietary_type,
      servings: s,
      consumed_date: formatDateStr(row.consumed_date),
      consumed_time: row.consumed_time,
      consumption_status: row.consumption_status,
      // Scaled nutrients
      nutrients: {
        calories: Math.round((row.calories || 0) * s),
        protein: parseFloat(((row.protein || 0) * s).toFixed(1)),
        carbohydrates: parseFloat(((row.carbohydrates || 0) * s).toFixed(1)),
        fat: parseFloat(((row.fat || 0) * s).toFixed(1)),
        fiber: parseFloat(((row.fiber || 0) * s).toFixed(1)),
        saturated_fat: row.saturated_fat !== null ? parseFloat((row.saturated_fat * s).toFixed(2)) : null,
        sugar: row.sugar !== null ? parseFloat((row.sugar * s).toFixed(2)) : null,
        sodium: row.sodium !== null ? parseFloat((row.sodium * s).toFixed(1)) : null,
        calcium: row.calcium !== null ? parseFloat((row.calcium * s).toFixed(1)) : null,
        iron: row.iron !== null ? parseFloat((row.iron * s).toFixed(2)) : null,
        potassium: row.potassium !== null ? parseFloat((row.potassium * s).toFixed(1)) : null,
        vitamin_a: row.vitamin_a !== null ? parseFloat((row.vitamin_a * s).toFixed(1)) : null,
        vitamin_c: row.vitamin_c !== null ? parseFloat((row.vitamin_c * s).toFixed(1)) : null,
      },
    };
  });
}

// ─────────────────────────────────────────────────────────────
// Module 4 & 5: Daily Summary & Meal-Wise Analysis
// ─────────────────────────────────────────────────────────────

/**
 * Get daily nutrition summary comparing consumed nutrients against personalized targets.
 */
async function getDailyNutritionSummary(userId, date) {
  const dateStr = formatDateStr(date);
  const [targetData, loggedItems] = await Promise.all([
    getNutritionTargets(userId),
    getFoodConsumptionByDate(userId, dateStr),
  ]);

  // Only consumed items contribute
  const consumedItems = loggedItems.filter(item => item.consumption_status === 'consumed');

  // Aggregation
  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  let totalFiber = 0;

  let totalSaturatedFat = 0;
  let totalSugar = 0;
  let totalSodium = 0;
  let totalCalcium = 0;
  let totalIron = 0;
  let totalPotassium = 0;
  let totalVitaminA = 0;
  let totalVitaminC = 0;

  let satFatCount = 0;
  let sugarCount = 0;
  let sodiumCount = 0;
  let calciumCount = 0;
  let ironCount = 0;
  let potassiumCount = 0;
  let vitACount = 0;
  let vitCCount = 0;

  for (const item of consumedItems) {
    const n = item.nutrients;
    totalCalories += n.calories || 0;
    totalProtein += n.protein || 0;
    totalCarbs += n.carbohydrates || 0;
    totalFat += n.fat || 0;
    totalFiber += n.fiber || 0;

    if (n.saturated_fat !== null) { totalSaturatedFat += n.saturated_fat; satFatCount++; }
    if (n.sugar !== null) { totalSugar += n.sugar; sugarCount++; }
    if (n.sodium !== null) { totalSodium += n.sodium; sodiumCount++; }
    if (n.calcium !== null) { totalCalcium += n.calcium; calciumCount++; }
    if (n.iron !== null) { totalIron += n.iron; ironCount++; }
    if (n.potassium !== null) { totalPotassium += n.potassium; potassiumCount++; }
    if (n.vitamin_a !== null) { totalVitaminA += n.vitamin_a; vitACount++; }
    if (n.vitamin_c !== null) { totalVitaminC += n.vitamin_c; vitCCount++; }
  }

  const targets = targetData.targets;

  // Status evaluators
  const getStatus = (consumed, target) => {
    if (!target) return 'insufficient_data';
    const pct = (consumed / target) * 100;
    if (pct < 85) return 'below_target';
    if (pct <= 115) return 'within_target';
    return 'above_target';
  };

  const macrosSummary = {
    calories: {
      consumed: Math.round(totalCalories),
      target: targets.calories,
      unit: 'kcal',
      percentage: Math.round((totalCalories / targets.calories) * 100),
      status: getStatus(totalCalories, targets.calories),
    },
    protein: {
      consumed: parseFloat(totalProtein.toFixed(1)),
      target: targets.protein,
      unit: 'g',
      percentage: Math.round((totalProtein / targets.protein) * 100),
      status: getStatus(totalProtein, targets.protein),
    },
    carbohydrates: {
      consumed: parseFloat(totalCarbs.toFixed(1)),
      target: targets.carbohydrates,
      unit: 'g',
      percentage: Math.round((totalCarbs / targets.carbohydrates) * 100),
      status: getStatus(totalCarbs, targets.carbohydrates),
    },
    fat: {
      consumed: parseFloat(totalFat.toFixed(1)),
      target: targets.fat,
      unit: 'g',
      percentage: Math.round((totalFat / targets.fat) * 100),
      status: getStatus(totalFat, targets.fat),
    },
    fiber: {
      consumed: parseFloat(totalFiber.toFixed(1)),
      target: targets.fiber,
      unit: 'g',
      percentage: Math.round((totalFiber / targets.fiber) * 100),
      status: getStatus(totalFiber, targets.fiber),
    },
  };

  const totalItems = consumedItems.length;
  const guidelines = targetData.micronutrient_guidelines;

  const micronutrientsSummary = {
    saturated_fat: {
      consumed: satFatCount > 0 ? parseFloat(totalSaturatedFat.toFixed(2)) : null,
      max_recommended: guidelines.saturated_fat_max,
      unit: 'g',
      is_available: satFatCount > 0,
      coverage_percentage: totalItems > 0 ? Math.round((satFatCount / totalItems) * 100) : 0,
      status: totalSaturatedFat <= guidelines.saturated_fat_max ? 'safe' : 'above_limit',
    },
    sugar: {
      consumed: sugarCount > 0 ? parseFloat(totalSugar.toFixed(2)) : null,
      max_recommended: guidelines.sugar_max,
      unit: 'g',
      is_available: sugarCount > 0,
      coverage_percentage: totalItems > 0 ? Math.round((sugarCount / totalItems) * 100) : 0,
      status: totalSugar <= guidelines.sugar_max ? 'safe' : 'above_limit',
    },
    sodium: {
      consumed: sodiumCount > 0 ? parseFloat(totalSodium.toFixed(1)) : null,
      max_recommended: guidelines.sodium_max,
      unit: 'mg',
      is_available: sodiumCount > 0,
      coverage_percentage: totalItems > 0 ? Math.round((sodiumCount / totalItems) * 100) : 0,
      status: totalSodium <= guidelines.sodium_max ? 'safe' : 'above_limit',
    },
    calcium: {
      consumed: calciumCount > 0 ? parseFloat(totalCalcium.toFixed(1)) : null,
      target: guidelines.calcium_target,
      unit: 'mg',
      is_available: calciumCount > 0,
      coverage_percentage: totalItems > 0 ? Math.round((calciumCount / totalItems) * 100) : 0,
    },
    iron: {
      consumed: ironCount > 0 ? parseFloat(totalIron.toFixed(2)) : null,
      target: guidelines.iron_target,
      unit: 'mg',
      is_available: ironCount > 0,
      coverage_percentage: totalItems > 0 ? Math.round((ironCount / totalItems) * 100) : 0,
    },
    potassium: {
      consumed: potassiumCount > 0 ? parseFloat(totalPotassium.toFixed(1)) : null,
      target: guidelines.potassium_target,
      unit: 'mg',
      is_available: potassiumCount > 0,
      coverage_percentage: totalItems > 0 ? Math.round((potassiumCount / totalItems) * 100) : 0,
    },
    vitamin_a: {
      consumed: vitACount > 0 ? parseFloat(totalVitaminA.toFixed(1)) : null,
      target: guidelines.vitamin_a_target,
      unit: 'mcg',
      is_available: vitACount > 0,
      coverage_percentage: totalItems > 0 ? Math.round((vitACount / totalItems) * 100) : 0,
    },
    vitamin_c: {
      consumed: vitCCount > 0 ? parseFloat(totalVitaminC.toFixed(1)) : null,
      target: guidelines.vitamin_c_target,
      unit: 'mg',
      is_available: vitCCount > 0,
      coverage_percentage: totalItems > 0 ? Math.round((vitCCount / totalItems) * 100) : 0,
    },
  };

  return {
    date: dateStr,
    total_meals_consumed: consumedItems.length,
    targets_info: targetData,
    macros: macrosSummary,
    micronutrients: micronutrientsSummary,
    items: loggedItems,
  };
}

/**
 * Get meal-wise nutritional analysis for a date.
 */
async function getMealWiseAnalysis(userId, date) {
  const dateStr = formatDateStr(date);
  const items = await getFoodConsumptionByDate(userId, dateStr);

  const categories = ['Breakfast', 'Lunch', 'Evening Snacks', 'Dinner', 'Other'];
  const mealMap = {};

  for (const cat of categories) {
    mealMap[cat] = {
      meal_category: cat,
      calories: 0,
      protein: 0,
      carbohydrates: 0,
      fat: 0,
      fiber: 0,
      contribution_percentage: 0,
      items: [],
    };
  }

  let totalDayCalories = 0;

  for (const item of items) {
    if (item.consumption_status !== 'consumed') continue;

    const cat = mealMap[item.meal_category] ? item.meal_category : 'Other';
    const n = item.nutrients;

    mealMap[cat].calories += n.calories || 0;
    mealMap[cat].protein += n.protein || 0;
    mealMap[cat].carbohydrates += n.carbohydrates || 0;
    mealMap[cat].fat += n.fat || 0;
    mealMap[cat].fiber += n.fiber || 0;
    mealMap[cat].items.push(item);

    totalDayCalories += n.calories || 0;
  }

  // Calculate percentages
  const result = categories.map(cat => {
    const m = mealMap[cat];
    const cal = Math.round(m.calories);
    return {
      meal_category: cat,
      calories: cal,
      protein: parseFloat(m.protein.toFixed(1)),
      carbohydrates: parseFloat(m.carbohydrates.toFixed(1)),
      fat: parseFloat(m.fat.toFixed(1)),
      fiber: parseFloat(m.fiber.toFixed(1)),
      contribution_percentage: totalDayCalories > 0 ? Math.round((cal / totalDayCalories) * 100) : 0,
      items_count: m.items.length,
      items: m.items,
    };
  });

  return {
    date: dateStr,
    total_calories: Math.round(totalDayCalories),
    meals: result,
  };
}

// ─────────────────────────────────────────────────────────────
// Module 6 & 8: Nutrition Balance Analysis & Suggestions
// ─────────────────────────────────────────────────────────────

/**
 * Analyze nutritional balance, macro distribution, and generate observational tips.
 */
async function getNutritionBalanceAnalysis(userId, date) {
  const dateStr = formatDateStr(date);
  const summary = await getDailyNutritionSummary(userId, dateStr);

  const { macros, micronutrients, total_meals_consumed } = summary;
  const observations = [];

  if (total_meals_consumed === 0) {
    observations.push({
      type: 'neutral',
      metric: 'Tracking',
      title: 'No Food Logged Today',
      description: 'Record the meals and snacks you have eaten to analyze your nutritional balance.',
    });
    return {
      date: dateStr,
      macro_distribution: { protein_pct: 0, carbs_pct: 0, fat_pct: 0 },
      observations,
    };
  }

  // Calculate macronutrient energy distribution (% of total energy)
  const totalCal = macros.calories.consumed || 1;
  const proteinKcal = (macros.protein.consumed || 0) * 4;
  const carbsKcal = (macros.carbohydrates.consumed || 0) * 4;
  const fatKcal = (macros.fat.consumed || 0) * 9;

  const proteinPct = Math.round((proteinKcal / totalCal) * 100);
  const carbsPct = Math.round((carbsKcal / totalCal) * 100);
  const fatPct = Math.round((fatKcal / totalCal) * 100);

  // 1. Protein Analysis
  if (macros.protein.status === 'below_target') {
    const diff = (macros.protein.target - macros.protein.consumed).toFixed(1);
    observations.push({
      type: 'info',
      metric: 'Protein',
      title: 'Protein Below Target',
      description: `You are ${diff}g below your estimated daily protein goal (${macros.protein.target}g). Including pulses, lentils, paneer, or soy can help balance your intake.`,
    });
  } else if (macros.protein.status === 'within_target') {
    observations.push({
      type: 'success',
      metric: 'Protein',
      title: 'Balanced Protein Intake',
      description: `Your protein consumption (${macros.protein.consumed}g) is in good alignment with your estimated daily goal.`,
    });
  }

  // 2. Fiber Analysis
  if (macros.fiber.consumed < 20) {
    observations.push({
      type: 'info',
      metric: 'Fiber',
      title: 'Low Fiber Intake',
      description: `You have logged ${macros.fiber.consumed}g of dietary fiber. Adding green vegetables, whole grains (oats/millets), or sprouted legumes can improve digestion.`,
    });
  } else if (macros.fiber.consumed >= 28) {
    observations.push({
      type: 'success',
      metric: 'Fiber',
      title: 'Optimal Fiber Intake',
      description: `Great job! You achieved ${macros.fiber.consumed}g of dietary fiber, supporting metabolic and digestive health.`,
    });
  }

  // 3. Sodium & Sugar Moderation
  if (micronutrients.sodium.consumed !== null && micronutrients.sodium.consumed > 2000) {
    observations.push({
      type: 'warning',
      metric: 'Sodium',
      title: 'High Sodium Awareness',
      description: `Logged sodium is ${micronutrients.sodium.consumed} mg (recommended limit < 2,000 mg). Consider moderating salt or high-sodium condiments.`,
    });
  }

  if (micronutrients.sugar.consumed !== null && micronutrients.sugar.consumed > 45) {
    observations.push({
      type: 'warning',
      metric: 'Sugar',
      title: 'Sugar Intake Notice',
      description: `Logged sugars total ${micronutrients.sugar.consumed}g. Choosing whole fresh fruits over sweetened beverages helps maintain energy stability.`,
    });
  }

  return {
    date: dateStr,
    macro_distribution: {
      protein_pct: proteinPct,
      carbs_pct: carbsPct,
      fat_pct: fatPct,
    },
    observations,
  };
}

/**
 * Generate personalized, rule-based recipe suggestions based on current nutritional intake.
 */
async function getNutritionSuggestions(userId, date) {
  const dateStr = formatDateStr(date);
  const [summary, profileRows] = await Promise.all([
    getDailyNutritionSummary(userId, dateStr),
    pool.query('SELECT dietary_preference, food_allergies FROM user_profiles WHERE user_id = ?', [userId]),
  ]);

  const profile = profileRows[0]?.[0] || {};
  const allergies = safeJson(profile.food_allergies, []);
  const dietPref = profile.dietary_preference || null;

  const suggestions = [];
  const { macros } = summary;

  // 1. High Protein suggestions if protein is below target
  if (macros.protein.status === 'below_target') {
    let query = `
      SELECT id, name, category, dietary_type, calories, protein, fiber, fat
      FROM recipes
      WHERE is_active = 1 AND protein >= 10
    `;
    const params = [];
    if (dietPref) {
      query += ' AND dietary_type = ?';
      params.push(dietPref);
    }
    query += ' ORDER BY protein DESC LIMIT 4';

    const [recipes] = await pool.query(query, params);
    suggestions.push({
      category: 'Protein Boost',
      reason: `Your protein intake is currently ${macros.protein.consumed}g (${macros.protein.percentage}% of target). These dishes offer rich protein sources compatible with your diet:`,
      recipes,
    });
  }

  // 2. High Fiber suggestions if fiber is below 25g
  if (macros.fiber.consumed < 25) {
    let query = `
      SELECT id, name, category, dietary_type, calories, protein, fiber, fat
      FROM recipes
      WHERE is_active = 1 AND fiber >= 4.5
    `;
    const params = [];
    if (dietPref) {
      query += ' AND dietary_type = ?';
      params.push(dietPref);
    }
    query += ' ORDER BY fiber DESC LIMIT 4';

    const [recipes] = await pool.query(query, params);
    suggestions.push({
      category: 'Fiber Rich Options',
      reason: `Boost your digestive health with these fiber-dense recipes (${macros.fiber.consumed}g logged today):`,
      recipes,
    });
  }

  // 3. Balanced, lighter options if calories are above 115%
  if (macros.calories.status === 'above_target') {
    let query = `
      SELECT id, name, category, dietary_type, calories, protein, fiber, fat
      FROM recipes
      WHERE is_active = 1 AND calories <= 250
    `;
    const params = [];
    if (dietPref) {
      query += ' AND dietary_type = ?';
      params.push(dietPref);
    }
    query += ' ORDER BY calories ASC LIMIT 4';

    const [recipes] = await pool.query(query, params);
    suggestions.push({
      category: 'Light & Nutrient Dense Alternatives',
      reason: `Calorie intake is currently above target (${macros.calories.consumed} kcal). Consider lighter meal options for your next meal:`,
      recipes,
    });
  }

  return {
    date: dateStr,
    dietary_preference: dietPref,
    suggestions,
  };
}

// ─────────────────────────────────────────────────────────────
// Module 7: Weekly Nutrition Report
// ─────────────────────────────────────────────────────────────

/**
 * Generate weekly nutrition report across 7 consecutive days ending on endDate.
 */
async function getWeeklyNutritionReport(userId, endDate = new Date()) {
  const endObj = new Date(endDate);
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(endObj);
    d.setDate(d.getDate() - i);
    days.push(formatDateStr(d));
  }

  const startDate = days[0];
  const finalDate = days[6];

  const [targetsData, ...dailySummaries] = await Promise.all([
    getNutritionTargets(userId),
    ...days.map(d => getDailyNutritionSummary(userId, d)),
  ]);

  const targets = targetsData.targets;

  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  let totalFiber = 0;
  let trackedDaysCount = 0;

  const dailyTrend = dailySummaries.map((s, idx) => {
    const dateStr = days[idx];
    const dayName = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
    const hasData = s.total_meals_consumed > 0;

    if (hasData) trackedDaysCount++;

    totalCalories += s.macros.calories.consumed;
    totalProtein += s.macros.protein.consumed;
    totalCarbs += s.macros.carbohydrates.consumed;
    totalFat += s.macros.fat.consumed;
    totalFiber += s.macros.fiber.consumed;

    return {
      date: dateStr,
      day_name: dayName,
      calories: s.macros.calories.consumed,
      target_calories: targets.calories,
      protein: s.macros.protein.consumed,
      target_protein: targets.protein,
      carbohydrates: s.macros.carbohydrates.consumed,
      fat: s.macros.fat.consumed,
      fiber: s.macros.fiber.consumed,
      meals_logged: s.total_meals_consumed,
      is_tracked: hasData,
    };
  });

  const divisor = trackedDaysCount > 0 ? trackedDaysCount : 7;
  const avgCalories = Math.round(totalCalories / divisor);
  const avgProtein = parseFloat((totalProtein / divisor).toFixed(1));
  const avgCarbs = parseFloat((totalCarbs / divisor).toFixed(1));
  const avgFat = parseFloat((totalFat / divisor).toFixed(1));
  const avgFiber = parseFloat((totalFiber / divisor).toFixed(1));

  return {
    start_date: startDate,
    end_date: finalDate,
    tracked_days: trackedDaysCount,
    untracked_days: 7 - trackedDaysCount,
    targets,
    weekly_averages: {
      avg_daily_calories: avgCalories,
      avg_daily_protein: avgProtein,
      avg_daily_carbohydrates: avgCarbs,
      avg_daily_fat: avgFat,
      avg_daily_fiber: avgFiber,
    },
    weekly_totals: {
      total_calories: totalCalories,
      total_protein: parseFloat(totalProtein.toFixed(1)),
      total_carbohydrates: parseFloat(totalCarbs.toFixed(1)),
      total_fat: parseFloat(totalFat.toFixed(1)),
      total_fiber: parseFloat(totalFiber.toFixed(1)),
    },
    daily_trends: dailyTrend,
  };
}

module.exports = {
  getNutritionTargets,
  updateNutritionGoals,
  getRecipeNutritionDetails,
  logFoodConsumption,
  updateFoodConsumption,
  deleteFoodConsumption,
  getFoodConsumptionByDate,
  getDailyNutritionSummary,
  getMealWiseAnalysis,
  getNutritionBalanceAnalysis,
  getNutritionSuggestions,
  getWeeklyNutritionReport,
};
