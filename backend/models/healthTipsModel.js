/**
 * MealMate – Day 11: Personalized Health Tips & Smart Recommendations Model
 * Core rule-based intelligence engine integrating Profiles, Nutrition, Hydration,
 * Physical Activity, Meal Planning, and Saved Tips with User Feedback.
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
// Module 1: Personalized Health Tips Engine
// ─────────────────────────────────────────────────────────────

/**
 * Generate real-time personalized health tips based on actual user tracking data.
 */
async function getPersonalizedHealthTips(userId, date = new Date()) {
  const dateStr = formatDateStr(date);

  // 1. Fetch user profile
  const [profileRows] = await pool.query(
    `SELECT age, gender, height_cm, current_weight_kg, fitness_goal, health_goal,
            activity_level, dietary_preference, food_allergies, food_restrictions
     FROM user_profiles WHERE user_id = ?`,
    [userId]
  );
  const profile = profileRows[0] || {};
  const goal = (profile.health_goal || profile.fitness_goal || 'Balanced Nutrition').toLowerCase();
  const dietPref = profile.dietary_preference || null;

  // 2. Fetch goals
  const [goalRows] = await pool.query(
    'SELECT water_goal_ml, step_goal, custom_calorie_target FROM health_goals WHERE user_id = ?',
    [userId]
  );
  const userGoals = goalRows[0] || { water_goal_ml: 2500, step_goal: 8000, custom_calorie_target: null };

  // 3. Fetch today's consumed nutrition
  const [nutritionRows] = await pool.query(
    `SELECT mc.servings, r.calories, r.protein, r.carbohydrates, r.fiber, r.fat, r.sodium, r.sugar
     FROM meal_consumption mc
     JOIN recipes r ON r.id = mc.recipe_id
     WHERE mc.user_id = ? AND mc.consumed_date = ? AND mc.consumption_status = 'consumed'`,
    [userId, dateStr]
  );

  let totalCalories = 0;
  let totalProtein = 0;
  let totalFiber = 0;
  let totalSodium = 0;
  let totalSugar = 0;

  for (const row of nutritionRows) {
    const s = parseFloat(row.servings) || 1.0;
    totalCalories += (row.calories || 0) * s;
    totalProtein += (row.protein || 0) * s;
    totalFiber += (row.fiber || 0) * s;
    totalSodium += (row.sodium || 0) * s;
    totalSugar += (row.sugar || 0) * s;
  }

  // 4. Fetch today's water
  const [waterRows] = await pool.query(
    'SELECT SUM(quantity_ml) as total_water FROM water_intake WHERE user_id = ? AND recorded_date = ?',
    [userId, dateStr]
  );
  const totalWater = Number(waterRows[0]?.total_water) || 0;

  // 5. Fetch today's steps
  const [stepRows] = await pool.query(
    'SELECT step_count FROM daily_steps WHERE user_id = ? AND recorded_date = ?',
    [userId, dateStr]
  );
  const totalSteps = Number(stepRows[0]?.step_count) || 0;

  // 6. Fetch master tips with user's saved status and feedback
  const [masterTips] = await pool.query(
    `SELECT ht.id, ht.tip_key, ht.title, ht.description, ht.category, ht.recommendation_type, ht.action_link,
            IF(usht.id IS NOT NULL, TRUE, FALSE) AS is_saved,
            htf.is_helpful AS user_feedback
     FROM health_tips ht
     LEFT JOIN user_saved_health_tips usht ON usht.health_tip_id = ht.id AND usht.user_id = ?
     LEFT JOIN health_tip_feedback htf ON htf.health_tip_id = ht.id AND htf.user_id = ?
     ORDER BY ht.id ASC`,
    [userId, userId]
  );

  const tipsMap = {};
  masterTips.forEach(t => { tipsMap[t.tip_key] = t; });

  const personalizedList = [];
  const triggeredKeys = new Set();

  const addTip = (tipKey, customContext = null) => {
    if (tipsMap[tipKey] && !triggeredKeys.has(tipKey)) {
      triggeredKeys.add(tipKey);
      const tipObj = { ...tipsMap[tipKey] };
      if (customContext) {
        tipObj.custom_context = customContext;
      }
      personalizedList.push(tipObj);
    }
  };

  const hasLoggedToday = nutritionRows.length > 0 || totalWater > 0 || totalSteps > 0;

  // ── Rule-Based Personalization Triggers ──

  // Trigger A: Protein Intake
  if (hasLoggedToday && totalProtein < 50) {
    addTip('nut_protein_distribution', `You have logged ${Math.round(totalProtein)}g of protein today. Including pulses, lentils, paneer, or eggs will help reach your target.`);
  }

  // Trigger B: Fiber Intake
  if (hasLoggedToday && totalFiber < 20) {
    addTip('nut_fiber_variety', `Current logged fiber is ${Math.round(totalFiber)}g. Boosting fiber with oats, green vegetables, or sprouts supports digestion.`);
  }

  // Trigger C: Hydration
  const waterGoal = userGoals.water_goal_ml || 2500;
  if (totalWater < waterGoal * 0.75) {
    const remaining = Math.max(0, waterGoal - totalWater);
    addTip('hyd_listen_to_thirst', `Logged hydration is ${totalWater} ml. You are ${remaining} ml away from your daily goal of ${waterGoal} ml.`);
  } else {
    addTip('hyd_morning_glass', 'Keep up your consistent hydration habit throughout the day!');
  }

  // Trigger D: Steps & Activity
  const stepGoal = userGoals.step_goal || 8000;
  if (totalSteps < stepGoal * 0.75) {
    const remSteps = Math.max(0, stepGoal - totalSteps);
    addTip('act_post_meal_stroll', `You have logged ${totalSteps.toLocaleString()} steps today (${remSteps.toLocaleString()} steps to your goal). A brief 10-minute walk can bridge the gap.`);
  } else {
    addTip('act_consistent_pace', `Great job! You achieved ${totalSteps.toLocaleString()} steps today.`);
  }

  // Trigger E: Health Goal Specifics
  if (goal.includes('lose') || goal.includes('loss') || goal.includes('weight management')) {
    addTip('cook_oil_measurement', 'Measuring cooking oils with a spoon is a simple, effective technique for weight management.');
    addTip('plan_balanced_ratio', 'Half your plate filled with fiber-rich vegetables keeps you full longer with steady energy.');
  } else if (goal.includes('muscle') || goal.includes('gain') || goal.includes('build')) {
    addTip('nut_protein_distribution', 'Timing your protein intake across each meal optimizes muscle protein synthesis.');
    addTip('well_sleep_nutrition', 'Deep sleep is critical for muscle repair and metabolic recovery.');
  } else {
    addTip('nut_color_plate', 'Eating a rainbow of vegetable colors supplies diverse phytonutrients and minerals.');
    addTip('plan_smart_prep', 'Preparing your weekly meal plan in advance ensures balanced nutrition without daily stress.');
  }

  // Ensure at least 4-5 tips are displayed
  for (const t of masterTips) {
    if (personalizedList.length >= 6) break;
    addTip(t.tip_key);
  }

  return {
    date: dateStr,
    is_personalized: hasLoggedToday,
    data_context: {
      meals_logged_count: nutritionRows.length,
      calories_logged: Math.round(totalCalories),
      protein_logged: Math.round(totalProtein),
      fiber_logged: Math.round(totalFiber),
      water_logged_ml: totalWater,
      steps_logged: totalSteps,
      water_goal_ml: userGoals.water_goal_ml,
      step_goal: userGoals.step_goal,
      health_goal: profile.health_goal || 'Balanced Nutrition',
      dietary_preference: dietPref,
    },
    tips: personalizedList,
  };
}

/**
 * Retrieve tips filtered by category.
 */
async function getTipsByCategory(userId, category) {
  const [rows] = await pool.query(
    `SELECT ht.id, ht.tip_key, ht.title, ht.description, ht.category, ht.recommendation_type, ht.action_link,
            IF(usht.id IS NOT NULL, TRUE, FALSE) AS is_saved,
            htf.is_helpful AS user_feedback
     FROM health_tips ht
     LEFT JOIN user_saved_health_tips usht ON usht.health_tip_id = ht.id AND usht.user_id = ?
     LEFT JOIN health_tip_feedback htf ON htf.health_tip_id = ht.id AND htf.user_id = ?
     WHERE ht.category = ?
     ORDER BY ht.id ASC`,
    [userId, userId, category]
  );
  return rows;
}

// ─────────────────────────────────────────────────────────────
// Module 2: Goal-Based Recommendations
// ─────────────────────────────────────────────────────────────

/**
 * Generate actionable, non-medical recommendations tailored to user's health goal.
 */
async function getGoalBasedRecommendations(userId) {
  const [profileRows] = await pool.query(
    'SELECT health_goal, fitness_goal, dietary_preference, activity_level FROM user_profiles WHERE user_id = ?',
    [userId]
  );
  const profile = profileRows[0] || {};
  const goal = (profile.health_goal || profile.fitness_goal || 'Balanced Nutrition').trim();
  const goalLower = goal.toLowerCase();

  let recommendationSet = {
    user_goal: goal,
    userGoal: goal,
    dietary_preference: profile.dietary_preference || 'Vegetarian',
    activity_level: profile.activity_level || 'Moderately Active',
    disclaimer: 'All recommendations are non-medical lifestyle and nutritional guidelines.',
    strategies: [],
    recommendations: [],
  };

  if (goalLower.includes('lose') || goalLower.includes('loss') || goalLower.includes('weight management')) {
    recommendationSet.strategies = [
      {
        icon: '🥗',
        title: 'Prioritize Volume & Satiety',
        description: 'Fill half your lunch and dinner plates with lightly steamed or sautéed vegetables and salads. This delivers high fiber and volume with moderate calorie density.',
      },
      {
        icon: '🥄',
        title: 'Mindful Oil Pouring',
        description: 'Measure cooking oil with a teaspoon rather than free-pouring. A single extra tablespoon of oil adds 120 calories without enhancing fullness.',
      },
      {
        icon: '📝',
        title: 'Consistent Meal Logging',
        description: 'Tracking meals consistently brings conscious awareness to portion sizes and eliminates unplanned snacking.',
      },
      {
        icon: '🚶',
        title: 'Daily Movement Routine',
        description: 'Aim for a steady daily step routine of 8,000–10,000 steps. Regular non-exercise activity thermogenesis (NEAT) is the most sustainable energy burner.',
      },
    ];
  } else if (goalLower.includes('muscle') || goalLower.includes('gain') || goalLower.includes('build')) {
    recommendationSet.strategies = [
      {
        icon: '💪',
        title: 'Even Protein Distribution',
        description: 'Target 20–30g of protein in each main meal (Breakfast, Lunch, Dinner). Spreading protein evenly stimulates muscle repair throughout the day.',
      },
      {
        icon: '🌾',
        title: 'Adequate Complex Carbs',
        description: 'Do not fear complex carbohydrates like oats, brown rice, and chapatis. They provide the glycogen needed to fuel workouts and preserve lean tissue.',
      },
      {
        icon: '🥑',
        title: 'Nutrient-Dense Healthy Fats',
        description: 'Incorporate nuts, seeds, and moderate dairy/paneer to meet higher energy needs easily without feeling uncomfortably full.',
      },
      {
        icon: '😴',
        title: 'Prioritize Recovery Sleep',
        description: 'Muscle rebuilding occurs during deep sleep. Ensure 7 to 8 hours of uninterrupted rest for optimal recovery.',
      },
    ];
  } else if (goalLower.includes('maintain') || goalLower.includes('maintenance')) {
    recommendationSet.strategies = [
      {
        icon: '⚖️',
        title: 'Balanced Energy Equilibrium',
        description: 'Focus on eating within your estimated daily calorie maintenance zone with a balanced 50% carbs, 22% protein, and 28% fat distribution.',
      },
      {
        icon: '🥦',
        title: 'Broad Food Group Diversity',
        description: 'Rotate your weekly meal plan across diverse grains (millets, oats, wheat) and different lentils to ensure complete micronutrient coverage.',
      },
      {
        icon: '👟',
        title: 'Sustained Physical Routine',
        description: 'Keep up your current activity levels. A regular walking routine paired with moderate movement maintains joint health and metabolic balance.',
      },
    ];
  } else {
    // Balanced Nutrition / General Health
    recommendationSet.strategies = [
      {
        icon: '🌈',
        title: 'Eat the Rainbow',
        description: 'Incorporate vegetables of varying colors across the week to take advantage of different antioxidant and flavonoid profiles.',
      },
      {
        icon: '💧',
        title: 'Consistent Daily Hydration',
        description: 'Keep water intake aligned with your configured daily goal. Hydration supports clear cognitive focus, joint lubrication, and healthy digestion.',
      },
      {
        icon: '⏱️',
        title: 'Regular Meal Timings',
        description: 'Eating meals at consistent times helps train your circadian rhythms and improves natural digestive efficiency.',
      },
    ];
  }

  recommendationSet.recommendations = recommendationSet.strategies;
  return recommendationSet;
}

// ─────────────────────────────────────────────────────────────
// Module 3: Personalized Recipe Recommendations
// ─────────────────────────────────────────────────────────────

/**
 * Recommends real MySQL recipes matching user diet, excluding allergens,
 * and addressing any current nutritional deficits (protein, fiber, light options).
 */
async function getPersonalizedRecipes(userId, options = {}) {
  const { category = null, limit = 6 } = options;

  // 1. Fetch user profile
  const [profileRows] = await pool.query(
    'SELECT dietary_preference, food_allergies, food_restrictions, health_goal FROM user_profiles WHERE user_id = ?',
    [userId]
  );
  const profile = profileRows[0] || {};
  const dietPref = profile.dietary_preference || null;
  const allergies = safeJson(profile.food_allergies, []);
  const restrictions = safeJson(profile.food_restrictions, []);

  // 2. Build query for active recipes
  let query = `
    SELECT id, name, category, dietary_type, image_url, preparation_time, cooking_time,
           servings, calories, protein, carbohydrates, fiber, fat, restriction_tags
    FROM recipes
    WHERE is_active = 1
  `;
  const params = [];

  // Dietary type filter
  if (dietPref && dietPref !== 'All') {
    if (dietPref === 'Vegetarian') {
      query += ` AND dietary_type IN ('Vegetarian', 'Vegan')`;
    } else if (dietPref === 'Vegan') {
      query += ` AND dietary_type = 'Vegan'`;
    } else if (dietPref === 'Eggetarian') {
      query += ` AND dietary_type IN ('Vegetarian', 'Vegan', 'Eggetarian')`;
    }
  }

  // Category filter
  if (category && category !== 'All') {
    query += ` AND category = ?`;
    params.push(category);
  }

  query += ` ORDER BY calories ASC LIMIT 50`;

  const [recipes] = await pool.query(query, params);

  // 3. Mandatory Safety Exclusion: Allergen filtering
  const safeRecipes = [];
  const normalizedAllergies = allergies.map(a => a.toLowerCase().trim());
  const normalizedRestrictions = restrictions.map(r => r.toLowerCase().trim());

  for (const r of recipes) {
    const rTags = safeJson(r.restriction_tags, []).map(t => t.toLowerCase());
    const rName = r.name.toLowerCase();

    // Check if recipe tags match any user allergy or restriction
    const hasAllergen = normalizedAllergies.some(a => rTags.includes(a) || rName.includes(a));
    const hasRestriction = normalizedRestrictions.some(res => rTags.includes(res));

    if (!hasAllergen && !hasRestriction) {
      safeRecipes.push({
        id: r.id,
        name: r.name,
        category: r.category,
        dietary_type: r.dietary_type,
        image_url: r.image_url,
        preparation_time: r.preparation_time,
        cooking_time: r.cooking_time,
        servings: r.servings,
        calories: r.calories,
        protein: parseFloat(r.protein),
        carbohydrates: parseFloat(r.carbohydrates),
        fiber: parseFloat(r.fiber),
        fat: parseFloat(r.fat),
      });
    }
  }

  // Return top results up to limit
  return safeRecipes.slice(0, limit);
}

// ─────────────────────────────────────────────────────────────
// Module 4 & 5: Hydration & Physical Activity Recommendations
// ─────────────────────────────────────────────────────────────

/**
 * Hydration progress and gentle guidance.
 */
async function getHydrationRecommendations(userId, date = new Date()) {
  const dateStr = formatDateStr(date);

  // Fetch goal
  const [goalRows] = await pool.query('SELECT water_goal_ml FROM health_goals WHERE user_id = ?', [userId]);
  const waterGoal = Number(goalRows[0]?.water_goal_ml) || 2500;

  // Fetch today's intake
  const [todayRows] = await pool.query(
    'SELECT SUM(quantity_ml) as total_ml FROM water_intake WHERE user_id = ? AND recorded_date = ?',
    [userId, dateStr]
  );
  const consumedMl = Number(todayRows[0]?.total_ml) || 0;
  const remainingMl = Math.max(0, waterGoal - consumedMl);
  const percentage = Math.min(100, Math.round((consumedMl / waterGoal) * 100));

  // Fetch 7-day water history
  const [historyRows] = await pool.query(
    `SELECT recorded_date, SUM(quantity_ml) as total_ml
     FROM water_intake
     WHERE user_id = ? AND recorded_date >= DATE_SUB(?, INTERVAL 6 DAY) AND recorded_date <= ?
     GROUP BY recorded_date
     ORDER BY recorded_date ASC`,
    [userId, dateStr, dateStr]
  );

  let reminderMessage = 'Remember to hydrate throughout the day.';
  if (percentage >= 100) {
    reminderMessage = '🎉 Fantastic job! You have achieved your daily hydration goal.';
  } else if (percentage >= 70) {
    reminderMessage = `You are on the home stretch! Just ${remainingMl} ml left to reach your goal.`;
  } else if (percentage >= 30) {
    reminderMessage = `You have consumed ${consumedMl} ml so far. Keep a water bottle handy for steady sips.`;
  } else {
    reminderMessage = `You have logged ${consumedMl} ml today. Consider starting with a glass of water now.`;
  }

  return {
    date: dateStr,
    water_goal_ml: waterGoal,
    targetMl: waterGoal,
    consumed_ml: consumedMl,
    consumedMl: consumedMl,
    remaining_ml: remainingMl,
    remainingMl: remainingMl,
    percentage,
    reminder_message: reminderMessage,
    tips: [reminderMessage],
    weekly_history: historyRows.map(r => ({
      date: formatDateStr(r.recorded_date),
      total_ml: Number(r.total_ml),
    })),
  };
}

/**
 * Physical Activity progress and suggestions.
 */
async function getActivityRecommendations(userId, date = new Date()) {
  const dateStr = formatDateStr(date);

  // Fetch goal
  const [goalRows] = await pool.query('SELECT step_goal FROM health_goals WHERE user_id = ?', [userId]);
  const stepGoal = Number(goalRows[0]?.step_goal) || 8000;

  // Fetch today's steps
  const [stepRows] = await pool.query(
    'SELECT step_count FROM daily_steps WHERE user_id = ? AND recorded_date = ?',
    [userId, dateStr]
  );
  const completedSteps = Number(stepRows[0]?.step_count) || 0;
  const remainingSteps = Math.max(0, stepGoal - completedSteps);
  const percentage = Math.min(100, Math.round((completedSteps / stepGoal) * 100));

  // Fetch 7-day steps history
  const [historyRows] = await pool.query(
    `SELECT recorded_date, step_count
     FROM daily_steps
     WHERE user_id = ? AND recorded_date >= DATE_SUB(?, INTERVAL 6 DAY) AND recorded_date <= ?
     ORDER BY recorded_date ASC`,
    [userId, dateStr, dateStr]
  );

  let suggestion = 'Aim for regular movement breaks today.';
  if (percentage >= 100) {
    suggestion = '🏆 Outstanding! You achieved your daily step goal today.';
  } else if (percentage >= 70) {
    suggestion = `Almost there! A brief 10–15 minute evening stroll will easily complete the remaining ${remainingSteps.toLocaleString()} steps.`;
  } else if (percentage >= 35) {
    suggestion = `You have logged ${completedSteps.toLocaleString()} steps. Try walking during phone calls or taking the stairs.`;
  } else {
    suggestion = `Only ${completedSteps.toLocaleString()} steps recorded so far today. Consider standing up and taking a short walking break.`;
  }

  return {
    date: dateStr,
    step_goal: stepGoal,
    stepGoal: stepGoal,
    completed_steps: completedSteps,
    currentSteps: completedSteps,
    remaining_steps: remainingSteps,
    percentage,
    suggestion,
    recommendations: [suggestion],
    weekly_history: historyRows.map(r => ({
      date: formatDateStr(r.recorded_date),
      steps: Number(r.step_count),
    })),
  };
}

// ─────────────────────────────────────────────────────────────
// Module 6 & 7: Daily & Weekly Health Insights
// ─────────────────────────────────────────────────────────────

/**
 * Daily health insights derived strictly from actual available records.
 */
async function getDailyHealthInsights(userId, date = new Date()) {
  const dateStr = formatDateStr(date);

  const [nutrition, water, activity] = await Promise.all([
    pool.query(
      `SELECT mc.servings, r.calories, r.protein, r.carbohydrates, r.fiber, r.fat
       FROM meal_consumption mc
       JOIN recipes r ON r.id = mc.recipe_id
       WHERE mc.user_id = ? AND mc.consumed_date = ? AND mc.consumption_status = 'consumed'`,
      [userId, dateStr]
    ),
    getHydrationRecommendations(userId, dateStr),
    getActivityRecommendations(userId, dateStr),
  ]);

  const meals = nutrition[0] || [];
  const insights = [];

  // Meals insight
  if (meals.length === 0) {
    insights.push({
      category: 'Meals',
      type: 'neutral',
      icon: '🍽️',
      title: 'No Meals Logged Today',
      description: 'You have not marked any meals as eaten today. Visit your Meal Planner or Nutrition Dashboard to track your meals.',
    });
  } else {
    let cal = 0, prot = 0, fib = 0;
    meals.forEach(m => {
      const s = parseFloat(m.servings) || 1.0;
      cal += (m.calories || 0) * s;
      prot += (m.protein || 0) * s;
      fib += (m.fiber || 0) * s;
    });

    insights.push({
      category: 'Nutrition',
      type: 'info',
      icon: '🥗',
      title: `${meals.length} Meal${meals.length > 1 ? 's' : ''} Logged`,
      description: `Today's logged meals total ${Math.round(cal)} kcal, ${Math.round(prot)}g protein, and ${Math.round(fib)}g dietary fiber.`,
    });

    if (prot >= 65) {
      insights.push({
        category: 'Protein',
        type: 'success',
        icon: '💪',
        title: 'High Protein Day',
        description: `Great job! You logged ${Math.round(prot)}g of protein today, effectively supporting muscle maintenance.`,
      });
    }
  }

  // Hydration insight
  insights.push({
    category: 'Hydration',
    type: water.percentage >= 100 ? 'success' : 'info',
    icon: '💧',
    title: `Hydration: ${water.percentage}% Goal Reached`,
    description: water.reminder_message,
  });

  // Steps insight
  insights.push({
    category: 'Activity',
    type: activity.percentage >= 100 ? 'success' : 'info',
    icon: '👟',
    title: `Activity: ${activity.percentage}% Step Goal`,
    description: activity.suggestion,
  });

  return {
    date: dateStr,
    total_insights: insights.length,
    insights,
  };
}

/**
 * Weekly health insights across 7 consecutive days.
 */
async function getWeeklyHealthInsights(userId, endDate = new Date()) {
  const endStr = formatDateStr(endDate);

  // Fetch 7 days of consumption
  const [weeklyMeals] = await pool.query(
    `SELECT mc.consumed_date, COUNT(*) as meals_count,
            SUM(r.calories * mc.servings) as day_calories,
            SUM(r.protein * mc.servings) as day_protein,
            SUM(r.fiber * mc.servings) as day_fiber
     FROM meal_consumption mc
     JOIN recipes r ON r.id = mc.recipe_id
     WHERE mc.user_id = ? AND mc.consumed_date >= DATE_SUB(?, INTERVAL 6 DAY) AND mc.consumed_date <= ?
       AND mc.consumption_status = 'consumed'
     GROUP BY mc.consumed_date`,
    [userId, endStr, endStr]
  );

  // Fetch 7 days of water
  const [weeklyWater] = await pool.query(
    `SELECT recorded_date, SUM(quantity_ml) as total_ml
     FROM water_intake
     WHERE user_id = ? AND recorded_date >= DATE_SUB(?, INTERVAL 6 DAY) AND recorded_date <= ?
     GROUP BY recorded_date`,
    [userId, endStr, endStr]
  );

  // Fetch 7 days of steps
  const [weeklySteps] = await pool.query(
    `SELECT recorded_date, step_count
     FROM daily_steps
     WHERE user_id = ? AND recorded_date >= DATE_SUB(?, INTERVAL 6 DAY) AND recorded_date <= ?`,
    [userId, endStr, endStr]
  );

  // Averages
  const trackedDays = weeklyMeals.length;
  let totalCalories = 0, totalProtein = 0, totalFiber = 0;
  weeklyMeals.forEach(m => {
    totalCalories += Number(m.day_calories) || 0;
    totalProtein += Number(m.day_protein) || 0;
    totalFiber += Number(m.day_fiber) || 0;
  });

  let totalWaterMl = 0;
  weeklyWater.forEach(w => { totalWaterMl += Number(w.total_ml) || 0; });

  let totalSteps = 0;
  weeklySteps.forEach(s => { totalSteps += Number(s.step_count) || 0; });

  const divisor = trackedDays > 0 ? trackedDays : 7;
  const avgCalories = Math.round(totalCalories / divisor);
  const avgProtein = parseFloat((totalProtein / divisor).toFixed(1));
  const avgFiber = parseFloat((totalFiber / divisor).toFixed(1));
  const avgSteps = Math.round(totalSteps / 7);

  const observations = [];

  if (trackedDays >= 4) {
    observations.push(`Consistent tracking: you logged meals on ${trackedDays} out of the last 7 days.`);
  } else {
    observations.push(`You tracked meals on ${trackedDays} days this week. Logging consistently improves personalized recommendation accuracy.`);
  }

  if (avgProtein >= 60) {
    observations.push(`Your weekly average protein intake was ${avgProtein}g per day, maintaining balanced macronutrient support.`);
  }

  if (weeklyWater.length >= 5) {
    observations.push(`Strong hydration habit: recorded water on ${weeklyWater.length} of 7 days.`);
  }

  if (avgSteps >= 7000) {
    observations.push(`Active week: you averaged ${avgSteps.toLocaleString()} daily steps.`);
  }

  return {
    end_date: endStr,
    tracked_meal_days: trackedDays,
    weekly_averages: {
      avg_daily_calories: avgCalories,
      avg_daily_protein: avgProtein,
      avg_daily_fiber: avgFiber,
      total_weekly_water_ml: totalWaterMl,
      avg_daily_steps: avgSteps,
    },
    summary: {
      avgDailySteps: avgSteps,
      avgDailyCalories: avgCalories,
      avgDailyProtein: avgProtein,
      avgDailyFiber: avgFiber,
      trackedMealDays: trackedDays,
    },
    observations,
    insights: observations.map((text, i) => ({ id: i + 1, text })),
  };
}

// ─────────────────────────────────────────────────────────────
// Module 8: Save Tips & User Feedback
// ─────────────────────────────────────────────────────────────

/**
 * Save a health tip for the user.
 */
async function saveHealthTip(userId, healthTipId) {
  const tipId = parseInt(healthTipId, 10);
  if (isNaN(tipId)) {
    throw Object.assign(new Error('Invalid health_tip_id'), { statusCode: 400 });
  }

  // Verify tip exists
  const [tipCheck] = await pool.query('SELECT id, title FROM health_tips WHERE id = ?', [tipId]);
  if (tipCheck.length === 0) {
    throw Object.assign(new Error('Health tip not found'), { statusCode: 404 });
  }

  await pool.query(
    `INSERT INTO user_saved_health_tips (user_id, health_tip_id)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE saved_at = CURRENT_TIMESTAMP`,
    [userId, tipId]
  );

  return { success: true, user_id: userId, health_tip_id: tipId, title: tipCheck[0].title };
}

/**
 * Retrieve saved health tips for a user, with optional category filter.
 */
async function getSavedHealthTips(userId, category = null) {
  let query = `
    SELECT usht.id AS saved_id, usht.saved_at,
           ht.id AS health_tip_id, ht.tip_key, ht.title, ht.description, ht.category,
           ht.recommendation_type, ht.action_link,
           htf.is_helpful AS user_feedback
    FROM user_saved_health_tips usht
    JOIN health_tips ht ON ht.id = usht.health_tip_id
    LEFT JOIN health_tip_feedback htf ON htf.health_tip_id = ht.id AND htf.user_id = ?
    WHERE usht.user_id = ?
  `;
  const params = [userId, userId];

  if (category && category !== 'All') {
    query += ' AND ht.category = ?';
    params.push(category);
  }

  query += ' ORDER BY usht.saved_at DESC';

  const [rows] = await pool.query(query, params);
  return rows;
}

/**
 * Remove a saved health tip.
 */
async function removeSavedHealthTip(userId, savedIdOrTipId) {
  const idNum = parseInt(savedIdOrTipId, 10);
  if (isNaN(idNum)) {
    throw Object.assign(new Error('Invalid ID parameter'), { statusCode: 400 });
  }

  // Try deleting by user_saved_health_tips.id OR by health_tip_id
  const [result] = await pool.query(
    'DELETE FROM user_saved_health_tips WHERE (id = ? OR health_tip_id = ?) AND user_id = ?',
    [idNum, idNum, userId]
  );

  if (result.affectedRows === 0) {
    throw Object.assign(new Error('Saved tip record not found or access denied'), { statusCode: 404 });
  }

  return { success: true, deleted_id: idNum };
}

/**
 * Record feedback on a health tip (helpful / not helpful).
 */
async function recordTipFeedback(userId, data) {
  const { health_tip_id, is_helpful = true, feedback_text = null } = data;
  const tipId = parseInt(health_tip_id, 10);

  if (isNaN(tipId)) {
    throw Object.assign(new Error('health_tip_id is required'), { statusCode: 400 });
  }

  const helpfulVal = is_helpful ? 1 : 0;

  await pool.query(
    `INSERT INTO health_tip_feedback (user_id, health_tip_id, is_helpful, feedback_text)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       is_helpful = VALUES(is_helpful),
       feedback_text = VALUES(feedback_text),
       created_at = CURRENT_TIMESTAMP`,
    [userId, tipId, helpfulVal, feedback_text]
  );

  return {
    success: true,
    user_id: userId,
    health_tip_id: tipId,
    is_helpful: Boolean(helpfulVal),
    feedback_text,
  };
}

module.exports = {
  getPersonalizedHealthTips,
  getTipsByCategory,
  getGoalBasedRecommendations,
  getPersonalizedRecipes,
  getHydrationRecommendations,
  getActivityRecommendations,
  getDailyHealthInsights,
  getWeeklyHealthInsights,
  saveHealthTip,
  getSavedHealthTips,
  removeSavedHealthTip,
  recordTipFeedback,
};
