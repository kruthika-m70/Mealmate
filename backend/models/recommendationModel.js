/**
 * MealMate – Day 8: Ingredient-Based Recipe Recommendation Model
 * Pure rule-based engine: MySQL + JavaScript, no external AI.
 */
const { pool } = require('../config/db');

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

/**
 * Map dietary_type to a compatibility score for a given user preference.
 * Higher = more compatible.
 */
function getDietaryScore(recipeType, userPreference) {
  if (!userPreference) return 0.5;
  const pref = userPreference.toLowerCase();
  const type = (recipeType || '').toLowerCase();

  if (pref === 'vegan') {
    if (type === 'vegan') return 1.0;
    return 0.0; // vegetarian / non-veg not suitable for vegan
  }
  if (pref === 'vegetarian') {
    if (type === 'vegan' || type === 'vegetarian') return 1.0;
    return 0.0;
  }
  // non-vegetarian / no preference: all types ok
  return 1.0;
}

/**
 * Assign a nutrition score based on health_goal.
 * Scores between 0 and 1.
 */
function getNutritionScore(recipe, healthGoal) {
  if (!healthGoal) return 0.5;
  const goal = healthGoal.toLowerCase();
  const protein = parseFloat(recipe.protein) || 0;
  const fiber = parseFloat(recipe.fiber) || 0;
  const calories = parseFloat(recipe.calories) || 0;
  const fat = parseFloat(recipe.fat) || 0;

  if (goal.includes('weight loss') || goal.includes('lose weight')) {
    // prefer low calorie, low fat, high fiber
    const calScore = calories <= 300 ? 1.0 : calories <= 500 ? 0.6 : 0.3;
    const fiberScore = fiber >= 5 ? 1.0 : fiber >= 3 ? 0.6 : 0.3;
    const fatScore = fat <= 5 ? 1.0 : fat <= 10 ? 0.6 : 0.3;
    return (calScore + fiberScore + fatScore) / 3;
  }
  if (goal.includes('muscle') || goal.includes('build') || goal.includes('high protein')) {
    // prefer high protein
    const protScore = protein >= 15 ? 1.0 : protein >= 10 ? 0.7 : protein >= 6 ? 0.5 : 0.3;
    return protScore;
  }
  if (goal.includes('balanced') || goal.includes('maintain')) {
    // moderate scoring
    return 0.7;
  }
  if (goal.includes('diabetes') || goal.includes('low sugar')) {
    const fiberScore = fiber >= 5 ? 1.0 : fiber >= 3 ? 0.6 : 0.3;
    const carbScore = parseFloat(recipe.carbohydrates) <= 30 ? 1.0 : 0.4;
    return (fiberScore + carbScore) / 2;
  }
  return 0.5;
}

/**
 * Prep time score: faster = better (inverted, normalised 0-1).
 */
function getPrepTimeScore(prepTime) {
  if (!prepTime) return 0.5;
  if (prepTime <= 15) return 1.0;
  if (prepTime <= 30) return 0.8;
  if (prepTime <= 45) return 0.6;
  if (prepTime <= 60) return 0.4;
  return 0.2;
}

/**
 * Check whether a recipe is safe for a user (allergies & dietary restrictions).
 * Returns { safe: boolean, reasons: string[] }
 */
function checkAllergyAndRestriction(recipe, recipeIngredients, userAllergies, userDietaryPref) {
  const reasons = [];

  // 1. Dietary type check (hard filter for vegan/vegetarian)
  const dietScore = getDietaryScore(recipe.dietary_type, userDietaryPref);
  if (dietScore === 0) {
    reasons.push(`Not suitable for ${userDietaryPref} diet (recipe is ${recipe.dietary_type})`);
  }

  // 2. Allergy check: match user allergies against ingredient allergen_tags
  if (userAllergies && userAllergies.length > 0) {
    const normalizedAllergies = userAllergies.map(a => a.toLowerCase().trim());
    for (const ing of recipeIngredients) {
      const tags = Array.isArray(ing.allergen_tags) ? ing.allergen_tags : [];
      for (const tag of tags) {
        if (normalizedAllergies.some(a => tag.toLowerCase().includes(a) || a.includes(tag.toLowerCase()))) {
          reasons.push(`Contains allergen: ${tag} (in ${ing.ingredient_name})`);
        }
      }
      // Also check ingredient name against allergies
      const ingNameLower = (ing.ingredient_name || '').toLowerCase();
      for (const allergy of normalizedAllergies) {
        if (ingNameLower.includes(allergy)) {
          reasons.push(`Ingredient "${ing.ingredient_name}" matches allergy: ${allergy}`);
        }
      }
    }
  }

  // 3. Recipe-level restriction_tags check against user allergies
  if (userAllergies && userAllergies.length > 0) {
    const normalizedAllergies = userAllergies.map(a => a.toLowerCase().trim());
    const restrictionTags = Array.isArray(recipe.restriction_tags) ? recipe.restriction_tags : [];
    for (const tag of restrictionTags) {
      if (normalizedAllergies.some(a => tag.toLowerCase().includes(a) || a.includes(tag.toLowerCase()))) {
        reasons.push(`Recipe restriction tag matches allergy: ${tag}`);
      }
    }
  }

  return { safe: reasons.length === 0, reasons };
}

/**
 * Build a human-readable recommendation reason string.
 */
function buildRecommendationReason(matchPct, dietaryScore, nutritionScore, healthGoal) {
  const parts = [];
  if (matchPct === 100) parts.push('You have all ingredients');
  else if (matchPct >= 75) parts.push('Great ingredient match');
  else if (matchPct >= 50) parts.push('Good partial match');
  else parts.push('Partial match');

  if (dietaryScore >= 1) parts.push('dietary compatible');

  if (healthGoal) {
    const goal = healthGoal.toLowerCase();
    if (goal.includes('weight loss') && nutritionScore >= 0.7) parts.push('low calorie');
    else if (goal.includes('muscle') && nutritionScore >= 0.7) parts.push('high protein');
    else if (goal.includes('balanced') && nutritionScore >= 0.6) parts.push('balanced nutrition');
  }

  return parts.join(', ') || 'Recipe recommendation';
}

// ─────────────────────────────────────────────────────────────
// Module A – Ingredient search
// ─────────────────────────────────────────────────────────────

/**
 * Search ingredients by name.
 * @param {string} search - partial ingredient name
 * @returns {Array} [{id, name, allergen_tags, restriction_tags}]
 */
async function getAllIngredients(search = '') {
  let query = 'SELECT id, name, allergen_tags, restriction_tags FROM ingredients';
  const params = [];
  if (search && search.trim()) {
    query += ' WHERE LOWER(name) LIKE ?';
    params.push(`%${search.toLowerCase().trim()}%`);
  }
  query += ' ORDER BY name ASC LIMIT 100';
  const [rows] = await pool.query(query, params);
  return rows;
}

// ─────────────────────────────────────────────────────────────
// Module B – Ingredient-based recipe matching
// ─────────────────────────────────────────────────────────────

/**
 * Get recommendations for a user based on provided ingredient IDs.
 *
 * @param {number} userId
 * @param {Array} userIngredients - [{id, name, quantity, unit}] provided by user
 * @param {Object} filters - {category, sort_by, min_match_percentage}
 * @returns {Array} Scored & filtered recipe recommendations
 */
async function getRecipesByIngredients(userId, userIngredients, filters = {}) {
  const { category, sort_by = 'match_percentage', min_match_percentage = 0 } = filters;

  // 1. Load user profile
  let userProfile = { dietary_preference: null, food_allergies: [], health_goal: null };
  const [profileRows] = await pool.query(
    'SELECT dietary_preference, food_allergies, health_goal FROM user_profiles WHERE user_id = ?',
    [userId]
  );
  if (profileRows.length > 0) {
    userProfile = profileRows[0];
    if (typeof userProfile.food_allergies === 'string') {
      try { userProfile.food_allergies = JSON.parse(userProfile.food_allergies); } catch { userProfile.food_allergies = []; }
    }
    userProfile.food_allergies = userProfile.food_allergies || [];
  }

  // 2. Build set of user ingredient IDs and names for fast lookup
  const userIngredientIds = new Set((userIngredients || []).map(i => Number(i.id)).filter(Boolean));
  const userIngredientNames = new Set(
    (userIngredients || []).map(i => (i.name || '').toLowerCase().trim()).filter(Boolean)
  );

  // 3. Fetch all active recipes (with optional category filter)
  let recipeQuery = `
    SELECT id, name, category, dietary_type, calories, protein, fiber, fat,
           carbohydrates, preparation_time, restriction_tags, allergen_verification_status
    FROM recipes
    WHERE is_active = 1
  `;
  const recipeParams = [];
  if (category && category !== 'All') {
    recipeQuery += ' AND category = ?';
    recipeParams.push(category);
  }
  recipeQuery += ' ORDER BY id ASC';

  const [recipes] = await pool.query(recipeQuery, recipeParams);

  // 4. Fetch all recipe_ingredients in bulk (single query)
  const recipeIds = recipes.map(r => r.id);
  if (recipeIds.length === 0) return [];

  const placeholders = recipeIds.map(() => '?').join(',');
  const [riRows] = await pool.query(
    `SELECT ri.recipe_id, ri.ingredient_id, ri.quantity, ri.unit,
            i.name AS ingredient_name, i.allergen_tags, i.restriction_tags AS ing_restriction_tags
     FROM recipe_ingredients ri
     JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE ri.recipe_id IN (${placeholders})`,
    recipeIds
  );

  // Build map: recipeId => [ingredient objects]
  const riMap = {};
  for (const ri of riRows) {
    if (!riMap[ri.recipe_id]) riMap[ri.recipe_id] = [];
    riMap[ri.recipe_id].push(ri);
  }

  // 5. Score each recipe
  const results = [];

  for (const recipe of recipes) {
    const recipeIngredients = riMap[recipe.id] || [];
    const totalRequired = recipeIngredients.length;

    if (totalRequired === 0) continue; // skip recipes with no ingredients

    // ── Allergy / dietary safety check (MANDATORY EXCLUSION) ──
    const { safe, reasons } = checkAllergyAndRestriction(
      recipe, recipeIngredients, userProfile.food_allergies, userProfile.dietary_preference
    );
    if (!safe) continue; // excluded

    // ── Ingredient matching ──
    const matchedIngredients = [];
    const missingIngredients = [];

    for (const ri of recipeIngredients) {
      const idMatch = userIngredientIds.has(Number(ri.ingredient_id));
      const nameMatch = userIngredientNames.has((ri.ingredient_name || '').toLowerCase().trim());
      if (idMatch || nameMatch) {
        matchedIngredients.push({
          ingredient_id: ri.ingredient_id,
          ingredient_name: ri.ingredient_name,
          quantity: ri.quantity,
          unit: ri.unit,
        });
      } else {
        missingIngredients.push({
          ingredient_id: ri.ingredient_id,
          ingredient_name: ri.ingredient_name,
          quantity: ri.quantity,
          unit: ri.unit,
          allergen_tags: Array.isArray(ri.allergen_tags) ? ri.allergen_tags : [],
        });
      }
    }

    const matchPercentage = Math.round((matchedIngredients.length / totalRequired) * 100);

    // Apply min_match_percentage filter
    if (matchPercentage < (min_match_percentage || 0)) continue;

    // ── Scoring ──
    const matchScore = matchPercentage / 100;
    const dietaryScore = getDietaryScore(recipe.dietary_type, userProfile.dietary_preference);
    const nutritionScore = getNutritionScore(recipe, userProfile.health_goal);
    const prepScore = getPrepTimeScore(recipe.preparation_time);

    const finalScore = matchScore * 0.5 + dietaryScore * 0.2 + nutritionScore * 0.2 + prepScore * 0.1;

    // ── Match category ──
    let matchCategory;
    if (matchPercentage === 100) matchCategory = 'can_prepare';
    else if (matchPercentage >= 75) matchCategory = 'almost_complete';
    else if (matchPercentage >= 50) matchCategory = 'partial_match';
    else matchCategory = 'low_match';

    const recommendationReason = buildRecommendationReason(
      matchPercentage, dietaryScore, nutritionScore, userProfile.health_goal
    );

    results.push({
      recipe_id: recipe.id,
      name: recipe.name,
      category: recipe.category,
      dietary_type: recipe.dietary_type,
      calories: recipe.calories,
      protein: recipe.protein,
      fiber: recipe.fiber,
      fat: recipe.fat,
      carbohydrates: recipe.carbohydrates,
      preparation_time: recipe.preparation_time,
      match_percentage: matchPercentage,
      match_category: matchCategory,
      matched_ingredients: matchedIngredients,
      missing_ingredients: missingIngredients,
      total_required: totalRequired,
      matched_count: matchedIngredients.length,
      missing_count: missingIngredients.length,
      score: parseFloat(finalScore.toFixed(4)),
      dietary_score: parseFloat(dietaryScore.toFixed(2)),
      nutrition_score: parseFloat(nutritionScore.toFixed(2)),
      prep_time_score: parseFloat(prepScore.toFixed(2)),
      recommendation_reason: recommendationReason,
      allergen_status: 'verified_safe',
    });
  }

  // 6. Sort results
  const sortFunctions = {
    match_percentage: (a, b) => b.match_percentage - a.match_percentage || b.score - a.score,
    score:            (a, b) => b.score - a.score,
    calories_asc:     (a, b) => (a.calories || 0) - (b.calories || 0),
    protein_desc:     (a, b) => parseFloat(b.protein) - parseFloat(a.protein),
    fiber_desc:       (a, b) => parseFloat(b.fiber) - parseFloat(a.fiber),
    prep_time_asc:    (a, b) => (a.preparation_time || 99) - (b.preparation_time || 99),
  };

  const sortFn = sortFunctions[sort_by] || sortFunctions.match_percentage;
  results.sort(sortFn);

  return results;
}

// ─────────────────────────────────────────────────────────────
// Module – Recipe details with full ingredient list
// ─────────────────────────────────────────────────────────────

/**
 * Get a single recipe with all its ingredients.
 * @param {number} recipeId
 * @returns {Object|null}
 */
async function getRecipeWithIngredients(recipeId) {
  const [recipes] = await pool.query(
    `SELECT id, name, category, dietary_type, calories, protein, fiber, fat,
            carbohydrates, preparation_time, cooking_time, servings, instructions,
            restriction_tags, allergen_verification_status
     FROM recipes WHERE id = ? AND is_active = 1`,
    [recipeId]
  );
  if (recipes.length === 0) return null;

  const recipe = recipes[0];

  const [ingredients] = await pool.query(
    `SELECT ri.ingredient_id, i.name AS ingredient_name, ri.quantity, ri.unit,
            i.allergen_tags, i.restriction_tags AS ing_restriction_tags
     FROM recipe_ingredients ri
     JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE ri.recipe_id = ?
     ORDER BY i.name ASC`,
    [recipeId]
  );

  return { ...recipe, ingredients };
}

// ─────────────────────────────────────────────────────────────
// Module H – Add missing ingredients to grocery list
// ─────────────────────────────────────────────────────────────

/**
 * Add missing ingredients to a grocery list, skipping duplicates.
 * @param {number} userId
 * @param {number} groceryListId
 * @param {Array}  items - [{ingredient_name, quantity, unit, category}]
 * @returns {{ added: number, skipped: number, details: Array }}
 */
async function addMissingToGroceryList(userId, groceryListId, items) {
  // Verify the grocery list belongs to the user
  const [listRows] = await pool.query(
    'SELECT id FROM grocery_lists WHERE id = ? AND user_id = ?',
    [groceryListId, userId]
  );
  if (listRows.length === 0) {
    throw Object.assign(new Error('Grocery list not found or access denied'), { statusCode: 404 });
  }

  // Fetch existing items in the list (for duplicate detection)
  const [existingItems] = await pool.query(
    'SELECT LOWER(ingredient_name) AS norm_name FROM grocery_list_items WHERE grocery_list_id = ?',
    [groceryListId]
  );
  const existingNames = new Set(existingItems.map(e => e.norm_name));

  let added = 0;
  let skipped = 0;
  const details = [];

  for (const item of items) {
    const normName = (item.ingredient_name || '').toLowerCase().trim();
    if (!normName) continue;

    if (existingNames.has(normName)) {
      skipped++;
      details.push({ ingredient_name: item.ingredient_name, action: 'skipped', reason: 'Already in list' });
      continue;
    }

    await pool.query(
      `INSERT INTO grocery_list_items
         (grocery_list_id, ingredient_name, quantity, unit, category, is_purchased, estimated_unit_price)
       VALUES (?, ?, ?, ?, ?, 0, NULL)`,
      [
        groceryListId,
        item.ingredient_name,
        item.quantity || '1',
        item.unit || 'unit',
        item.category || 'Other Items',
      ]
    );

    existingNames.add(normName); // prevent duplicates within same batch
    added++;
    details.push({ ingredient_name: item.ingredient_name, action: 'added' });
  }

  return { added, skipped, details };
}

module.exports = {
  getAllIngredients,
  getRecipesByIngredients,
  getRecipeWithIngredients,
  addMissingToGroceryList,
};
