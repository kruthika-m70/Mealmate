/**
 * recipeAssistantService.js
 * MealMate Smart Nutrition Assistant – Recipe, Ingredient & Allergy Safety Service
 *
 * Implements:
 * - Module A: Personalized Food Recommendations (with strict allergy/restriction filtering)
 * - Module D: Ingredient-Based Recipe Finder (against ingredients & recipe_ingredients)
 * - Module E: Food Allergy & Dietary Safety Checker (never calls unverified recipes safe!)
 */
'use strict';

const { pool } = require('../config/db');
const { SUBSTITUTIONS } = require('../data/substitutions');
const recipeModel = require('../models/recipeModel');

const safeJson = (val, fallback = []) => {
  if (!val) return fallback;
  if (Array.isArray(val) || typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
};

const cleanList = (arr) =>
  (Array.isArray(arr) ? arr : [])
    .map((x) => String(x || '').trim())
    .filter((x) => x && !/^(none|no known|no allergy|nil|n\/a)$/i.test(x));

/**
 * Module A: Personalized recipe recommendations strictly adhering to profile dietary preference,
 * food allergies, and food restrictions.
 */
const getPersonalizedRecipeSuggestions = async ({
  profile = null,
  category = null,
  dietaryType = null,
  highProtein = false,
  highFiber = false,
  highIron = false,
  maxCalories = null,
  maxTotalTime = null,
  maxIngredients = null,
  noOven = false,
  searchKeyword = null,
  extraExcludedAllergies = [],
  excludeRecipeIds = [],
  variationIndex = 0,
  limit = 6,
}) => {
  const buildQuery = (applyExclusions) => {
    const conditions = ['r.is_active = TRUE'];
    const values = [];

    const effectiveDiet = dietaryType || profile?.dietary_preference || null;
    if (effectiveDiet && effectiveDiet !== 'All') {
      if (effectiveDiet === 'Vegetarian') {
        conditions.push("r.dietary_type IN ('Vegetarian', 'Vegan')");
      } else if (effectiveDiet === 'Eggetarian') {
        conditions.push("r.dietary_type IN ('Vegetarian', 'Vegan', 'Eggetarian')");
      } else {
        conditions.push('r.dietary_type = ?');
        values.push(effectiveDiet);
      }
    }

    if (category && category !== 'All') {
      conditions.push('r.category = ?');
      values.push(category);
    }

    if (maxCalories && !isNaN(Number(maxCalories))) {
      conditions.push('r.calories <= ?');
      values.push(Number(maxCalories));
    }

    if (maxTotalTime && !isNaN(Number(maxTotalTime))) {
      conditions.push('(COALESCE(r.preparation_time, 0) + COALESCE(r.cooking_time, 0)) <= ?');
      values.push(Number(maxTotalTime));
    }

    if (noOven) {
      conditions.push("LOWER(r.name) NOT LIKE '%baked%' AND LOWER(r.name) NOT LIKE '%oven%' AND LOWER(COALESCE(r.description, '')) NOT LIKE '%oven%'");
    }

    if (maxIngredients && !isNaN(Number(maxIngredients))) {
      conditions.push('(SELECT COUNT(*) FROM recipe_ingredients ri_cnt WHERE ri_cnt.recipe_id = r.id) <= ?');
      values.push(Number(maxIngredients));
    }

    if (highProtein) {
      conditions.push('r.protein >= 12');
    }

    if (highFiber) {
      conditions.push('r.fiber >= 5');
    }

    if (highIron) {
      conditions.push('r.iron >= 2.0');
    }

    if (searchKeyword && searchKeyword.trim()) {
      const kw = `%${searchKeyword.trim()}%`;
      conditions.push(`(
        r.name LIKE ? OR r.description LIKE ? OR EXISTS (
          SELECT 1 FROM recipe_ingredients ri_kw
          JOIN ingredients i_kw ON i_kw.id = ri_kw.ingredient_id
          WHERE ri_kw.recipe_id = r.id AND LOWER(i_kw.name) LIKE LOWER(?)
        )
      )`);
      values.push(kw, kw, kw);
    }

    const cleanExcluded = (excludeRecipeIds || []).map((id) => Number(id)).filter((id) => Number.isInteger(id) && id > 0);
    if (applyExclusions && cleanExcluded.length > 0) {
      conditions.push(`r.id NOT IN (${cleanExcluded.map(() => '?').join(',')})`);
      values.push(...cleanExcluded);
    }

    const allergies = [...new Set([
      ...cleanList(safeJson(profile?.food_allergies, [])),
      ...cleanList(extraExcludedAllergies),
    ])];
    if (allergies.length > 0) {
      const allergyChecks = allergies
        .map(() => `(JSON_CONTAINS(i.allergen_tags, JSON_QUOTE(?)) OR LOWER(i.name) LIKE LOWER(?))`)
        .join(' OR ');
      conditions.push(`
        NOT EXISTS (
          SELECT 1 FROM recipe_ingredients ri2
          JOIN ingredients i ON i.id = ri2.ingredient_id
          WHERE ri2.recipe_id = r.id AND (${allergyChecks})
        )
      `);
      allergies.forEach((a) => {
        values.push(a, `%${a}%`);
      });
    }

    const restrictions = cleanList(safeJson(profile?.food_restrictions, []));
    if (restrictions.length > 0) {
      const restChecks = restrictions
        .map(() => `(JSON_CONTAINS(i.restriction_tags, JSON_QUOTE(?)) OR LOWER(i.name) LIKE LOWER(?))`)
        .join(' OR ');
      conditions.push(`
        NOT EXISTS (
          SELECT 1 FROM recipe_ingredients ri3
          JOIN ingredients i ON i.id = ri3.ingredient_id
          WHERE ri3.recipe_id = r.id AND (${restChecks})
        )
      `);
      restrictions.forEach((r) => {
        values.push(r, `%${r}%`);
      });
    }

    let orderBy;
    if (highIron) {
      orderBy = 'r.iron DESC, RAND()';
    } else if (highProtein) {
      orderBy = variationIndex % 2 === 0
        ? 'r.protein DESC, r.calories ASC'
        : 'CASE WHEN r.protein >= 14 THEN 0 ELSE 1 END, RAND()';
    } else if (highFiber) {
      orderBy = 'r.fiber DESC, RAND()';
    } else if (maxTotalTime) {
      orderBy = '(COALESCE(r.preparation_time, 0) + COALESCE(r.cooking_time, 0)) ASC, RAND()';
    } else {
      const orderStyles = [
        'CASE WHEN r.allergen_verification_status = "Verified" THEN 0 ELSE 1 END, RAND()',
        'r.fiber DESC, r.protein DESC, RAND()',
        'r.protein DESC, r.calories ASC, RAND()',
        'r.preparation_time ASC, RAND()',
      ];
      orderBy = orderStyles[Math.abs(variationIndex) % orderStyles.length];
    }

    values.push(limit);
    return {
      sql: `SELECT r.id, r.name, r.description, r.category, r.dietary_type, r.image_url,
                   r.preparation_time, r.cooking_time, r.calories, r.protein, r.carbohydrates, r.fat, r.fiber, r.iron,
                   r.allergen_verification_status
            FROM recipes r
            WHERE ${conditions.join(' AND ')}
            ORDER BY ${orderBy}
            LIMIT ?`,
      values,
    };
  };

  // First try excluding recently shown recipes to avoid repetition
  const firstPass = buildQuery(true);
  let [rows] = await pool.query(firstPass.sql, firstPass.values);

  // If unseen recipes were fewer than limit, backfill without excluding already-shown IDs (never duplicating)
  if (rows.length < limit && (excludeRecipeIds || []).length > 0) {
    const secondPass = buildQuery(false);
    const [allRows] = await pool.query(secondPass.sql, secondPass.values);
    const seen = new Set(rows.map((r) => r.id));
    for (const candidate of allRows) {
      if (!seen.has(candidate.id) && rows.length < limit) {
        rows.push(candidate);
        seen.add(candidate.id);
      }
    }
  }

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    category: r.category,
    dietary_type: r.dietary_type,
    image_url: r.image_url,
    preparation_time: Number(r.preparation_time),
    cooking_time: r.cooking_time ? Number(r.cooking_time) : 0,
    calories: Number(r.calories),
    protein: parseFloat(r.protein),
    carbohydrates: parseFloat(r.carbohydrates),
    fat: parseFloat(r.fat),
    fiber: parseFloat(r.fiber),
    iron: r.iron !== null && r.iron !== undefined ? parseFloat(r.iron) : null,
    allergen_verification_status: r.allergen_verification_status || 'Unverified',
  }));
};

const normalizeIngredientToken = (s) => {
  let w = String(s || '').trim().toLowerCase();
  if (w.endsWith('oes') && w.length > 4) w = w.slice(0, -2); // potatoes -> potato, tomatoes -> tomato
  else if (w.endsWith('ies') && w.length > 4) w = `${w.slice(0, -3)}y`;
  else if (w.endsWith('s') && w.length > 3 && !/(oats|peas|greens|beans|lentils|sprouts|nuts|seeds|chickpeas)$/i.test(w)) {
    w = w.slice(0, -1);
  }
  return w;
};

/**
 * Module D: Ingredient-based recipe finder using actual ingredients & recipe_ingredients tables.
 */
const findRecipesByAvailableIngredients = async (
  ingredientNames = [],
  profile = null,
  limit = 5,
  excludeRecipeIds = [],
  dietaryOverride = null
) => {
  const cleaned = [...new Set(
    ingredientNames
      .map(normalizeIngredientToken)
      .filter((s) => s.length >= 2)
  )];

  if (cleaned.length === 0) return [];

  const allergies = cleanList(safeJson(profile?.food_allergies, []));
  const diet = dietaryOverride || profile?.dietary_preference || null;

  // Query active recipes with their full ingredient lists
  const conditions = ['r.is_active = TRUE'];
  const params = [];

  if (diet && diet !== 'All') {
    if (diet === 'Vegetarian') {
      conditions.push("r.dietary_type IN ('Vegetarian', 'Vegan')");
    } else if (diet === 'Eggetarian') {
      conditions.push("r.dietary_type IN ('Vegetarian', 'Vegan', 'Eggetarian')");
    } else {
      conditions.push('r.dietary_type = ?');
      params.push(diet);
    }
  }

  const likeConditions = cleaned.map(() => 'LOWER(i.name) LIKE ?').join(' OR ');
  cleaned.forEach((c) => params.push(`%${c}%`));

  const [candidateRows] = await pool.query(
    `SELECT DISTINCT r.id, r.name, r.category, r.dietary_type, r.image_url,
            r.preparation_time, r.calories, r.protein, r.carbohydrates, r.fat, r.fiber,
            r.allergen_verification_status
     FROM recipes r
     JOIN recipe_ingredients ri ON ri.recipe_id = r.id
     JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE ${conditions.join(' AND ')} AND (${likeConditions})
     LIMIT 80`,
    params
  );

  if (candidateRows.length === 0) return [];

  const recipeIds = candidateRows.map((r) => r.id);
  const [ingRows] = await pool.query(
    `SELECT ri.recipe_id, i.name, i.allergen_tags, ri.quantity, ri.unit
     FROM recipe_ingredients ri
     JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE ri.recipe_id IN (?)`,
    [recipeIds]
  );

  const ingByRecipe = new Map();
  ingRows.forEach((row) => {
    if (!ingByRecipe.has(row.recipe_id)) ingByRecipe.set(row.recipe_id, []);
    ingByRecipe.get(row.recipe_id).push(row);
  });

  const excludedSet = new Set((excludeRecipeIds || []).map(Number));
  const scored = [];
  for (const r of candidateRows) {
    const ings = ingByRecipe.get(r.id) || [];

    // Exclude recipes containing user's known allergies
    const hasAllergen = allergies.some((allergy) => {
      const aLow = allergy.toLowerCase();
      return ings.some((ing) => {
        const tags = safeJson(ing.allergen_tags, []).map((t) => String(t).toLowerCase());
        return ing.name.toLowerCase().includes(aLow) || tags.some((t) => t.includes(aLow) || aLow.includes(t));
      });
    });
    if (hasAllergen) continue;

    const matchedIngredients = [];
    const matchedQueryTokens = new Set();
    const missing = [];
    for (const ing of ings) {
      const ingLower = ing.name.toLowerCase();
      const matchedToken = cleaned.find((u) => ingLower.includes(u) || u.includes(ingLower));
      if (matchedToken) {
        matchedIngredients.push(ing.name);
        matchedQueryTokens.add(matchedToken);
      } else {
        missing.push({
          name: ing.name,
          quantity: ing.quantity,
          unit: ing.unit,
        });
      }
    }

    const total = ings.length || 1;
    const matchPercent = Math.round((matchedIngredients.length / total) * 100);

    scored.push({
      id: r.id,
      name: r.name,
      category: r.category,
      dietary_type: r.dietary_type,
      image_url: r.image_url,
      preparation_time: Number(r.preparation_time),
      calories: Number(r.calories),
      protein: parseFloat(r.protein),
      carbohydrates: parseFloat(r.carbohydrates),
      fat: parseFloat(r.fat),
      fiber: parseFloat(r.fiber),
      allergen_verification_status: r.allergen_verification_status || 'Unverified',
      matched_ingredients: matchedIngredients,
      matched_query_count: matchedQueryTokens.size,
      missing_ingredients: missing,
      match_percentage: matchPercent,
      total_ingredients: total,
      was_previously_shown: excludedSet.has(r.id) ? 1 : 0,
    });
  }

  scored.sort(
    (a, b) =>
      a.was_previously_shown - b.was_previously_shown ||
      b.matched_query_count - a.matched_query_count ||
      b.matched_ingredients.length - a.matched_ingredients.length ||
      b.match_percentage - a.match_percentage
  );
  return scored.slice(0, limit);
};

/**
 * Module E: Checks recipe suitability against user's dietary profile, allergies, restrictions,
 * and recipe allergen_verification_status.
 * NEVER labels an Unverified recipe as allergen-safe.
 */
const checkRecipeAllergySafety = async (recipeNameQuery, profile = null, specificAllergen = null) => {
  const [recipes] = await pool.query(
    `SELECT id, name, category, dietary_type, image_url, allergen_verification_status, restriction_tags
     FROM recipes
     WHERE is_active = TRUE AND name LIKE ?
     ORDER BY CASE WHEN LOWER(name) = LOWER(?) THEN 0 ELSE 1 END, LENGTH(name) ASC
     LIMIT 1`,
    [`%${recipeNameQuery}%`, recipeNameQuery]
  );

  if (recipes.length === 0) {
    return { found: false, query: recipeNameQuery };
  }

  const recipe = recipes[0];
  const [ings] = await pool.query(
    `SELECT i.name, i.allergen_tags, i.restriction_tags
     FROM recipe_ingredients ri
     JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE ri.recipe_id = ?`,
    [recipe.id]
  );

  const detectedAllergens = new Set();
  const detectedRestrictions = new Set();

  ings.forEach((ing) => {
    safeJson(ing.allergen_tags, []).forEach((t) => detectedAllergens.add(t));
    safeJson(ing.restriction_tags, []).forEach((t) => detectedRestrictions.add(t));
  });

  const userAllergies = cleanList(safeJson(profile?.food_allergies, []));
  const checkTargets = specificAllergen
    ? [...new Set([...userAllergies, specificAllergen])]
    : userAllergies;

  const matchingConflicts = [];
  checkTargets.forEach((target) => {
    const tLow = target.toLowerCase();
    ings.forEach((ing) => {
      const tags = safeJson(ing.allergen_tags, []).map((t) => String(t).toLowerCase());
      if (ing.name.toLowerCase().includes(tLow) || tags.some((t) => t.includes(tLow) || tLow.includes(t))) {
        matchingConflicts.push({ allergen: target, ingredient: ing.name });
      }
    });
  });

  const isVerified = recipe.allergen_verification_status === 'Verified';
  const hasIncompleteIngredients = ings.length === 0;
  const hasConflict = matchingConflicts.length > 0;

  let dietaryConflict = null;
  if (profile?.dietary_preference) {
    const pref = profile.dietary_preference;
    if (pref === 'Vegan' && recipe.dietary_type !== 'Vegan') {
      dietaryConflict = `Your profile is set to ${pref}, while this recipe is ${recipe.dietary_type}.`;
    } else if (pref === 'Vegetarian' && !['Vegetarian', 'Vegan'].includes(recipe.dietary_type)) {
      dietaryConflict = `Your profile is set to ${pref}, while this recipe is ${recipe.dietary_type}.`;
    }
  }

  // Suggest safe substitutions if conflict exists
  const substitutionSuggestions = [];
  if (hasConflict) {
    matchingConflicts.forEach((c) => {
      const entry = SUBSTITUTIONS.find(
        (s) =>
          s.ingredient.toLowerCase().includes(c.ingredient.toLowerCase()) ||
          c.ingredient.toLowerCase().includes(s.ingredient.toLowerCase())
      );
      if (entry && entry.alternatives.length > 0) {
        substitutionSuggestions.push({
          forIngredient: c.ingredient,
          alternative: entry.alternatives[0].name,
          ratio: entry.alternatives[0].ratio,
        });
      }
    });
  }

  return {
    found: true,
    recipe: {
      id: recipe.id,
      name: recipe.name,
      category: recipe.category,
      dietary_type: recipe.dietary_type,
      allergen_verification_status: recipe.allergen_verification_status || 'Unverified',
    },
    ingredientsCount: ings.length,
    detectedAllergens: Array.from(detectedAllergens),
    detectedRestrictions: Array.from(detectedRestrictions),
    matchingConflicts,
    dietaryConflict,
    isVerified,
    hasIncompleteIngredients,
    canBeDeclaredSafe: !hasConflict && !dietaryConflict && isVerified && !hasIncompleteIngredients,
    substitutionSuggestions,
  };
};

/**
 * Finds safe ingredient substitutions from local culinary data excluding user's allergies.
 */
const getSafeSubstitutionsForIngredient = (ingredientQuery, profile = null) => {
  const q = String(ingredientQuery || '').toLowerCase();
  const allergies = cleanList(safeJson(profile?.food_allergies, []));
  const entry = SUBSTITUTIONS.find(
    (s) => q.includes(s.ingredient.toLowerCase()) || s.aliases.some((a) => q.includes(a.toLowerCase()))
  );
  if (!entry) return null;

  const safeAlts = entry.alternatives.filter((alt) => {
    const altLow = alt.name.toLowerCase();
    return !allergies.some((a) => altLow.includes(a.toLowerCase()));
  });

  return {
    ingredient: entry.ingredient,
    alternatives: safeAlts,
  };
};

/**
 * Searches for a specific dish by exact/all-word match in MySQL `recipes` table.
 * If found, returns full details (ingredients, instructions, cooking_tips, nutrition, safetyWarnings).
 * If not found, finds safe similar alternatives matching the key noun + user's dietary profile.
 */
const findSpecificRecipeWithDetails = async (dishQuery, userId = null, profile = null, extraExcludedAllergies = []) => {
  const cleanQuery = String(dishQuery || '')
    .replace(/[?.!,]+$/g, '')
    .trim();

  if (!cleanQuery) {
    return { found: false, query: dishQuery, similarRecipes: [] };
  }

  // 1. Exact or phrase match
  let [matches] = await pool.query(
    `SELECT id, name FROM recipes
     WHERE is_active = TRUE AND LOWER(name) LIKE LOWER(?)
     ORDER BY CASE WHEN LOWER(name) = LOWER(?) THEN 0 ELSE 1 END, LENGTH(name) ASC
     LIMIT 1`,
    [`%${cleanQuery}%`, cleanQuery]
  );

  // 2. If phrase didn't match, require ALL meaningful words (>2 chars) to appear in recipe name
  const tokens = cleanQuery
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2 && !['with', 'and', 'the', 'for'].includes(w));

  if (matches.length === 0 && tokens.length >= 2) {
    const tokenConds = tokens.map(() => 'LOWER(name) LIKE ?').join(' AND ');
    const tokenVals = tokens.map((t) => `%${t}%`);
    [matches] = await pool.query(
      `SELECT id, name FROM recipes
       WHERE is_active = TRUE AND ${tokenConds}
       ORDER BY LENGTH(name) ASC
       LIMIT 1`,
      tokenVals
    );
  }

  // 3. If still not found, gather safe similar recipes using the last noun token (e.g. "dosa")
  if (matches.length === 0) {
    const anchorToken = tokens[tokens.length - 1] || cleanQuery;
    const isNonVegDish = /\b(chicken|mutton|fish|prawn|egg|meat)\b/i.test(cleanQuery);
    const fallbackDiet = !profile?.dietary_preference && !isNonVegDish ? 'Vegetarian' : null;
    const similar = await getPersonalizedRecipeSuggestions({
      profile,
      dietaryType: fallbackDiet,
      searchKeyword: anchorToken,
      limit: 4,
    });
    return {
      found: false,
      query: cleanQuery,
      similarRecipes: similar,
    };
  }

  return getRecipeDetailsWithSafety(matches[0].id, userId, profile, extraExcludedAllergies, cleanQuery);
};

/**
 * Fetches full recipe details by ID along with profile dietary & allergy safety warnings.
 */
const getRecipeDetailsWithSafety = async (recipeId, userId = null, profile = null, extraExcludedAllergies = [], queryLabel = null) => {
  const fullRecipe = await recipeModel.getRecipeById(recipeId, userId);
  if (!fullRecipe) {
    return { found: false, query: queryLabel || String(recipeId), similarRecipes: [] };
  }

  const safetyWarnings = [];
  const allergies = [...cleanList(safeJson(profile?.food_allergies, [])), ...cleanList(extraExcludedAllergies)];

  if (profile?.dietary_preference) {
    const pref = profile.dietary_preference;
    if (pref === 'Vegan' && fullRecipe.dietary_type !== 'Vegan') {
      safetyWarnings.push(`Dietary Note: Your profile is ${pref}, while this recipe is ${fullRecipe.dietary_type}.`);
    } else if (pref === 'Vegetarian' && !['Vegetarian', 'Vegan'].includes(fullRecipe.dietary_type)) {
      safetyWarnings.push(`Dietary Note: Your profile is ${pref}, while this recipe is ${fullRecipe.dietary_type}.`);
    } else if (pref === 'Eggetarian' && fullRecipe.dietary_type === 'Non-Vegetarian') {
      safetyWarnings.push(`Dietary Note: Your profile is ${pref}, while this recipe is ${fullRecipe.dietary_type}.`);
    }
  }

  if (allergies.length > 0 && Array.isArray(fullRecipe.ingredients)) {
    allergies.forEach((allergy) => {
      const aLow = allergy.toLowerCase();
      fullRecipe.ingredients.forEach((ing) => {
        const tags = (ing.allergen_tags || []).map((t) => String(t).toLowerCase());
        if (ing.name.toLowerCase().includes(aLow) || tags.some((t) => t.includes(aLow) || aLow.includes(t))) {
          safetyWarnings.push(`Allergy Warning: Contains ${ing.name} (matches "${allergy}").`);
        }
      });
    });
  }

  return {
    found: true,
    query: queryLabel || fullRecipe.name,
    recipe: fullRecipe,
    safetyWarnings,
  };
};

/**
 * Lists MealMate recipes that conflict with the user's saved allergies or restrictions.
 */
const findRecipesToAvoidForProfile = async (profile = null, limit = 6) => {
  const allergies = cleanList(safeJson(profile?.food_allergies, []));
  const restrictions = cleanList(safeJson(profile?.food_restrictions, []));
  if (allergies.length === 0 && restrictions.length === 0) {
    return { hasSavedAllergies: false, allergies: [], restrictions: [], recipes: [] };
  }

  const orClauses = [];
  const params = [];

  if (allergies.length > 0) {
    allergies.forEach((a) => {
      orClauses.push('(JSON_CONTAINS(i.allergen_tags, JSON_QUOTE(?)) OR LOWER(i.name) LIKE LOWER(?))');
      params.push(a, `%${a}%`);
    });
  }

  if (restrictions.length > 0) {
    restrictions.forEach((r) => {
      orClauses.push('(JSON_CONTAINS(i.restriction_tags, JSON_QUOTE(?)) OR LOWER(i.name) LIKE LOWER(?))');
      params.push(r, `%${r}%`);
    });
  }

  params.push(limit);

  const [rows] = await pool.query(
    `SELECT r.id, r.name, r.category, r.dietary_type, GROUP_CONCAT(DISTINCT i.name SEPARATOR ', ') AS conflicting_ingredients
     FROM recipes r
     JOIN recipe_ingredients ri ON ri.recipe_id = r.id
     JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE r.is_active = TRUE AND (${orClauses.join(' OR ')})
     GROUP BY r.id, r.name, r.category, r.dietary_type
     LIMIT ?`,
    params
  );

  return {
    hasSavedAllergies: true,
    allergies,
    restrictions,
    recipes: rows,
  };
};

module.exports = {
  getPersonalizedRecipeSuggestions,
  findRecipesByAvailableIngredients,
  checkRecipeAllergySafety,
  getSafeSubstitutionsForIngredient,
  findSpecificRecipeWithDetails,
  getRecipeDetailsWithSafety,
  findRecipesToAvoidForProfile,
  cleanList,
  safeJson,
};
