/**
 * smartAssistantService.js
 * MealMate Smart Nutrition Assistant – Central Orchestrator
 *
 * Integrates all 9 MealMate Modules (A–I) using actual MySQL database tables:
 * - Module A: Personalized Food Recommendations
 * - Module B: Nutrition Information & Recipe Comparisons
 * - Module C: Smart Meal Planner (Preview before Save)
 * - Module D: Ingredient-Based Recipe Finder
 * - Module E: Food Allergy & Dietary Safety Assistant
 * - Module F: Smart Food Budget Assistant
 * - Module G: Grocery List Assistant (Preview before Add/Remove)
 * - Module H: Nutrition & Wellness Tips Assistant
 * - Module I: Personalized Progress Summary
 */
'use strict';

const { pool } = require('../config/db');
const profileModel = require('../models/profileModel');
const mealPlanModel = require('../models/mealPlanModel');
const groceryModel = require('../models/groceryModel');
const aiService = require('./aiService');
const nutritionService = require('./nutritionService');
const recipeAssistantService = require('./recipeAssistantService');

// ─── User Context Loader ─────────────────────────────────────────────────────

const loadUserContext = async (userId) => {
  if (!userId) {
    return { isAuthenticated: false, userId: null, profile: null };
  }

  const [profile, [nutRows], [hgRows], [budgets]] = await Promise.all([
    profileModel.getProfileByUserId(userId),
    pool.query(`SELECT * FROM nutrition_goals WHERE user_id = ? LIMIT 1`, [userId]),
    pool.query(`SELECT * FROM health_goals WHERE user_id = ? LIMIT 1`, [userId]),
    pool.query(`SELECT * FROM food_budgets WHERE user_id = ? ORDER BY updated_at DESC`, [userId]),
  ]);

  const nutGoal = nutRows?.[0] || null;
  const healthGoal = hgRows?.[0] || null;
  const calorieTarget = nutGoal?.calories_target || healthGoal?.custom_calorie_target || null;

  return {
    isAuthenticated: true,
    userId,
    profile: profile || null,
    nutritionGoals: nutGoal,
    healthGoals: healthGoal,
    calorieTarget,
    budgets: budgets || [],
  };
};

// ─── Conversation Persistence ────────────────────────────────────────────────

const getOrCreateConversation = async (userId, conversationId = null, language = 'en') => {
  if (!userId) return null;

  if (conversationId) {
    const [rows] = await pool.query(
      `SELECT id, user_id, title, language FROM assistant_conversations WHERE id = ? AND user_id = ? LIMIT 1`,
      [conversationId, userId]
    );
    if (rows.length > 0) return rows[0];
  }

  // Reuse latest conversation if one exists, else create a new one
  const [existing] = await pool.query(
    `SELECT id, user_id, title, language FROM assistant_conversations WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1`,
    [userId]
  );
  if (existing.length > 0) return existing[0];

  const [res] = await pool.query(
    `INSERT INTO assistant_conversations (user_id, title, language) VALUES (?, 'Smart Nutrition Chat', ?)`,
    [userId, language || 'en']
  );
  return { id: res.insertId, user_id: userId, title: 'Smart Nutrition Chat', language: language || 'en' };
};

const saveMessage = async (conversationId, sender, message, intent = null, metadata = null) => {
  if (!conversationId) return null;
  const [res] = await pool.query(
    `INSERT INTO assistant_messages (conversation_id, sender, message, intent, metadata) VALUES (?, ?, ?, ?, ?)`,
    [conversationId, sender, message, intent, metadata ? JSON.stringify(metadata) : null]
  );
  await pool.query(`UPDATE assistant_conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [conversationId]);
  return res.insertId;
};

const getConversationHistory = async (userId, conversationId = null, limit = 50) => {
  if (!userId) return { conversation: null, messages: [] };

  let conv = null;
  if (conversationId) {
    const [rows] = await pool.query(
      `SELECT id, title, language, created_at, updated_at FROM assistant_conversations WHERE id = ? AND user_id = ? LIMIT 1`,
      [conversationId, userId]
    );
    conv = rows[0] || null;
  } else {
    const [rows] = await pool.query(
      `SELECT id, title, language, created_at, updated_at FROM assistant_conversations WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1`,
      [userId]
    );
    conv = rows[0] || null;
  }

  if (!conv) return { conversation: null, messages: [] };

  const [msgs] = await pool.query(
    `SELECT id, sender, message, intent, metadata, created_at
     FROM assistant_messages
     WHERE conversation_id = ?
     ORDER BY created_at ASC, id ASC
     LIMIT ?`,
    [conv.id, limit]
  );

  const formatted = msgs.map((m) => {
    let meta = null;
    if (m.metadata) {
      try {
        meta = typeof m.metadata === 'string' ? JSON.parse(m.metadata) : m.metadata;
      } catch {
        meta = null;
      }
    }
    return {
      id: m.id,
      sender: m.sender,
      message: m.message,
      intent: m.intent,
      metadata: meta,
      created_at: m.created_at,
    };
  });

  return { conversation: conv, messages: formatted };
};

const clearConversationHistory = async (userId, conversationId = null) => {
  if (!userId) return false;
  if (conversationId) {
    const [res] = await pool.query(
      `DELETE FROM assistant_conversations WHERE id = ? AND user_id = ?`,
      [conversationId, userId]
    );
    return res.affectedRows > 0;
  }
  const [res] = await pool.query(`DELETE FROM assistant_conversations WHERE user_id = ?`, [userId]);
  return res.affectedRows > 0;
};

// ─── Helper Parsers ──────────────────────────────────────────────────────────

const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};

const parseRequestedLimit = (msg, defaultLimit = 4) => {
  const digitMatch = msg.match(/\b(\d{1,2})\b/);
  if (digitMatch) {
    const n = parseInt(digitMatch[1], 10);
    if (n >= 1 && n <= 12) return n;
  }
  const words = msg.toLowerCase().split(/\s+/);
  for (const w of words) {
    if (NUMBER_WORDS[w]) return NUMBER_WORDS[w];
  }
  return defaultLimit;
};

const getLastAssistantContext = (recentHistory = []) => {
  for (let i = recentHistory.length - 1; i >= 0; i--) {
    const m = recentHistory[i];
    if (m.sender === 'assistant' && m.metadata) {
      return m.metadata.contextState || {};
    }
  }
  return {};
};

const isGeneralRecommendationPhrase = (phrase) => {
  const p = String(phrase || '').toLowerCase().trim();
  return (
    !p ||
    /^(some|healthy|good|best|quick|easy|light|high[- ]protein|low[- ]calorie|vegetarian|non[- ]vegetarian|vegan|eggetarian|breakfast|lunch|dinner|snacks?|meals?|dishes?|food|options?)/.test(p) ||
    /\brecipes?\b/.test(p) ||
    /\bwithout\b/.test(p) ||
    /\bfor (weight|muscle|fitness|today|breakfast|lunch|dinner)\b/.test(p)
  );
};

const extractSpecificRecipeName = (msg) => {
  const trimmed = msg.trim().replace(/[?.!]+$/g, '').trim();

  // Pattern 1: "Provide me the recipe of masala dosa" / "Give me recipe for vegetable pulao"
  const m1 = trimmed.match(/(?:provide|give|show|tell|get|find|share)?\s*(?:me\s+)?(?:the\s+)?recipe\s+(?:of|for)\s+(.+)/i);
  if (m1 && m1[1] && !isGeneralRecommendationPhrase(m1[1])) {
    return m1[1].trim();
  }

  // Pattern 2: "How do I prepare paneer butter masala" / "How to make idli"
  const m2 = trimmed.match(/how\s+(?:do\s+i|can\s+i|to)\s+(?:prepare|make|cook)\s+(.+)/i);
  if (m2 && m2[1] && !isGeneralRecommendationPhrase(m2[1])) {
    return m2[1].trim();
  }

  // Pattern 3: "I want to make idli"
  const m3 = trimmed.match(/i\s+want\s+to\s+(?:make|cook|prepare)\s+(.+)/i);
  if (m3 && m3[1] && !isGeneralRecommendationPhrase(m3[1])) {
    return m3[1].trim();
  }

  // Pattern 4: "Give me masala dosa recipe"
  const m4 = trimmed.match(/(?:provide|give|show|get|find)\s+me\s+(?:a\s+|the\s+)?(.+?)\s+recipe$/i);
  if (m4 && m4[1] && !isGeneralRecommendationPhrase(m4[1])) {
    return m4[1].trim();
  }

  // Pattern 5: "Show me vegetable pulao"
  const m5 = trimmed.match(/^show\s+me\s+(?:the\s+)?(.+)$/i);
  if (m5 && m5[1] && !isGeneralRecommendationPhrase(m5[1])) {
    return m5[1].trim();
  }

  return null;
};

// ─── Intent & Entity Detection ───────────────────────────────────────────────

const detectIntent = (msg, recentHistory = []) => {
  const q = msg.toLowerCase().trim();
  const lastCtx = getLastAssistantContext(recentHistory);

  // Follow-up: user confirms suggested alternatives after a missing-recipe prompt
  if (
    lastCtx.pendingSuggestion &&
    /^(yes|yeah|yep|sure|ok|okay|please|yes please|show me|go ahead|suggest them)$/i.test(q.replace(/[!.?]/g, ''))
  ) {
    return 'follow_up_confirm_alternatives';
  }

  // Follow-up: "Give me more like this"
  if (q.includes('more like this') || q.includes('similar recipes') || q.includes('similar to this')) {
    return 'follow_up_more_like_this';
  }

  // Module I: Progress Summary
  if (
    q.includes('progress') ||
    q.includes('summarize my nutrition') ||
    q.includes('nutrition today') ||
    q.includes('meeting my calorie') ||
    q.includes('how much protein did i consume') ||
    q.includes('weekly meal plan summary') ||
    (q.includes('summary') && (q.includes('today') || q.includes('week') || q.includes('grocery') || q.includes('budget')))
  ) {
    return 'progress_summary';
  }

  // Module B: Compare two recipes
  if (q.includes('compare') || q.includes(' vs ') || q.includes('versus')) {
    return 'recipe_comparison';
  }

  // Module G: Grocery List Assistant (check before meal_plan_generate)
  if (
    q.includes('grocery') ||
    q.includes('groceries') ||
    q.includes('shopping list') ||
    q.includes('pending items') ||
    q.includes('missing ingredients') ||
    (q.includes('add') && q.includes('list')) ||
    (q.includes('remove') && q.includes('list'))
  ) {
    return 'grocery_assistant';
  }

  // Module C: Smart Meal Planner
  if (
    q.includes('meal plan') ||
    q.includes('plan my meals') ||
    q.includes('generate today') ||
    q.includes('weekly plan') ||
    (q.includes('breakfast') && q.includes('lunch') && q.includes('dinner'))
  ) {
    return 'meal_plan_generate';
  }

  // Module E: Allergy & Dietary Safety Check (including "without peanuts", "vegan recipes")
  if (
    q.includes('suitable for me') ||
    q.includes('safe for me') ||
    q.includes('allerg') ||
    q.includes('without ') ||
    q.includes('-free') ||
    q.includes('dairy free') ||
    q.includes('peanut free') ||
    q.includes('contain peanut') ||
    q.includes('contains peanut') ||
    q.includes('matches my dietary') ||
    /^(show|find|give)\s+(me\s+)?vegan\s+recipes/.test(q)
  ) {
    return 'allergy_safety_check';
  }

  // Module F: Smart Food Budget
  if (
    q.includes('budget') ||
    q.includes('₹') ||
    /\brs\.?\s*\d+/.test(q) ||
    q.includes('rupees') ||
    q.includes('cheap') ||
    q.includes('affordable') ||
    q.includes('expenses') ||
    q.includes('cost')
  ) {
    return 'budget_assistant';
  }

  // Module D: Ingredient-Based Recipe Finder
  if (
    q.includes('i have ') ||
    q.includes('using ') ||
    q.includes('ingredients') ||
    q.includes('alternative for') ||
    q.includes('substitute for') ||
    q.includes('what can i cook')
  ) {
    return 'ingredient_finder';
  }

  // Module B: Nutrition Info
  if (
    q.includes('calories in') ||
    q.includes('how many calories') ||
    q.includes('how much protein') ||
    q.includes('rich in fiber') ||
    q.includes('nutrition') ||
    q.includes('carbohydrates') ||
    q.includes('macros')
  ) {
    return 'nutrition_info';
  }

  // Module A (Specific): Specific Recipe Request (MUST run before generic recommendations!)
  if (extractSpecificRecipeName(msg) !== null) {
    return 'specific_recipe_request';
  }

  // Module H: Wellness & Health Tips
  if (
    q.includes('tip') ||
    q.includes('balanced diet') ||
    q.includes('hydration') ||
    q.includes('water') ||
    q.includes('why fiber') ||
    q.includes('wellness') ||
    q.includes('health advice')
  ) {
    return 'wellness_tips';
  }

  // Module A (General): Personalized Food Recommendations
  if (
    q.includes('recommend') ||
    q.includes('suggest') ||
    q.includes('what should i eat') ||
    q.includes('breakfast') ||
    q.includes('lunch') ||
    q.includes('dinner') ||
    q.includes('snack') ||
    q.includes('high-protein') ||
    q.includes('high protein') ||
    q.includes('vegan') ||
    q.includes('vegetarian') ||
    q.includes('eggetarian') ||
    q.includes('recipe')
  ) {
    return 'personalized_recommendations';
  }

  return 'general';
};

const extractIngredientsFromQuery = (msg) => {
  let cleaned = msg
    .toLowerCase()
    .replace(/what can i cook( with)?/gi, '')
    .replace(/i have( only)?/gi, '')
    .replace(/suggest a recipe using/gi, '')
    .replace(/find recipes? (using|with)/gi, '')
    .replace(/available ingredients?/gi, '')
    .replace(/\band\b/gi, ',')
    .replace(/[?.!]/g, '');

  const parts = cleaned
    .split(',')
    .map((p) => p.trim())
    .filter((p) => p.length >= 2 && p.length <= 35 && !/^\d+\s*ingredients?$/.test(p));

  return parts;
};

const extractComparisonTerms = (msg) => {
  const vsMatch = msg.match(/compare\s+(.+?)\s+(?:and|vs|versus|with)\s+(.+?)(?:[?.!]|$)/i)
    || msg.match(/(.+?)\s+(?:vs|versus)\s+(.+?)(?:[?.!]|$)/i);
  if (vsMatch) {
    return [vsMatch[1].trim(), vsMatch[2].trim()];
  }
  return null;
};

const extractRecipeQuery = (msg) => {
  return msg
    .replace(/how many calories (are )?in/gi, '')
    .replace(/how much protein (does|is in)/gi, '')
    .replace(/(does|is) (this recipe )?contain(s)?/gi, '')
    .replace(/is (.+?) suitable for me/gi, '$1')
    .replace(/is (.+?) rich in fiber/gi, '$1')
    .replace(/check whether (.+?) matches/gi, '$1')
    .replace(/nutrition (of|for|in)/gi, '')
    .replace(/contain(s)?\s+\w+/gi, '')
    .replace(/[?.!]/g, '')
    .trim();
};

// ─── Module Handlers ─────────────────────────────────────────────────────────

const handleModuleQuery = async (intent, userMessage, userContext, recentHistory = []) => {
  const q = userMessage.toLowerCase();
  const { isAuthenticated, userId, profile, calorieTarget, budgets } = userContext;
  const lastCtx = getLastAssistantContext(recentHistory);

  // 0A. FOLLOW-UP: Confirm alternatives for a missing recipe
  if (intent === 'follow_up_confirm_alternatives' && lastCtx.pendingSuggestion) {
    const similar = lastCtx.pendingSuggestion.similarRecipes || [];
    if (similar.length > 0) {
      return {
        intent,
        moduleData: { similarRecipes: similar },
        cards: { recipes: similar },
        fallbackText: `Here are ${similar.length} similar MealMate recipes you can try:`,
      };
    }
  }

  // 0B. FOLLOW-UP: "Give me more like this"
  if (intent === 'follow_up_more_like_this') {
    const similar = await recipeAssistantService.getPersonalizedRecipeSuggestions({
      profile: isAuthenticated ? profile : null,
      category: lastCtx.lastCategory || null,
      dietaryType: lastCtx.lastDietaryType || null,
      limit: 4,
    });
    const filtered = lastCtx.lastRecipeId ? similar.filter((r) => r.id !== lastCtx.lastRecipeId) : similar;
    return {
      intent,
      moduleData: { recipes: filtered },
      cards: { recipes: filtered },
      fallbackText: filtered.length > 0
        ? `Here are more ${lastCtx.lastDietaryType || ''} ${lastCtx.lastCategory || ''} recipes similar to **${lastCtx.lastRecipeName || 'your last recipe'}**:`
        : 'No additional similar recipes were found in that category.',
    };
  }

  // 0C. MODULE A (Specific): Specific Recipe Request
  if (intent === 'specific_recipe_request') {
    const dishQuery = extractSpecificRecipeName(userMessage);
    const lookup = await recipeAssistantService.findSpecificRecipeWithDetails(
      dishQuery,
      userId,
      isAuthenticated ? profile : null
    );

    if (!lookup.found) {
      const prefLabel = isAuthenticated && profile?.dietary_preference
        ? profile.dietary_preference.toLowerCase()
        : 'vegetarian';
      return {
        intent,
        moduleData: { found: false, requestedDish: dishQuery, similarCount: lookup.similarRecipes?.length || 0 },
        cards: {},
        contextState: {
          pendingSuggestion: lookup.similarRecipes?.length > 0
            ? { dishQuery, similarRecipes: lookup.similarRecipes }
            : null,
        },
        fallbackText: `I couldn't find **${dishQuery}** in the current MealMate recipe database. Would you like me to suggest similar ${prefLabel} recipes?`,
      };
    }

    const r = lookup.recipe;
    const ingLines = (r.ingredients || []).length > 0
      ? r.ingredients.map((i) => `• ${i.name}${i.quantity ? ` — ${i.quantity}` : ''}${i.unit ? ` ${i.unit}` : ''}`).join('\n')
      : '• Ingredient list not available in database.';
    const stepLines = (r.instructions || []).length > 0
      ? r.instructions.map((step, idx) => `${idx + 1}. ${step}`).join('\n')
      : 'Instructions not available.';

    const warningNote = lookup.safetyWarnings.length > 0
      ? `\n\n⚠️ **Safety Note:** ${lookup.safetyWarnings.join(' ')}`
      : '';

    return {
      intent,
      moduleData: {
        found: true,
        recipe: {
          id: r.id,
          name: r.name,
          category: r.category,
          dietary_type: r.dietary_type,
          calories: r.calories,
          protein: r.protein,
          carbohydrates: r.carbohydrates,
          fat: r.fat,
          fiber: r.fiber,
          preparation_time: r.preparation_time,
          cooking_time: r.cooking_time,
          servings: r.servings,
          ingredients: r.ingredients,
          instructions: r.instructions,
        },
        safetyWarnings: lookup.safetyWarnings,
      },
      cards: {
        recipeDetail: {
          ...r,
          safetyWarnings: lookup.safetyWarnings,
        },
      },
      contextState: {
        lastRecipeId: r.id,
        lastRecipeName: r.name,
        lastCategory: r.category,
        lastDietaryType: r.dietary_type,
      },
      fallbackText:
        `Here is the MealMate recipe for **${r.name}** (${r.category} • ${r.dietary_type}):\n\n` +
        `**Ingredients:**\n${ingLines}\n\n` +
        `**Preparation Instructions:**\n${stepLines}` +
        warningNote,
    };
  }

  // 1. MODULE A (General): Personalized Food Recommendations
  if (intent === 'personalized_recommendations') {
    let category = null;
    if (q.includes('breakfast')) category = 'Breakfast';
    else if (q.includes('lunch')) category = 'Lunch';
    else if (q.includes('dinner')) category = 'Dinner';
    else if (q.includes('snack')) category = 'Snacks';

    let dietaryType = null;
    if (q.includes('non-vegetarian') || q.includes('non vegetarian') || q.includes('non-veg') || q.includes('non veg')) {
      dietaryType = 'Non-Vegetarian';
    } else if (q.includes('vegan')) {
      dietaryType = 'Vegan';
    } else if (q.includes('vegetarian') || q.includes('veg ')) {
      dietaryType = 'Vegetarian';
    } else if (q.includes('eggetarian')) {
      dietaryType = 'Eggetarian';
    }

    const highProtein = q.includes('high-protein') || q.includes('high protein') || q.includes('protein');
    const calMatch = q.match(/under\s+(\d+)\s*(?:kcal|calories|cal)/i);
    const maxCalories = calMatch ? Number(calMatch[1]) : null;
    const requestedLimit = parseRequestedLimit(userMessage, 4);

    // Respect user profile dietary preference unless overridden appropriately;
    // Note: if profile is Vegetarian/Vegan, never return Non-Vegetarian even if asked generically
    let effectiveProfile = isAuthenticated ? profile : null;
    const recipes = await recipeAssistantService.getPersonalizedRecipeSuggestions({
      profile: effectiveProfile,
      category,
      dietaryType,
      highProtein,
      maxCalories,
      limit: requestedLimit,
    });

    const dietLabel = dietaryType || (isAuthenticated && profile?.dietary_preference) || 'Balanced';
    const fallbackText = recipes.length > 0
      ? `Here are ${recipes.length} ${dietLabel}${category ? ` ${category}` : ''} recipe suggestions from MealMate${isAuthenticated ? ' tailored to your profile and allergy settings' : ''}:`
      : 'No active recipes matched all of those exact filters. Try relaxing your calorie or category constraints.';

    return {
      intent,
      moduleData: { category, dietaryType: dietLabel, highProtein, recipes },
      cards: { recipes },
      contextState: recipes[0]
        ? { lastRecipeId: recipes[0].id, lastRecipeName: recipes[0].name, lastCategory: recipes[0].category, lastDietaryType: recipes[0].dietary_type }
        : {},
      fallbackText,
    };
  }

  // 2. MODULE B: Recipe Comparison
  if (intent === 'recipe_comparison') {
    const terms = extractComparisonTerms(userMessage);
    if (!terms) {
      return {
        intent,
        moduleData: { error: 'Missing two recipe names to compare' },
        cards: {},
        fallbackText: 'Please specify two recipes to compare — for example: *"Compare Masala Oats and Poha"* or *"Paneer Bhurji vs Moong Dal Chilla"*.',
      };
    }

    const comparison = await nutritionService.compareTwoRecipes(terms[0], terms[1]);
    if (!comparison.found) {
      return {
        intent,
        moduleData: comparison,
        cards: {},
        fallbackText: `I couldn't find exact recipe records for: **${comparison.missing.join(', ')}** in MealMate's database. Please check the recipe names and try again.`,
      };
    }

    const fallbackText = `Here is the exact database comparison between **${comparison.recipeA.name}** and **${comparison.recipeB.name}**:`;
    return {
      intent,
      moduleData: comparison,
      cards: { comparison },
      fallbackText,
    };
  }

  // 3. MODULE B: Nutrition Information
  if (intent === 'nutrition_info') {
    const isRefToLast = q.includes('this recipe') || q.includes('this dish') || q.includes('it');
    let searchTerm = isRefToLast && lastCtx.lastRecipeName
      ? lastCtx.lastRecipeName
      : extractRecipeQuery(userMessage);

    const isGeneralMacroQuestion = !searchTerm || /^(nutrition|carbohydrates|protein|fats|fiber|macros|my nutrition)$/i.test(searchTerm);
    const matches = !isGeneralMacroQuestion ? await nutritionService.findRecipesByQuery(searchTerm, 2) : [];

    if (matches.length > 0) {
      const nutrition = nutritionService.formatNutritionSummary(matches[0]);
      return {
        intent,
        moduleData: { nutrition },
        cards: { nutrition },
        contextState: {
          lastRecipeId: nutrition.recipe_id,
          lastRecipeName: nutrition.name,
          lastCategory: nutrition.category,
          lastDietaryType: nutrition.dietary_type,
        },
        fallbackText: `Here is the verified nutritional breakdown for **${nutrition.name}** (per serving, ${nutrition.servings} serving(s) total):`,
      };
    }

    if (!isGeneralMacroQuestion) {
      const prefLabel = isAuthenticated && profile?.dietary_preference
        ? profile.dietary_preference.toLowerCase()
        : 'vegetarian';
      const tokens = searchTerm.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
      const anchor = tokens[tokens.length - 1] || searchTerm;
      const similar = await recipeAssistantService.getPersonalizedRecipeSuggestions({
        profile: isAuthenticated ? profile : null,
        dietaryType: !profile?.dietary_preference ? 'Vegetarian' : null,
        searchKeyword: anchor,
        limit: 4,
      });
      return {
        intent,
        moduleData: { found: false, requestedDish: searchTerm },
        cards: {},
        contextState: {
          pendingSuggestion: similar.length > 0 ? { dishQuery: searchTerm, similarRecipes: similar } : null,
        },
        fallbackText: `I couldn't find **${searchTerm}** in the current MealMate recipe database. Would you like me to suggest similar ${prefLabel} recipes?`,
      };
    }

    // General educational nutrition explanation
    return {
      intent,
      moduleData: { topic: 'macronutrients_education' },
      cards: {},
      fallbackText:
        `Here is a quick guide to the three core macronutrients:\n` +
        `• **Carbohydrates (4 kcal/g):** Your body's primary energy source (found in whole grains, millets, oats, fruits, and legumes).\n` +
        `• **Protein (4 kcal/g):** Essential for tissue repair, muscle maintenance, and satiety (found in dal, paneer, tofu, eggs, and lean meats).\n` +
        `• **Fats (9 kcal/g):** Crucial for hormone production, vitamin absorption, and brain health (prefer unsaturated fats from nuts, seeds, and cold-pressed oils).\n\n` +
        `To inspect a specific MealMate dish, ask *"How many calories are in Oats Porridge?"*`,
    };
  }

  // 4. MODULE C: Smart Meal Planner (Preview before Save!)
  if (intent === 'meal_plan_generate') {
    if (!isAuthenticated) {
      return {
        intent,
        moduleData: { requiresAuth: true },
        cards: {},
        fallbackText: 'Personalized meal plan generation and saving require an active MealMate account. Please log in to generate and save your tailored meal plan!',
      };
    }

    const isWeekly = q.includes('weekly') || q.includes('week');
    const generated = isWeekly
      ? await mealPlanModel.generateWeeklyPlan(userId)
      : await mealPlanModel.generateDailyPlan(userId);

    const dayCount = generated.days?.length || 1;
    const planPreview = {
      plan_type: generated.plan_type,
      plan_name: generated.plan_name || `${generated.plan_type} Smart Plan`,
      start_date: generated.start_date,
      end_date: generated.end_date,
      calorie_target: calorieTarget,
      days: generated.days,
      requiresConfirmation: true,
    };

    const firstDayMealsObj = generated.days?.[0]?.meals || {};
    const firstDayMealsList = Array.isArray(firstDayMealsObj)
      ? firstDayMealsObj.map((m) => ({
          meal_type: m.meal_type,
          name: m.recipe?.name,
          calories: m.recipe?.calories,
          protein: m.recipe?.protein,
        }))
      : Object.entries(firstDayMealsObj).map(([mealType, r]) => ({
          meal_type: mealType,
          name: r?.name,
          calories: r?.calories,
          protein: r?.protein,
        }));

    return {
      intent,
      moduleData: {
        plan_type: generated.plan_type,
        day_count: dayCount,
        calorie_target: calorieTarget,
        first_day_meals: firstDayMealsList,
      },
      cards: { mealPlanPreview: planPreview },
      fallbackText:
        `I have generated a **${generated.plan_type} Meal Plan** (${dayCount} day${dayCount > 1 ? 's' : ''}) tailored to your dietary preferences${calorieTarget ? ` and ~${calorieTarget} kcal target` : ''}.\n\n` +
        `Please review the preview below and click **Confirm & Save Meal Plan** if you would like me to save it to your Meal Planner.`,
    };
  }

  // 5. MODULE D: Ingredient-Based Recipe Finder
  if (intent === 'ingredient_finder') {
    if (q.includes('alternative for') || q.includes('substitute for')) {
      const sub = recipeAssistantService.getSafeSubstitutionsForIngredient(userMessage, isAuthenticated ? profile : null);
      if (sub && sub.alternatives.length > 0) {
        const lines = sub.alternatives
          .slice(0, 3)
          .map((a) => `• **${a.name}** (${a.ratio}) — ${a.health_benefit}`)
          .join('\n');
        return {
          intent,
          moduleData: { substitution: sub },
          cards: {},
          fallbackText: `Safe substitutions for **${sub.ingredient}**${isAuthenticated ? ' (filtered for your profile allergies)' : ''}:\n${lines}`,
        };
      }
    }

    const ingredients = extractIngredientsFromQuery(userMessage);
    if (ingredients.length === 0) {
      return {
        intent,
        moduleData: { emptyIngredients: true },
        cards: {},
        fallbackText: 'Tell me what ingredients you have — for example: *"I have rice, tomato and onion. What can I cook?"*',
      };
    }

    const matchedRecipes = await recipeAssistantService.findRecipesByAvailableIngredients(
      ingredients,
      isAuthenticated ? profile : null,
      4
    );

    if (matchedRecipes.length === 0) {
      return {
        intent,
        moduleData: { searchedIngredients: ingredients, recipes: [] },
        cards: {},
        fallbackText: `I couldn't find active recipes matching **${ingredients.join(', ')}** within your dietary and allergy filters. Try listing a few staple ingredients like rice, oats, paneer, or dal.`,
      };
    }

    return {
      intent,
      moduleData: { searchedIngredients: ingredients, recipes: matchedRecipes },
      cards: { recipes: matchedRecipes },
      fallbackText: `Found **${matchedRecipes.length}** recipes matching your ingredients (**${ingredients.join(', ')}**), ranked by ingredient match:`,
    };
  }

  // 6. MODULE E: Food Allergy & Dietary Safety Check
  if (intent === 'allergy_safety_check') {
    const withoutMatch = q.match(/without\s+([a-z\s]+?)(?:[?.!]|$)/i);
    if (withoutMatch && withoutMatch[1]) {
      const excludedItem = withoutMatch[1].trim();
      const requestedLimit = parseRequestedLimit(userMessage, 4);
      const recipes = await recipeAssistantService.getPersonalizedRecipeSuggestions({
        profile: isAuthenticated ? profile : null,
        extraExcludedAllergies: [excludedItem],
        limit: requestedLimit,
      });
      return {
        intent,
        moduleData: { excludedAllergen: excludedItem, recipes },
        cards: { recipes },
        fallbackText: recipes.length > 0
          ? `Here are ${recipes.length} MealMate recipes without **${excludedItem}**${isAuthenticated ? ' (also respecting your saved profile preferences and allergies)' : ''}:`
          : `No active recipes matched without **${excludedItem}** under your current dietary profile.`,
      };
    }

    if (q.includes('vegan recipes')) {
      const requestedLimit = parseRequestedLimit(userMessage, 4);
      const recipes = await recipeAssistantService.getPersonalizedRecipeSuggestions({
        profile: isAuthenticated ? profile : null,
        dietaryType: 'Vegan',
        limit: requestedLimit,
      });
      return {
        intent,
        moduleData: { dietaryType: 'Vegan', recipes },
        cards: { recipes },
        fallbackText: `Here are **${recipes.length} Vegan** recipes from MealMate${isAuthenticated ? ' (excluding your saved allergies)' : ''}:`,
      };
    }

    if (q.includes('dairy-free') || q.includes('dairy free')) {
      const sub = recipeAssistantService.getSafeSubstitutionsForIngredient('milk', isAuthenticated ? profile : null);
      return {
        intent,
        moduleData: { dairyFreeSubs: sub },
        cards: {},
        fallbackText:
          `Great dairy-free alternatives include **Unsweetened Almond Milk**, **Oat Milk**, **Soy Milk**, and **Coconut Milk / Tofu** instead of paneer.\n` +
          `Always verify ingredient labels for hidden dairy derivatives (casein, whey).`,
      };
    }

    const recipeQuery = extractRecipeQuery(userMessage);
    const allergenMatch = q.match(/contain\s+([a-z]+)/i);
    const specificAllergen = allergenMatch ? allergenMatch[1] : null;

    const safety = await recipeAssistantService.checkRecipeAllergySafety(
      recipeQuery || 'oats',
      isAuthenticated ? profile : null,
      specificAllergen
    );

    if (!safety.found) {
      return {
        intent,
        moduleData: safety,
        cards: {},
        fallbackText: `I couldn't locate a specific recipe matching "${recipeQuery}". Please include the exact recipe name (e.g., *"Is Masala Oats suitable for me?"*).`,
      };
    }

    let summaryMsg = '';
    if (safety.matchingConflicts.length > 0) {
      summaryMsg = `⚠️ **Allergy Warning for ${safety.recipe.name}:** Contains ${safety.matchingConflicts.map((c) => `${c.ingredient} (${c.allergen})`).join(', ')}.`;
    } else if (safety.dietaryConflict) {
      summaryMsg = `⚠️ **Dietary Mismatch for ${safety.recipe.name}:** ${safety.dietaryConflict}`;
    } else if (!safety.isVerified || safety.hasIncompleteIngredients) {
      summaryMsg = `⚠️ **Unverified Allergen Status for ${safety.recipe.name}:** This recipe's allergen verification status is **${safety.recipe.allergen_verification_status}**. While no listed ingredients conflicted, I cannot declare an unverified recipe allergen-safe — please check all packaging and ingredient labels carefully.`;
    } else {
      summaryMsg = `✅ **${safety.recipe.name}** is **Verified** and shows no conflicts with your saved dietary preferences or allergies. Always double-check store-bought ingredient labels.`;
    }

    return {
      intent,
      moduleData: safety,
      cards: { allergyCheck: safety },
      fallbackText: summaryMsg,
    };
  }

  // 7. MODULE F: Smart Food Budget Assistant
  if (intent === 'budget_assistant') {
    const budgetAmtMatch = q.match(/(?:₹|rs\.?|rupees|within|under)\s*(\d+)/i);
    const requestedBudget = budgetAmtMatch ? Number(budgetAmtMatch[1]) : null;

    // Retrieve affordable high-protein / balanced recipes from DB (no fabricated prices!)
    const recipes = await recipeAssistantService.getPersonalizedRecipeSuggestions({
      profile: isAuthenticated ? profile : null,
      highProtein: q.includes('protein'),
      limit: 4,
    });

    let realPriceData = [];
    if (isAuthenticated) {
      const [priceRows] = await pool.query(
        `SELECT gli.ingredient_name, gli.estimated_unit_price, gli.unit
         FROM grocery_list_items gli
         JOIN grocery_lists gl ON gl.id = gli.grocery_list_id
         WHERE gl.user_id = ? AND gli.estimated_unit_price IS NOT NULL AND gli.estimated_unit_price > 0
         ORDER BY gli.updated_at DESC LIMIT 8`,
        [userId]
      );
      realPriceData = priceRows;
    }

    const activeBudget = isAuthenticated && budgets.length > 0 ? budgets[0] : null;
    const budgetSummary = {
      requestedBudget,
      savedBudget: activeBudget
        ? { period: activeBudget.budget_period, amount: Number(activeBudget.budget_amount) }
        : null,
      userEnteredPricesCount: realPriceData.length,
      affordableProteinTips: [
        'Moong Dal, Masoor Dal & Chana Dal (high plant protein per ₹)',
        'Roasted Chana / Peanuts (if not allergic)',
        'Soy Chunks & Homemade Curd / Buttermilk',
        'Seasonal vegetables & whole wheat / poha staples',
      ],
      note: 'MealMate does not fabricate live market prices. Exact meal costs depend on unit prices you enter in the Food Budget module.',
    };

    const fallbackText =
      (activeBudget
        ? `Your saved **${activeBudget.budget_period} food budget** is **₹${Number(activeBudget.budget_amount).toFixed(2)}**.\n\n`
        : '') +
      `Here are budget-friendly recipe options from MealMate and affordable protein staples:\n` +
      `• **Affordable Protein Sources:** Moong dal, chana dal, soy chunks, roasted chana, and seasonal legumes.\n` +
      `• **Note:** Exact recipe market prices are not stored unless you enter item prices in **Food Budget**.\n` +
      (requestedBudget ? `\nShowing practical dishes suited for a ₹${requestedBudget} meal target:` : '');

    return {
      intent,
      moduleData: { budgetSummary, recipes },
      cards: { budgetSummary, recipes },
      fallbackText,
    };
  }

  // 8. MODULE G: Grocery List Assistant (Preview before Add/Remove!)
  if (intent === 'grocery_assistant') {
    if (!isAuthenticated) {
      return {
        intent,
        moduleData: { requiresAuth: true },
        cards: {},
        fallbackText: 'Please log in to view your saved grocery lists or add/remove items from your MealMate Grocery List.',
      };
    }

    const lists = await groceryModel.getUserGroceryLists(userId);
    const latestList = lists.length > 0 ? await groceryModel.getGroceryListById(lists[0].id, userId) : null;

    // Check if user wants to prepare a grocery list from their latest meal plan
    if (q.includes('prepare') || q.includes('generate') || q.includes('from my meal plan')) {
      const plans = await mealPlanModel.getUserMealPlans(userId);
      if (!plans || plans.length === 0) {
        return {
          intent,
          moduleData: { noMealPlan: true },
          cards: {},
          fallbackText: 'You do not have a saved meal plan yet. Ask me to *"Plan my meals today"* first, confirm saving it, and then I can prepare your grocery list!',
        };
      }

      const generated = await groceryModel.generateFromMealPlan(plans[0].id, userId);
      const previewItems = (generated?.items || []).slice(0, 20);
      return {
        intent,
        moduleData: { mealPlanId: plans[0].id, itemsCount: generated?.items?.length || 0 },
        cards: {
          groceryPreview: {
            action: 'create_list',
            meal_plan_id: plans[0].id,
            list_name: `${plans[0].plan_name || 'Meal Plan'} Groceries`,
            items: generated?.items || [],
            previewItems,
            requiresConfirmation: true,
          },
        },
        fallbackText:
          `I prepared a grocery list with **${generated?.items?.length || 0} ingredients** from your saved meal plan (**${plans[0].plan_name || plans[0].plan_type}**).\n` +
          `Review the items below and click **Confirm & Save Grocery List** to save it.`,
      };
    }

    // Show pending items
    if (!latestList) {
      return {
        intent,
        moduleData: { emptyGrocery: true },
        cards: {},
        fallbackText: 'You have no saved grocery lists yet. Save a meal plan and ask me *"Prepare a grocery list for my meal plan"*!',
      };
    }

    const pendingItems = (latestList.items || []).filter((i) => !i.is_purchased);
    const purchasedItems = (latestList.items || []).filter((i) => i.is_purchased);

    return {
      intent,
      moduleData: {
        list_id: latestList.id,
        list_name: latestList.list_name,
        pending_count: pendingItems.length,
        purchased_count: purchasedItems.length,
      },
      cards: {
        groceryPreview: {
          action: 'view_pending',
          list_id: latestList.id,
          list_name: latestList.list_name,
          pendingItems: pendingItems.slice(0, 20),
          purchasedCount: purchasedItems.length,
          requiresConfirmation: false,
        },
      },
      fallbackText: `In your grocery list **${latestList.list_name}**, you have **${pendingItems.length} pending** item(s) and **${purchasedItems.length} purchased** item(s).`,
    };
  }

  // 9. MODULE H: Nutrition & Wellness Tips Assistant
  if (intent === 'wellness_tips') {
    let tipCat = null;
    if (q.includes('hydrat') || q.includes('water')) tipCat = 'Hydration';
    else if (q.includes('cook')) tipCat = 'Healthy Cooking';
    else if (q.includes('plan')) tipCat = 'Meal Planning';
    else if (q.includes('nutrition') || q.includes('fiber') || q.includes('balanced')) tipCat = 'Nutrition';

    const [tips] = tipCat
      ? await pool.query(`SELECT id, title, description, category FROM health_tips WHERE category = ? ORDER BY RAND() LIMIT 2`, [tipCat])
      : await pool.query(`SELECT id, title, description, category FROM health_tips ORDER BY RAND() LIMIT 2`);

    const primaryTip = tips[0] || {
      title: 'Balanced Plate & Hydration',
      description: 'Fill half your plate with colorful vegetables, a quarter with whole grains or millets, and a quarter with lean protein or pulses, alongside 2.5L of water daily.',
      category: 'Nutrition',
    };

    return {
      intent,
      moduleData: { tips },
      cards: { healthTip: primaryTip },
      fallbackText:
        `**${primaryTip.title}** (${primaryTip.category}):\n${primaryTip.description}\n\n` +
        `*Disclaimer: This is general educational wellness information, not medical advice. Please consult a qualified healthcare professional or registered dietitian for medical conditions.*`,
    };
  }

  // 10. MODULE I: Personalized Progress Summary
  if (intent === 'progress_summary') {
    if (!isAuthenticated) {
      return {
        intent,
        moduleData: { requiresAuth: true },
        cards: {},
        fallbackText: 'Please log in to view your personalized daily nutrition, hydration, meal plan, and budget progress summary.',
      };
    }

    const summary = await nutritionService.getUserProgressSummary(userId);
    const trackingNote = summary.trackingIncomplete
      ? 'You have **0 logged consumed meals** today (planned meals are not counted until you mark them as consumed in your Health Dashboard).'
      : `You have logged **${summary.consumedMealsCount} consumed meal(s)** today totaling **${summary.todayNutrition.calories} kcal** and **${summary.todayNutrition.protein}g protein**.`;

    return {
      intent,
      moduleData: summary,
      cards: { progressSummary: summary },
      fallbackText: `Here is your real-time MealMate progress summary for **${summary.date}**:\n\n${trackingNote}`,
    };
  }

  // 11. General / Greeting Fallback
  const recipes = await recipeAssistantService.getPersonalizedRecipeSuggestions({
    profile: isAuthenticated ? profile : null,
    limit: 3,
  });

  return {
    intent: 'general',
    moduleData: {
      isAuthenticated,
      capabilities: ['Recipes', 'Nutrition', 'Meal Plans', 'Ingredients', 'Allergy Safety', 'Budget', 'Groceries', 'Progress'],
      sampleRecipes: recipes,
    },
    cards: {},
    fallbackText:
      `Hello! I'm the **MealMate Smart Nutrition Assistant**${isAuthenticated && profile?.dietary_preference ? ` (tuned for your **${profile.dietary_preference}** profile)` : ''}.\n\n` +
      `You can ask me to:\n` +
      `• **Recommend meals** (e.g., *"Suggest healthy breakfast options"*)\n` +
      `• **Analyze or compare nutrition** (e.g., *"Compare Oats Porridge and Poha"*)\n` +
      `• **Plan your meals** (e.g., *"Generate today's meal plan"*)\n` +
      `• **Cook with what you have** (e.g., *"I have rice, tomato and onion"*)\n` +
      `• **Check allergies & budget** or **prepare your grocery list**!`,
  };
};

// ─── Main Chat Entry Point ───────────────────────────────────────────────────

const processChat = async ({ userId, message, conversationId = null, language = 'en' }) => {
  const userContext = await loadUserContext(userId);
  const conv = userId ? await getOrCreateConversation(userId, conversationId, language) : null;

  let recentHistory = [];
  if (conv) {
    const hist = await getConversationHistory(userId, conv.id, 10);
    recentHistory = hist.messages || [];
    await saveMessage(conv.id, 'user', message, null, null);
  }

  const intent = detectIntent(message, recentHistory);
  const result = await handleModuleQuery(intent, message, userContext, recentHistory);

  // Enhance response naturally with Gemini when configured (strictly grounded in DB facts!)
  const aiResult = await aiService.generateGroundedResponse({
    userMessage: message,
    userContext,
    moduleData: result.moduleData,
    language,
    recentHistory,
  });

  const finalText = aiResult.usedAI && aiResult.text ? aiResult.text : result.fallbackText;
  const source = aiResult.usedAI ? aiResult.provider : 'mealmate_db_engine';

  const metadata = {
    source,
    cards: result.cards || {},
    contextState: result.contextState || {},
    isAuthenticated: userContext.isAuthenticated,
  };

  if (conv) {
    await saveMessage(conv.id, 'assistant', finalText, result.intent, metadata);
  }

  return {
    conversation_id: conv ? conv.id : null,
    intent: result.intent,
    message: finalText,
    source,
    cards: result.cards || {},
    isAuthenticated: userContext.isAuthenticated,
    timestamp: new Date().toISOString(),
  };
};

// ─── Confirmed Action Executors ──────────────────────────────────────────────

const confirmSaveMealPlan = async (userId, planPayload) => {
  const { plan_type, plan_name, start_date, end_date, days } = planPayload || {};
  if (!plan_type || !start_date || !end_date || !Array.isArray(days) || days.length === 0) {
    throw new Error('Invalid meal plan preview payload.');
  }
  const planId = await mealPlanModel.saveMealPlan(userId, {
    plan_type,
    plan_name: plan_name || `Smart ${plan_type} Plan`,
    start_date,
    end_date,
    days,
  });
  return { id: planId, plan_type, start_date, end_date };
};

const confirmGroceryAction = async (userId, actionPayload) => {
  const { action, meal_plan_id, list_name, list_id, items, item_id } = actionPayload || {};

  if (action === 'create_list') {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('No grocery items provided.');
    }
    const newId = await groceryModel.saveGroceryList(userId, {
      meal_plan_id: meal_plan_id || null,
      list_name: list_name || 'Smart Assistant Grocery List',
      items,
    });
    return { action: 'create_list', list_id: newId, items_count: items.length };
  }

  if (action === 'add_items') {
    if (!list_id || !Array.isArray(items) || items.length === 0) {
      throw new Error('list_id and items are required.');
    }
    const existingList = await groceryModel.getGroceryListById(list_id, userId);
    if (!existingList) throw new Error('Grocery list not found or access denied.');

    const existingNames = new Set((existingList.items || []).map((i) => i.ingredient_name.toLowerCase().trim()));
    let added = 0;
    for (const item of items) {
      const name = String(item.ingredient_name || item.name || '').trim();
      if (!name || existingNames.has(name.toLowerCase())) continue;
      await groceryModel.addCustomItem(list_id, userId, {
        ingredient_name: name,
        quantity: item.quantity || '1',
        unit: item.unit || '',
      });
      existingNames.add(name.toLowerCase());
      added++;
    }
    return { action: 'add_items', list_id, added_count: added };
  }

  if (action === 'remove_item') {
    if (!list_id || !item_id) throw new Error('list_id and item_id are required.');
    const removed = await groceryModel.deleteListItem(list_id, item_id, userId);
    if (!removed) throw new Error('Grocery item not found or access denied.');
    return { action: 'remove_item', list_id, item_id };
  }

  throw new Error('Unsupported grocery action.');
};

const getSuggestedPrompts = (isAuthenticated) => {
  const base = [
    'Suggest my breakfast.',
    'Find high-protein recipes.',
    'Plan my meals today.',
    'Check my nutrition.',
    'Find recipes using my ingredients.',
    'Suggest meals within my budget.',
    'Prepare my grocery list.',
    'Give me a health tip.',
  ];
  if (!isAuthenticated) {
    return [
      'Find high-protein recipes.',
      'Compare Oats Porridge and Poha.',
      'I have rice, tomato and onion. What can I cook?',
      'Give me a health tip.',
    ];
  }
  return base;
};

module.exports = {
  processChat,
  getConversationHistory,
  clearConversationHistory,
  confirmSaveMealPlan,
  confirmGroceryAction,
  getSuggestedPrompts,
  loadUserContext,
};
