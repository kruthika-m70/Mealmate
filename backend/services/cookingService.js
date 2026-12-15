/**
 * cookingService.js
 * Day 5 – Hybrid Smart Cooking Assistant
 *
 * Implements rule-based culinary services:
 * - Recipe preparation guidance and method mapping
 * - Ingredient substitution engine with allergy and restriction filtering
 * - Method explanations and tailored healthy recommendations
 * - Persistent chat message management in MySQL
 */
'use strict';

const { pool } = require('../config/db');
const recipeModel = require('../models/recipeModel');
const profileModel = require('../models/profileModel');
const { SUBSTITUTIONS } = require('../data/substitutions');
const { COOKING_METHODS } = require('../data/cookingMethods');
const { getTailoredRecommendations } = require('../data/healthyTips');

/**
 * Maps recipe categories and titles to recommended core cooking methods.
 */
const getRecommendedMethodsForRecipe = (recipe) => {
  if (!recipe) return [COOKING_METHODS[0], COOKING_METHODS[5]]; // Steaming & Sautéing default

  const name = (recipe.name || '').toLowerCase();
  const desc = (recipe.description || '').toLowerCase();
  const cat = (recipe.category || '').toLowerCase();

  const matched = [];

  if (name.includes('idli') || name.includes('steam') || desc.includes('steam')) {
    matched.push(COOKING_METHODS.find((m) => m.id === 'steaming'));
  }
  if (name.includes('dosa') || name.includes('poha') || name.includes('upma') || name.includes('bhurji') || name.includes('omelette')) {
    matched.push(COOKING_METHODS.find((m) => m.id === 'sauteing'));
  }
  if (name.includes('rice') || name.includes('dal') || name.includes('khichdi') || name.includes('soup') || cat === 'lunch') {
    matched.push(COOKING_METHODS.find((m) => m.id === 'boiling'));
    matched.push(COOKING_METHODS.find((m) => m.id === 'steaming'));
  }
  if (name.includes('roast') || name.includes('chana') || name.includes('nuts')) {
    matched.push(COOKING_METHODS.find((m) => m.id === 'roasting'));
  }
  if (name.includes('grill') || desc.includes('grill')) {
    matched.push(COOKING_METHODS.find((m) => m.id === 'grilling'));
  }
  if (name.includes('fried') || name.includes('stir-fry')) {
    matched.push(COOKING_METHODS.find((m) => m.id === 'stir-frying'));
  }

  // Deduplicate and ensure at least 2 methods
  const unique = Array.from(new Set(matched.filter(Boolean)));
  if (unique.length === 0) {
    unique.push(COOKING_METHODS[1], COOKING_METHODS[5]); // Boiling & Sautéing
  }
  return unique;
};

/**
 * Generates structured ingredient prep advice (e.g. washing, soaking, dicing, room temp).
 */
const generateIngredientPrepGuidance = (ingredients = []) => {
  const guidance = [];

  ingredients.forEach((ing) => {
    const name = (ing.name || '').toLowerCase();
    if (name.includes('dal') || name.includes('lentil')) {
      guidance.push(`Wash ${ing.name} in cold water 2-3 times until clear, then soak for 20-30 minutes for faster, even cooking.`);
    } else if (name.includes('rice')) {
      guidance.push(`Gently rinse ${ing.name} to remove excess surface starch without breaking the grains; drain thoroughly.`);
    } else if (name.includes('carrot') || name.includes('capsicum') || name.includes('onion') || name.includes('vegetable')) {
      guidance.push(`Dice ${ing.name} into uniform, bite-sized pieces to ensure consistent heat penetration and cooking time.`);
    } else if (name.includes('paneer') || name.includes('tofu')) {
      guidance.push(`Pat ${ing.name} dry with a paper towel and keep at room temperature for 10 minutes before cooking.`);
    } else if (name.includes('egg')) {
      guidance.push(`Bring eggs to room temperature before cracking to ensure gentle, fluffy cooking.`);
    } else if (name.includes('sprouts')) {
      guidance.push(`Rinse sprouts in fresh water; optionally blanch in hot water for 2 minutes for sensitive digestion.`);
    }
  });

  if (guidance.length === 0) {
    guidance.push('Rinse all fresh ingredients under clean running water, pat dry, and measure quantities beforehand.');
  }

  // Deduplicate guidance
  return Array.from(new Set(guidance)).slice(0, 4);
};

/**
 * Retrieves comprehensive preparation guidance for a recipe.
 */
const getRecipeGuidance = async (recipeId, userId = null) => {
  const recipe = await recipeModel.getRecipeById(recipeId, userId);
  if (!recipe) return null;

  let profile = null;
  if (userId) {
    profile = await profileModel.getProfileByUserId(userId);
  }

  const recommendedMethods = getRecommendedMethodsForRecipe(recipe);
  const ingredientPrep = generateIngredientPrepGuidance(recipe.ingredients || []);
  const healthyRecommendations = getTailoredRecommendations(recipe, profile);

  return {
    recipe_id: recipe.id,
    recipe_name: recipe.name,
    category: recipe.category,
    dietary_type: recipe.dietary_type,
    image_url: recipe.image_url,
    preparation_time: recipe.preparation_time,
    cooking_time: recipe.cooking_time || 15,
    total_time: (recipe.preparation_time || 0) + (recipe.cooking_time || 15),
    servings: recipe.servings,
    instructions: recipe.instructions || [],
    ingredient_prep_guidance: ingredientPrep,
    recommended_methods: recommendedMethods,
    healthy_recommendations: healthyRecommendations,
    cooking_tips: recipe.cooking_tips || [],
    allergens: recipe.allergens || [],
    user_warnings: recipe.user_allergen_warnings || [],
  };
};

/**
 * Matches and filters ingredient substitutions against the user's profile allergies and restrictions.
 */
const getSubstitutions = async ({ ingredient_name = null, recipe_id = null, userId = null }) => {
  let profile = null;
  if (userId) {
    profile = await profileModel.getProfileByUserId(userId);
  }

  const userAllergies = (profile?.food_allergies || []).map((a) => a.toLowerCase());
  const userRestrictions = (profile?.food_restrictions || []).map((r) => r.toLowerCase());
  const userDiet = profile?.dietary_preference || null;

  // Function to filter a single alternative against user constraints
  const checkCompatibility = (alt) => {
    // 1. Dietary Preference Check
    if (userDiet === 'Vegan') {
      if (alt.dietary_tags && !alt.dietary_tags.includes('Vegan')) {
        return { compatible: false, reason: 'Contains animal by-products (not Vegan).' };
      }
    } else if (userDiet === 'Vegetarian') {
      if (alt.dietary_tags && !alt.dietary_tags.includes('Vegetarian')) {
        return { compatible: false, reason: 'Non-vegetarian ingredient.' };
      }
    }

    // 2. Allergen Check (PRIORITY RULE)
    const altAllergens = (alt.allergen_tags || []).map((a) => a.toLowerCase());
    for (const allergy of userAllergies) {
      if (altAllergens.some((a) => a.includes(allergy) || allergy.includes(a))) {
        return { compatible: false, reason: `Conflicts with your saved profile allergy: ${allergy}.` };
      }
      if (alt.name.toLowerCase().includes(allergy)) {
        return { compatible: false, reason: `Contains allergen: ${allergy}.` };
      }
    }

    // 3. Restriction Check
    const altRestrictions = (alt.restriction_tags || []).map((r) => r.toLowerCase());
    for (const restriction of userRestrictions) {
      if (altRestrictions.some((r) => r.includes(restriction) || restriction.includes(r))) {
        return { compatible: false, reason: `Conflicts with restriction: ${restriction}.` };
      }
    }

    return { compatible: true, reason: 'Compatible with your profile.' };
  };

  let targetEntries = [];

  if (ingredient_name) {
    const query = ingredient_name.toLowerCase().trim();
    const match = SUBSTITUTIONS.find(
      (s) => s.ingredient.toLowerCase() === query || s.aliases.some((a) => a.toLowerCase().includes(query) || query.includes(a))
    );
    if (match) {
      targetEntries.push(match);
    }
  } else if (recipe_id) {
    const recipe = await recipeModel.getRecipeById(recipe_id);
    if (recipe && Array.isArray(recipe.ingredients)) {
      recipe.ingredients.forEach((ing) => {
        const ingName = (ing.name || '').toLowerCase();
        const found = SUBSTITUTIONS.find(
          (s) => s.ingredient.toLowerCase() === ingName || s.aliases.some((a) => ingName.includes(a.toLowerCase()))
        );
        if (found && !targetEntries.some((e) => e.ingredient === found.ingredient)) {
          targetEntries.push(found);
        }
      });
    }
  }

  // If still empty and no specific ingredient, return all common substitutions
  if (targetEntries.length === 0 && !ingredient_name) {
    targetEntries = SUBSTITUTIONS.slice(0, 6);
  }

  const results = targetEntries.map((entry) => {
    const processedAlternatives = entry.alternatives.map((alt) => {
      const { compatible, reason } = checkCompatibility(alt);
      return {
        ...alt,
        is_safe: compatible,
        safety_status: compatible ? 'Safe & Recommended' : 'Not Recommended (Profile Conflict)',
        safety_reason: reason,
      };
    });

    // Sort safe ones first
    const safeOptions = processedAlternatives.filter((a) => a.is_safe);
    const conflictingOptions = processedAlternatives.filter((a) => !a.is_safe);

    return {
      ingredient: entry.ingredient,
      total_alternatives_count: entry.alternatives.length,
      safe_alternatives_count: safeOptions.length,
      has_safe_options: safeOptions.length > 0,
      alternatives: [...safeOptions, ...conflictingOptions],
      status_message:
        safeOptions.length > 0
          ? `${safeOptions.length} compatible alternative${safeOptions.length > 1 ? 's' : ''} available.`
          : 'All predefined alternatives conflict with your known allergies or dietary preferences.',
    };
  });

  return results;
};

/**
 * Saves a chat interaction to the cooking_chat_messages table.
 */
const saveChatMessage = async (userId, recipeId, role, message) => {
  if (!userId || !message) return null;
  const query = `
    INSERT INTO cooking_chat_messages (user_id, recipe_id, role, message)
    VALUES (?, ?, ?, ?)
  `;
  const [result] = await pool.execute(query, [userId, recipeId || null, role, message]);
  return result.insertId;
};

/**
 * Retrieves chat history for a specific user and recipe.
 */
const getChatHistory = async (userId, recipeId = null, limit = 20) => {
  if (!userId) return [];
  let query = `
    SELECT id, user_id, recipe_id, role, message, created_at
    FROM cooking_chat_messages
    WHERE user_id = ?
  `;
  const values = [userId];

  if (recipeId) {
    query += ` AND (recipe_id = ? OR recipe_id IS NULL)`;
    values.push(recipeId);
  }

  query += ` ORDER BY created_at ASC LIMIT ?`;
  values.push(limit);

  const [rows] = await pool.execute(query, values);
  return rows;
};

module.exports = {
  getRecipeGuidance,
  getSubstitutions,
  getCookingMethods: () => COOKING_METHODS,
  getHealthyTips: (recipeId, userId) => getRecipeGuidance(recipeId, userId).then((g) => g?.healthy_recommendations || []),
  saveChatMessage,
  getChatHistory,
};
