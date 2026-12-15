/**
 * MealMate – Day 9: Health & Activity Tracking Model
 * Consolidated Health Dashboard, Daily Nutrition, Water, Steps, Weight & Goals.
 * Pure MySQL + Node.js logic with parameterized queries and strict user data isolation.
 */
const { pool } = require('../config/db');

// ─────────────────────────────────────────────────────────────
// Helper Utilities
// ─────────────────────────────────────────────────────────────

/**
 * Format a Date object or string as 'YYYY-MM-DD'.
 */
const formatDateStr = (d = new Date()) => {
  if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  const dateObj = new Date(d);
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Safely parse JSON or return fallback.
 */
const safeJson = (val, fallback = null) => {
  if (!val) return fallback;
  if (typeof val === 'object') return val;
  try { return JSON.parse(val); } catch { return fallback; }
};

// ─────────────────────────────────────────────────────────────
// Module F & J: Health Goals & Non-Medical Estimated Targets
// ─────────────────────────────────────────────────────────────

/**
 * Get or initialize health goals for user.
 */
async function getHealthGoals(userId) {
  const [rows] = await pool.query(
    'SELECT user_id, water_goal_ml, step_goal, custom_calorie_target FROM health_goals WHERE user_id = ?',
    [userId]
  );

  if (rows.length > 0) {
    return rows[0];
  }

  // Create default goals if not yet present
  const defaultGoals = {
    user_id: userId,
    water_goal_ml: 2500,
    step_goal: 8000,
    custom_calorie_target: null,
  };

  await pool.query(
    'INSERT INTO health_goals (user_id, water_goal_ml, step_goal, custom_calorie_target) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE user_id = user_id',
    [userId, defaultGoals.water_goal_ml, defaultGoals.step_goal, defaultGoals.custom_calorie_target]
  );

  return defaultGoals;
}

/**
 * Update user health goals.
 */
async function updateHealthGoals(userId, goalsData) {
  const { water_goal_ml, step_goal, custom_calorie_target } = goalsData;

  const current = await getHealthGoals(userId);
  const updatedWater = Number(water_goal_ml) > 0 ? Number(water_goal_ml) : current.water_goal_ml;
  const updatedStep = Number(step_goal) > 0 ? Number(step_goal) : current.step_goal;
  const updatedCal = custom_calorie_target !== undefined
    ? (custom_calorie_target ? Number(custom_calorie_target) : null)
    : current.custom_calorie_target;

  await pool.query(
    `INSERT INTO health_goals (user_id, water_goal_ml, step_goal, custom_calorie_target)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       water_goal_ml = VALUES(water_goal_ml),
       step_goal = VALUES(step_goal),
       custom_calorie_target = VALUES(custom_calorie_target)`,
    [userId, updatedWater, updatedStep, updatedCal]
  );

  return {
    user_id: userId,
    water_goal_ml: updatedWater,
    step_goal: updatedStep,
    custom_calorie_target: updatedCal,
  };
}

/**
 * Calculate estimated daily nutritional targets based on user profile (Mifflin-St Jeor estimate).
 * Note: These are non-medical informational estimates.
 */
async function calculateEstimatedTargets(userId) {
  const goals = await getHealthGoals(userId);

  // Fetch user profile
  const [profileRows] = await pool.query(
    `SELECT age, gender, height_cm, current_weight_kg, target_weight_kg, fitness_goal, health_goal, activity_level
     FROM user_profiles WHERE user_id = ?`,
    [userId]
  );

  const profile = profileRows[0] || {};
  const weight = Number(profile.current_weight_kg) || 68; // fallback average reference
  const height = Number(profile.height_cm) || 170;
  const age = Number(profile.age) || 28;
  const gender = (profile.gender || 'unspecified').toLowerCase();
  const activity = (profile.activity_level || 'moderately active').toLowerCase();
  const healthGoal = (profile.health_goal || profile.fitness_goal || 'Balanced Nutrition').toLowerCase();

  let estimatedCalories = 2000;

  if (goals.custom_calorie_target) {
    estimatedCalories = Number(goals.custom_calorie_target);
  } else {
    // Mifflin-St Jeor formula estimate
    let bmr;
    if (gender === 'male') {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else if (gender === 'female') {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 78; // neutral midpoint
    }

    // Activity multiplier
    let multiplier = 1.375; // lightly active
    if (activity.includes('sedentary')) multiplier = 1.2;
    else if (activity.includes('moderately') || activity.includes('moderate')) multiplier = 1.55;
    else if (activity.includes('very') || activity.includes('active')) multiplier = 1.725;
    else if (activity.includes('super') || activity.includes('athlete')) multiplier = 1.9;

    const tdee = Math.round(bmr * multiplier);

    // Goal adjustment
    if (healthGoal.includes('lose') || healthGoal.includes('loss') || healthGoal.includes('weight management')) {
      estimatedCalories = Math.max(1400, tdee - 400);
    } else if (healthGoal.includes('gain') || healthGoal.includes('build') || healthGoal.includes('muscle')) {
      estimatedCalories = tdee + 350;
    } else {
      estimatedCalories = tdee;
    }
  }

  // Estimated balanced macronutrient breakdown
  // Protein: ~1.4g per kg or ~20% of calories (4 kcal/g)
  const targetProtein = Math.round((estimatedCalories * 0.20) / 4);
  // Carbohydrates: ~50% of calories (4 kcal/g)
  const targetCarbs = Math.round((estimatedCalories * 0.50) / 4);
  // Fat: ~30% of calories (9 kcal/g)
  const targetFat = Math.round((estimatedCalories * 0.30) / 9);
  // Fiber: ~28g standard guideline
  const targetFiber = 28;

  return {
    is_estimated: true,
    disclaimer: 'All calorie and nutrition targets are non-medical estimates for healthy eating support.',
    target_calories: estimatedCalories,
    target_protein: targetProtein,
    target_carbohydrates: targetCarbs,
    target_fat: targetFat,
    target_fiber: targetFiber,
    water_goal_ml: goals.water_goal_ml,
    step_goal: goals.step_goal,
  };
}

// ─────────────────────────────────────────────────────────────
// Module B: Daily Nutrition & Meal Consumption Tracking
// ─────────────────────────────────────────────────────────────

/**
 * Record or update meal consumption status (consumed or skipped).
 */
async function recordMealConsumption(userId, data) {
  const {
    meal_plan_item_id = null,
    recipe_id,
    consumed_date,
    consumption_status = 'consumed',
    meal_type = null,
  } = data;

  const dateStr = formatDateStr(consumed_date);

  if (!recipe_id) {
    throw Object.assign(new Error('recipe_id is required'), { statusCode: 400 });
  }

  const status = consumption_status === 'skipped' ? 'skipped' : 'consumed';

  // Check if a record already exists for this meal_plan_item or (user, recipe, date, meal_type)
  let existingId = null;
  if (meal_plan_item_id) {
    const [existing] = await pool.query(
      'SELECT id FROM meal_consumption WHERE user_id = ? AND meal_plan_item_id = ? AND consumed_date = ?',
      [userId, meal_plan_item_id, dateStr]
    );
    if (existing.length > 0) existingId = existing[0].id;
  } else {
    const [existing] = await pool.query(
      'SELECT id FROM meal_consumption WHERE user_id = ? AND recipe_id = ? AND consumed_date = ? AND meal_type <=> ?',
      [userId, recipe_id, dateStr, meal_type]
    );
    if (existing.length > 0) existingId = existing[0].id;
  }

  if (existingId) {
    await pool.query(
      'UPDATE meal_consumption SET consumption_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
      [status, existingId, userId]
    );
    return { id: existingId, user_id: userId, recipe_id, consumed_date: dateStr, consumption_status: status, meal_type };
  }

  const [insertResult] = await pool.query(
    `INSERT INTO meal_consumption (user_id, meal_plan_item_id, recipe_id, consumed_date, consumption_status, meal_type)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, meal_plan_item_id, recipe_id, dateStr, status, meal_type]
  );

  return {
    id: insertResult.insertId,
    user_id: userId,
    meal_plan_item_id,
    recipe_id,
    consumed_date: dateStr,
    consumption_status: status,
    meal_type,
  };
}

/**
 * Update consumption status of an existing record.
 */
async function updateMealConsumptionStatus(userId, consumptionId, status) {
  const validStatus = status === 'skipped' ? 'skipped' : 'consumed';
  const [result] = await pool.query(
    'UPDATE meal_consumption SET consumption_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
    [validStatus, consumptionId, userId]
  );

  if (result.affectedRows === 0) {
    throw Object.assign(new Error('Meal consumption record not found or access denied'), { statusCode: 404 });
  }

  return { id: consumptionId, consumption_status: validStatus };
}

/**
 * Retrieve all meal consumption records and planned meals for a user on a given date.
 */
async function getMealConsumptionForDate(userId, date) {
  const dateStr = formatDateStr(date);

  // 1. Get logged meal consumption records for this date
  const [consumptionRows] = await pool.query(
    `SELECT mc.id AS consumption_id, mc.meal_plan_item_id, mc.recipe_id, mc.consumed_date,
            mc.consumption_status, mc.meal_type, mc.created_at,
            r.name AS recipe_name, r.category AS recipe_category, r.dietary_type, r.image_url,
            r.calories, r.protein, r.carbohydrates, r.fiber, r.fat
     FROM meal_consumption mc
     JOIN recipes r ON r.id = mc.recipe_id
     WHERE mc.user_id = ? AND mc.consumed_date = ?
     ORDER BY mc.id ASC`,
    [userId, dateStr]
  );

  // 2. Also check if user has meal_plan_items scheduled for this date from saved plans
  const [plannedRows] = await pool.query(
    `SELECT mpi.id AS meal_plan_item_id, mpi.meal_plan_id, mpi.recipe_id, mpi.plan_date,
            mpi.meal_type, mpi.servings,
            r.name AS recipe_name, r.category AS recipe_category, r.dietary_type, r.image_url,
            r.calories, r.protein, r.carbohydrates, r.fiber, r.fat
     FROM meal_plan_items mpi
     JOIN meal_plans mp ON mp.id = mpi.meal_plan_id
     JOIN recipes r ON r.id = mpi.recipe_id
     WHERE mp.user_id = ? AND mpi.plan_date = ?
     ORDER BY mpi.id ASC`,
    [userId, dateStr]
  );

  // Merge: create a unified list of meals for the day
  // Track consumption status for each planned item
  const consumptionByPlanItem = {};
  for (const c of consumptionRows) {
    if (c.meal_plan_item_id) {
      consumptionByPlanItem[c.meal_plan_item_id] = c;
    }
  }

  const mergedMeals = [];
  const handledConsumptionIds = new Set();

  for (const p of plannedRows) {
    const logged = consumptionByPlanItem[p.meal_plan_item_id];
    if (logged) {
      handledConsumptionIds.add(logged.consumption_id);
      mergedMeals.push({
        source: 'planned_meal',
        meal_plan_item_id: p.meal_plan_item_id,
        consumption_id: logged.consumption_id,
        recipe_id: p.recipe_id,
        recipe_name: p.recipe_name,
        meal_type: p.meal_type || logged.meal_type || p.recipe_category,
        dietary_type: p.dietary_type,
        calories: Number(p.calories) || 0,
        protein: parseFloat(p.protein) || 0,
        carbohydrates: parseFloat(p.carbohydrates) || 0,
        fiber: parseFloat(p.fiber) || 0,
        fat: parseFloat(p.fat) || 0,
        consumption_status: logged.consumption_status, // 'consumed' or 'skipped'
        is_eaten: logged.consumption_status === 'consumed',
      });
    } else {
      // Planned but not yet logged
      mergedMeals.push({
        source: 'planned_meal',
        meal_plan_item_id: p.meal_plan_item_id,
        consumption_id: null,
        recipe_id: p.recipe_id,
        recipe_name: p.recipe_name,
        meal_type: p.meal_type || p.recipe_category,
        dietary_type: p.dietary_type,
        calories: Number(p.calories) || 0,
        protein: parseFloat(p.protein) || 0,
        carbohydrates: parseFloat(p.carbohydrates) || 0,
        fiber: parseFloat(p.fiber) || 0,
        fat: parseFloat(p.fat) || 0,
        consumption_status: 'unmarked',
        is_eaten: false,
      });
    }
  }

  // Include direct meal consumption logs not attached to a meal_plan_item
  for (const c of consumptionRows) {
    if (!handledConsumptionIds.has(c.consumption_id)) {
      mergedMeals.push({
        source: 'direct_log',
        meal_plan_item_id: null,
        consumption_id: c.consumption_id,
        recipe_id: c.recipe_id,
        recipe_name: c.recipe_name,
        meal_type: c.meal_type || c.recipe_category,
        dietary_type: c.dietary_type,
        calories: Number(c.calories) || 0,
        protein: parseFloat(c.protein) || 0,
        carbohydrates: parseFloat(c.carbohydrates) || 0,
        fiber: parseFloat(c.fiber) || 0,
        fat: parseFloat(c.fat) || 0,
        consumption_status: c.consumption_status,
        is_eaten: c.consumption_status === 'consumed',
      });
    }
  }

  // Calculate actual consumed totals ONLY from meals with consumption_status = 'consumed'
  const consumedMeals = mergedMeals.filter(m => m.consumption_status === 'consumed');
  const skippedMeals = mergedMeals.filter(m => m.consumption_status === 'skipped');

  const consumedTotals = {
    calories: Math.round(consumedMeals.reduce((s, m) => s + m.calories, 0)),
    protein: parseFloat(consumedMeals.reduce((s, m) => s + m.protein, 0).toFixed(1)),
    carbohydrates: parseFloat(consumedMeals.reduce((s, m) => s + m.carbohydrates, 0).toFixed(1)),
    fiber: parseFloat(consumedMeals.reduce((s, m) => s + m.fiber, 0).toFixed(1)),
    fat: parseFloat(consumedMeals.reduce((s, m) => s + m.fat, 0).toFixed(1)),
  };

  return {
    date: dateStr,
    meals: mergedMeals,
    consumed_totals: consumedTotals,
    meals_consumed_count: consumedMeals.length,
    meals_skipped_count: skippedMeals.length,
    total_meals_recorded: mergedMeals.length,
  };
}

// ─────────────────────────────────────────────────────────────
// Module C: Daily Water Tracking
// ─────────────────────────────────────────────────────────────

/**
 * Add a water consumption entry.
 */
async function addWaterIntake(userId, data) {
  const { quantity_ml, recorded_date } = data;
  const qty = Number(quantity_ml);

  if (!qty || qty <= 0 || qty > 10000) {
    throw Object.assign(new Error('Water quantity must be a positive number up to 10,000 ml'), { statusCode: 400 });
  }

  const dateStr = formatDateStr(recorded_date);

  const [result] = await pool.query(
    'INSERT INTO water_intake (user_id, quantity_ml, recorded_date) VALUES (?, ?, ?)',
    [userId, qty, dateStr]
  );

  return {
    id: result.insertId,
    user_id: userId,
    quantity_ml: qty,
    recorded_date: dateStr,
  };
}

/**
 * Get water intake entries and total for a specific date.
 */
async function getWaterIntakeForDate(userId, date) {
  const dateStr = formatDateStr(date);

  const [rows] = await pool.query(
    'SELECT id, quantity_ml, recorded_date, recorded_at FROM water_intake WHERE user_id = ? AND recorded_date = ? ORDER BY recorded_at DESC, id DESC',
    [userId, dateStr]
  );

  const totalWater = rows.reduce((acc, curr) => acc + curr.quantity_ml, 0);

  return {
    date: dateStr,
    total_water_ml: totalWater,
    entries_count: rows.length,
    entries: rows,
  };
}

/**
 * Update an individual water record.
 */
async function updateWaterIntake(userId, id, quantity_ml) {
  const qty = Number(quantity_ml);
  if (!qty || qty <= 0 || qty > 10000) {
    throw Object.assign(new Error('Water quantity must be between 1 and 10,000 ml'), { statusCode: 400 });
  }

  const [result] = await pool.query(
    'UPDATE water_intake SET quantity_ml = ? WHERE id = ? AND user_id = ?',
    [qty, id, userId]
  );

  if (result.affectedRows === 0) {
    throw Object.assign(new Error('Water record not found or access denied'), { statusCode: 404 });
  }

  return { id: Number(id), quantity_ml: qty };
}

/**
 * Delete an individual water record.
 */
async function deleteWaterIntake(userId, id) {
  const [result] = await pool.query(
    'DELETE FROM water_intake WHERE id = ? AND user_id = ?',
    [id, userId]
  );

  if (result.affectedRows === 0) {
    throw Object.assign(new Error('Water record not found or access denied'), { statusCode: 404 });
  }

  return { success: true, deleted_id: Number(id) };
}

// ─────────────────────────────────────────────────────────────
// Module D: Daily Step Tracking
// ─────────────────────────────────────────────────────────────

/**
 * Record or update steps for a date (manually entered).
 */
async function recordDailySteps(userId, data) {
  const { step_count, recorded_date } = data;
  const count = Number(step_count);

  if (isNaN(count) || count < 0 || count > 150000) {
    throw Object.assign(new Error('Step count must be a non-negative number up to 150,000'), { statusCode: 400 });
  }

  const dateStr = formatDateStr(recorded_date);

  await pool.query(
    `INSERT INTO daily_steps (user_id, step_count, recorded_date)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE step_count = VALUES(step_count), updated_at = CURRENT_TIMESTAMP`,
    [userId, count, dateStr]
  );

  return {
    user_id: userId,
    step_count: count,
    recorded_date: dateStr,
    source: 'manual_entry',
  };
}

/**
 * Get daily step count for a specific date.
 */
async function getDailyStepsForDate(userId, date) {
  const dateStr = formatDateStr(date);

  const [rows] = await pool.query(
    'SELECT id, step_count, recorded_date, updated_at FROM daily_steps WHERE user_id = ? AND recorded_date = ?',
    [userId, dateStr]
  );

  const stepCount = rows.length > 0 ? rows[0].step_count : 0;

  return {
    date: dateStr,
    step_count: stepCount,
    source: rows.length > 0 ? 'manual_entry' : 'no_entry',
    id: rows.length > 0 ? rows[0].id : null,
  };
}

/**
 * Get steps history over a date range.
 */
async function getStepsHistory(userId, startDate, endDate) {
  const start = formatDateStr(startDate);
  const end = formatDateStr(endDate);

  const [rows] = await pool.query(
    'SELECT id, step_count, recorded_date FROM daily_steps WHERE user_id = ? AND recorded_date BETWEEN ? AND ? ORDER BY recorded_date ASC',
    [userId, start, end]
  );

  return rows;
}

// ─────────────────────────────────────────────────────────────
// Module E: Weight Tracking
// ─────────────────────────────────────────────────────────────

/**
 * Record a new weight entry.
 */
async function recordWeight(userId, data) {
  const { weight, recorded_date, notes = null } = data;
  const weightNum = parseFloat(weight);

  if (isNaN(weightNum) || weightNum <= 10 || weightNum > 500) {
    throw Object.assign(new Error('Weight must be a realistic number between 10 kg and 500 kg'), { statusCode: 400 });
  }

  const dateStr = formatDateStr(recorded_date);

  const [result] = await pool.query(
    'INSERT INTO weight_history (user_id, weight, recorded_date, notes) VALUES (?, ?, ?, ?)',
    [userId, weightNum, dateStr, notes]
  );

  return {
    id: result.insertId,
    user_id: userId,
    weight: weightNum,
    recorded_date: dateStr,
    notes,
  };
}

/**
 * Get full weight history with differences compared to previous records.
 */
async function getWeightHistory(userId) {
  const [rows] = await pool.query(
    'SELECT id, weight, recorded_date, notes, created_at FROM weight_history WHERE user_id = ? ORDER BY recorded_date ASC, id ASC',
    [userId]
  );

  // If no history exists, check if user profile has an initial weight
  if (rows.length === 0) {
    const [profile] = await pool.query('SELECT current_weight_kg, updated_at FROM user_profiles WHERE user_id = ?', [userId]);
    if (profile.length > 0 && profile[0].current_weight_kg) {
      const initialWeight = parseFloat(profile[0].current_weight_kg);
      return [
        {
          id: 0,
          weight: initialWeight,
          recorded_date: formatDateStr(profile[0].updated_at || new Date()),
          notes: 'Profile Reference Weight',
          change_from_previous: 0,
          is_profile_reference: true,
        },
      ];
    }
    return [];
  }

  // Calculate changes compared to previous record
  const historyWithDelta = rows.map((entry, index) => {
    const currentWeight = parseFloat(entry.weight);
    let delta = 0;
    if (index > 0) {
      const prevWeight = parseFloat(rows[index - 1].weight);
      delta = parseFloat((currentWeight - prevWeight).toFixed(2));
    }
    return {
      id: entry.id,
      weight: currentWeight,
      recorded_date: formatDateStr(entry.recorded_date),
      notes: entry.notes,
      change_from_previous: delta,
      created_at: entry.created_at,
    };
  });

  return historyWithDelta;
}

/**
 * Update an existing weight record.
 */
async function updateWeight(userId, id, data) {
  const { weight, recorded_date, notes } = data;
  const weightNum = parseFloat(weight);

  if (isNaN(weightNum) || weightNum <= 10 || weightNum > 500) {
    throw Object.assign(new Error('Weight must be between 10 kg and 500 kg'), { statusCode: 400 });
  }

  const [existing] = await pool.query('SELECT recorded_date, notes FROM weight_history WHERE id = ? AND user_id = ?', [id, userId]);
  if (existing.length === 0) {
    throw Object.assign(new Error('Weight record not found or access denied'), { statusCode: 404 });
  }

  const dateStr = recorded_date ? formatDateStr(recorded_date) : formatDateStr(existing[0].recorded_date);
  const updatedNotes = notes !== undefined ? notes : existing[0].notes;

  await pool.query(
    'UPDATE weight_history SET weight = ?, recorded_date = ?, notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
    [weightNum, dateStr, updatedNotes, id, userId]
  );

  return { id: Number(id), weight: weightNum, recorded_date: dateStr, notes: updatedNotes };
}

/**
 * Delete a weight record.
 */
async function deleteWeight(userId, id) {
  const [result] = await pool.query('DELETE FROM weight_history WHERE id = ? AND user_id = ?', [id, userId]);

  if (result.affectedRows === 0) {
    throw Object.assign(new Error('Weight record not found or access denied'), { statusCode: 404 });
  }

  return { success: true, deleted_id: Number(id) };
}

// ─────────────────────────────────────────────────────────────
// Module G & H: Daily & Weekly Reports & Chart Data
// ─────────────────────────────────────────────────────────────

/**
 * Build consolidated daily report for a specific date.
 */
async function getDailyReport(userId, date) {
  const dateStr = formatDateStr(date);

  const [targets, nutritionData, waterData, stepsData, weightHistory] = await Promise.all([
    calculateEstimatedTargets(userId),
    getMealConsumptionForDate(userId, dateStr),
    getWaterIntakeForDate(userId, dateStr),
    getDailyStepsForDate(userId, dateStr),
    getWeightHistory(userId),
  ]);

  // Current recorded weight (latest record on or before this date)
  let currentWeight = null;
  const relevantWeights = weightHistory.filter(w => w.recorded_date <= dateStr);
  if (relevantWeights.length > 0) {
    currentWeight = relevantWeights[relevantWeights.length - 1].weight;
  } else if (weightHistory.length > 0) {
    currentWeight = weightHistory[0].weight;
  }

  // Calculate percentages
  const caloriePct = Math.min(200, Math.round((nutritionData.consumed_totals.calories / targets.target_calories) * 100));
  const proteinPct = Math.min(200, Math.round((nutritionData.consumed_totals.protein / targets.target_protein) * 100));
  const waterPct = Math.min(200, Math.round((waterData.total_water_ml / targets.water_goal_ml) * 100));
  const stepPct = Math.min(200, Math.round((stepsData.step_count / targets.step_goal) * 100));

  return {
    date: dateStr,
    targets,
    consumed: {
      calories: nutritionData.consumed_totals.calories,
      protein: nutritionData.consumed_totals.protein,
      carbohydrates: nutritionData.consumed_totals.carbohydrates,
      fiber: nutritionData.consumed_totals.fiber,
      fat: nutritionData.consumed_totals.fat,
      water_ml: waterData.total_water_ml,
      steps: stepsData.step_count,
      current_weight_kg: currentWeight,
      meals_consumed_count: nutritionData.meals_consumed_count,
      meals_skipped_count: nutritionData.meals_skipped_count,
    },
    percentages: {
      calories: caloriePct,
      protein: proteinPct,
      water: waterPct,
      steps: stepPct,
    },
    meals: nutritionData.meals,
    water_entries: waterData.entries,
  };
}

/**
 * Build weekly health report across a 7-day period ending on endDate.
 */
async function getWeeklyReport(userId, endDate = new Date()) {
  const endObj = new Date(endDate);
  const days = [];

  // Generate array of 7 consecutive dates ending with endDate
  for (let i = 6; i >= 0; i--) {
    const d = new Date(endObj);
    d.setDate(d.getDate() - i);
    days.push(formatDateStr(d));
  }

  const startDate = days[0];
  const finalDate = days[6];

  // Fetch data in parallel for the 7 days
  const dailyReports = await Promise.all(
    days.map(d => getDailyReport(userId, d))
  );

  const targets = dailyReports[0]?.targets || await calculateEstimatedTargets(userId);

  // Calculate weekly averages and totals
  let totalCalories = 0;
  let totalProtein = 0;
  let totalCarbs = 0;
  let totalFat = 0;
  let totalFiber = 0;
  let totalWater = 0;
  let totalSteps = 0;
  let totalMealsConsumed = 0;

  dailyReports.forEach(r => {
    totalCalories += r.consumed.calories;
    totalProtein += r.consumed.protein;
    totalCarbs += r.consumed.carbohydrates;
    totalFat += r.consumed.fat;
    totalFiber += r.consumed.fiber;
    totalWater += r.consumed.water_ml;
    totalSteps += r.consumed.steps;
    totalMealsConsumed += r.consumed.meals_consumed_count;
  });

  const avgCalories = Math.round(totalCalories / 7);
  const avgProtein = parseFloat((totalProtein / 7).toFixed(1));
  const avgSteps = Math.round(totalSteps / 7);
  const avgWater = Math.round(totalWater / 7);

  // Weight trend across week
  const weightHistory = await getWeightHistory(userId);
  const weeklyWeights = weightHistory.filter(w => w.recorded_date >= startDate && w.recorded_date <= finalDate);

  let startWeight = null;
  let endWeight = null;
  let weightChange = 0;

  if (weeklyWeights.length >= 2) {
    startWeight = weeklyWeights[0].weight;
    endWeight = weeklyWeights[weeklyWeights.length - 1].weight;
    weightChange = parseFloat((endWeight - startWeight).toFixed(2));
  } else if (weeklyWeights.length === 1) {
    startWeight = weeklyWeights[0].weight;
    endWeight = weeklyWeights[0].weight;
  }

  // Format daily breakdown for charts
  const chartData = dailyReports.map(r => ({
    date: r.date,
    day_name: new Date(r.date).toLocaleDateString('en-US', { weekday: 'short' }),
    calories: r.consumed.calories,
    target_calories: targets.target_calories,
    protein: r.consumed.protein,
    carbohydrates: r.consumed.carbohydrates,
    fat: r.consumed.fat,
    fiber: r.consumed.fiber,
    water_ml: r.consumed.water_ml,
    water_goal_ml: targets.water_goal_ml,
    steps: r.consumed.steps,
    step_goal: targets.step_goal,
    weight: r.consumed.current_weight_kg,
  }));

  return {
    start_date: startDate,
    end_date: finalDate,
    targets,
    weekly_totals: {
      total_calories: totalCalories,
      total_water_ml: totalWater,
      total_steps: totalSteps,
      total_meals_consumed: totalMealsConsumed,
    },
    weekly_averages: {
      avg_daily_calories: avgCalories,
      avg_daily_protein: avgProtein,
      avg_daily_water_ml: avgWater,
      avg_daily_steps: avgSteps,
    },
    weight_trend: {
      start_weight: startWeight,
      end_weight: endWeight,
      weight_change: weightChange,
      recorded_entries: weeklyWeights.length,
    },
    daily_breakdown: chartData,
  };
}

// ─────────────────────────────────────────────────────────────
// Module I: Personalized Health Insights Engine
// ─────────────────────────────────────────────────────────────

/**
 * Generate sensible, observational non-medical insights from user data.
 */
function generateHealthInsights(dailyReport, weeklyReport) {
  const insights = [];
  const { consumed, targets } = dailyReport;
  const { weekly_averages } = weeklyReport || {};

  // 1. Protein Intake Insight
  if (consumed.protein > 0) {
    if (consumed.protein >= targets.target_protein) {
      insights.push({
        type: 'success',
        category: 'Protein',
        icon: '💪',
        title: 'Protein Goal Reached',
        message: `Great job! You have reached your estimated protein target of ${targets.target_protein}g (consumed ${consumed.protein}g).`,
      });
    } else {
      const diff = targets.target_protein - consumed.protein;
      insights.push({
        type: 'info',
        category: 'Protein',
        icon: '🥩',
        title: 'Protein Target Notice',
        message: `You are ${diff.toFixed(1)}g away from your estimated daily protein target (${targets.target_protein}g). Consider nutrient-dense legumes, paneer, or nuts.`,
      });
    }
  }

  // 2. Calorie Intake Insight
  if (consumed.calories > 0) {
    const calDiff = Math.abs(consumed.calories - targets.target_calories);
    if (consumed.calories > targets.target_calories * 1.15) {
      insights.push({
        type: 'warning',
        category: 'Calories',
        icon: '🔥',
        title: 'Above Estimated Target',
        message: `Your consumed calories (${consumed.calories} kcal) are slightly above your estimated target (${targets.target_calories} kcal).`,
      });
    } else if (consumed.calories >= targets.target_calories * 0.85) {
      insights.push({
        type: 'success',
        category: 'Calories',
        icon: '🥗',
        title: 'Calorie Intake On Track',
        message: `Your energy intake is well-balanced within your estimated daily target zone (${targets.target_calories} kcal).`,
      });
    }
  } else {
    insights.push({
      type: 'neutral',
      category: 'Meals',
      icon: '🍽️',
      title: 'No Meals Logged Today',
      message: 'You have not marked any planned meals as eaten today. Check off your meals to see accurate nutritional progress.',
    });
  }

  // 3. Water Intake Insight
  if (consumed.water_ml >= targets.water_goal_ml) {
    insights.push({
      type: 'success',
      category: 'Hydration',
      icon: '💧',
      title: 'Hydration Goal Achieved',
      message: `Excellent! You met your configurable daily hydration goal of ${targets.water_goal_ml} ml with ${consumed.water_ml} ml consumed.`,
    });
  } else if (consumed.water_ml > 0) {
    const remainingWater = targets.water_goal_ml - consumed.water_ml;
    insights.push({
      type: 'info',
      category: 'Hydration',
      icon: '🚰',
      title: 'Hydration Progress',
      message: `You have logged ${consumed.water_ml} ml of water. Just ${remainingWater} ml left to reach your ${targets.water_goal_ml} ml goal.`,
    });
  }

  // 4. Step Count Insight
  if (consumed.steps >= targets.step_goal) {
    insights.push({
      type: 'success',
      category: 'Activity',
      icon: '👟',
      title: 'Step Goal Completed',
      message: `Outstanding! You achieved ${consumed.steps.toLocaleString()} steps today, surpassing your daily goal of ${targets.step_goal.toLocaleString()}.`,
    });
  } else if (consumed.steps > 0) {
    const pct = Math.round((consumed.steps / targets.step_goal) * 100);
    insights.push({
      type: 'info',
      category: 'Activity',
      icon: '🚶',
      title: 'Daily Steps Progress',
      message: `You have completed ${pct}% of your step goal (${consumed.steps.toLocaleString()} / ${targets.step_goal.toLocaleString()} steps).`,
    });
  }

  // 5. Weekly Comparison Trend Insight
  if (weekly_averages && weekly_averages.avg_daily_steps > 0 && consumed.steps > weekly_averages.avg_daily_steps) {
    insights.push({
      type: 'success',
      category: 'Weekly Trend',
      icon: '📈',
      title: 'Above Weekly Average Steps',
      message: `Today's step count (${consumed.steps.toLocaleString()}) is higher than your 7-day average of ${weekly_averages.avg_daily_steps.toLocaleString()} steps.`,
    });
  }

  return insights;
}

/**
 * Master Overview for the Health Dashboard.
 */
async function getHealthDashboardOverview(userId, date = new Date()) {
  const dateStr = formatDateStr(date);
  const [dailyReport, weeklyReport] = await Promise.all([
    getDailyReport(userId, dateStr),
    getWeeklyReport(userId, dateStr),
  ]);

  const insights = generateHealthInsights(dailyReport, weeklyReport);

  return {
    date: dateStr,
    daily: dailyReport,
    weekly: weeklyReport,
    insights,
  };
}

module.exports = {
  getHealthGoals,
  updateHealthGoals,
  calculateEstimatedTargets,
  recordMealConsumption,
  updateMealConsumptionStatus,
  getMealConsumptionForDate,
  addWaterIntake,
  getWaterIntakeForDate,
  updateWaterIntake,
  deleteWaterIntake,
  recordDailySteps,
  getDailyStepsForDate,
  getStepsHistory,
  recordWeight,
  getWeightHistory,
  updateWeight,
  deleteWeight,
  getDailyReport,
  getWeeklyReport,
  getHealthDashboardOverview,
};
