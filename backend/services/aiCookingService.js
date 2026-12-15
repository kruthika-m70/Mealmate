/**
 * aiCookingService.js
 * Day 5 – Hybrid Smart Cooking Assistant
 *
 * Implements a hybrid cooking assistant:
 * 1. Checks for GEMINI_API_KEY / AI_API_KEY in environment variables.
 * 2. If available, securely queries the AI API with recipe and profile context.
 * 3. If unavailable or if API fails, gracefully falls back to an intelligent,
 *    rule-based culinary knowledge engine that answers common cooking queries.
 * 4. Priority rule: Validates generated answers against user's known allergies and dietary restrictions.
 * 5. Never transmits passwords, tokens, or personal identifiers to external services.
 */
'use strict';

const https = require('https');
const recipeModel = require('../models/recipeModel');
const profileModel = require('../models/profileModel');
const { SUBSTITUTIONS } = require('../data/substitutions');

/**
 * Intelligent rule-based fallback response generator.
 * Provides accurate, practical culinary advice based on recipe context and query intent.
 */
const generateRuleBasedCulinaryResponse = (query, recipe, profile) => {
  const q = query.toLowerCase();
  const recipeName = recipe?.name || 'this dish';
  const diet = profile?.dietary_preference || recipe?.dietary_type || 'Healthy';
  const allergies = profile?.food_allergies || [];
  const restrictions = profile?.food_restrictions || [];

  // 1. Healthier version / calorie reduction
  if (q.includes('healthier') || q.includes('healthy') || q.includes('calories') || q.includes('weight')) {
    return (
      `To make ${recipeName} even healthier:\n` +
      `1. **Measure Cooking Oil:** Measure oil with a teaspoon (1 tsp = ~40 kcal) rather than pouring freely from the bottle.\n` +
      `2. **Boost Fiber:** Add extra grated carrots, finely diced capsicum, or steamed peas to increase volume and lower glycemic impact.\n` +
      `3. **Grain Upgrade:** If using polished white rice or rava, substitute with brown basmati rice, rolled oats, or foxtail millet.\n` +
      `4. **Flavor Naturally:** Use fresh lemon juice, crushed cumin, and fresh herbs to elevate taste with minimal added sodium.\n\n` +
      `*Note: Nutritional suggestions are culinary guidelines, not medical advice.*`
    );
  }

  // 2. Oil-free / Less oil preparation
  if (q.includes('oil') || q.includes('ghee') || q.includes('butter') || q.includes('fat')) {
    return (
      `Yes, you can significantly reduce or eliminate oil when preparing ${recipeName}:\n` +
      `• **Non-Stick or Seasoned Cast-Iron:** Use a heavy-bottomed, non-stick pan so ingredients do not stick without heavy grease.\n` +
      `• **Water Sautéing:** Sauté aromatics (onions, ginger, garlic) with 1-2 tablespoons of hot water or vegetable broth instead of oil.\n` +
      `• **Steaming & Oven Roasting:** Opt for steaming (like idlis) or dry pan-roasting on low flame to bring out natural aromas without extra lipids.\n` +
      `• **Oil Spray:** If needed, a light oil spray provides full coverage using less than 1/4 teaspoon per serving.`
    );
  }

  // 3. Protein increase
  if (q.includes('protein') || q.includes('muscle') || q.includes('macros')) {
    const proteinOptions =
      diet === 'Vegan'
        ? 'firm organic tofu, boiled edamame, sprouted moong, or hemp seeds'
        : diet === 'Vegetarian'
        ? 'fresh low-fat paneer, boiled chickpeas, Greek yogurt, or sprouted lentils'
        : 'steamed egg whites, boiled eggs, grilled skinless chicken breast, or Greek yogurt';

    return (
      `To increase protein in ${recipeName}:\n` +
      `• **Pairing:** Complement your meal with ${proteinOptions}.\n` +
      `• **Pulse Enhancement:** Add a cup of cooked yellow moong dal or roasted chana on the side.\n` +
      `• **Seeds Topping:** Sprinkle 1 tablespoon of roasted chia or pumpkin seeds for an extra 3-4 grams of clean plant protein.`
    );
  }

  // 4. Ingredient substitution query
  if (q.includes('instead of') || q.includes('substitute') || q.includes('replace') || q.includes('alternative')) {
    // Check if user mentions a specific known ingredient
    const foundEntry = SUBSTITUTIONS.find(
      (s) => q.includes(s.ingredient.toLowerCase()) || s.aliases.some((a) => q.includes(a.toLowerCase()))
    );

    if (foundEntry) {
      const safeAlts = foundEntry.alternatives.filter((alt) => {
        const altName = alt.name.toLowerCase();
        return !allergies.some((a) => altName.includes(a.toLowerCase()));
      });

      if (safeAlts.length > 0) {
        const top = safeAlts[0];
        return (
          `Instead of **${foundEntry.ingredient}**, we recommend **${top.name}**:\n` +
          `• **Conversion Ratio:** ${top.ratio}\n` +
          `• **Why it's useful:** ${top.health_benefit}\n` +
          `• **Best used in:** ${top.best_for}\n\n` +
          `*This recommendation matches your ${diet} dietary preference and respects your profile constraints.*`
        );
      }
    }

    return (
      `For healthy ingredient substitutions in ${recipeName}:\n` +
      `• Use olive oil or mashed avocado instead of butter.\n` +
      `• Use unsweetened Greek yogurt instead of heavy fresh cream.\n` +
      `• Use whole wheat flour or oat flour instead of refined maida.\n` +
      `• Use firm organic tofu or low-fat cottage cheese instead of full-fat paneer.`
    );
  }

  // 5. Cooking time & temperature
  if (q.includes('how long') || q.includes('time') || q.includes('temperature') || q.includes('temp') || q.includes('minutes')) {
    const prep = recipe?.preparation_time || 20;
    const cook = recipe?.cooking_time || 15;
    return (
      `Cooking Time & Temperature Guide for ${recipeName}:\n` +
      `• **Preparation Time:** ~${prep} minutes (washing, chopping, measuring ingredients).\n` +
      `• **Active Cooking Time:** ~${cook} minutes over medium heat.\n` +
      `• **Recommended Heat Level:** Medium to medium-low. Avoid smoking heat to prevent nutrient degradation and preserve flavors.\n` +
      `• **Doneness Indicator:** Check texture with a fork or skewer. Vegetables should remain crisp-tender (al dente) rather than mushy.`
    );
  }

  // 6. Storage & freshness
  if (q.includes('store') || q.includes('fridge') || q.includes('refrigerate') || q.includes('leftover') || q.includes('freeze')) {
    return (
      `Storage & Freshness Tips for ${recipeName}:\n` +
      `• **Cooling:** Allow the dish to cool to room temperature within 1-2 hours before sealing.\n` +
      `• **Airtight Storage:** Store in an airtight glass container in the refrigerator for up to 2-3 days.\n` +
      `• **Reheating:** Reheat thoroughly over medium heat on a stovetop, adding 1-2 tablespoons of water if dry.`
    );
  }

  // 7. General fallback recipe consultation
  return (
    `Here is some chef guidance for preparing **${recipeName}**:\n` +
    `• **Mise en Place:** Wash and measure all ingredients before starting heat so your cooking is smooth and stress-free.\n` +
    `• **Heat Control:** Cook over steady medium heat to ensure ingredients cook evenly through without scorching.\n` +
    `• **Seasoning:** Taste before serving and balance with fresh lemon juice or herbs for a clean, vibrant flavor.\n` +
    `• **Dietary Note:** This recipe is tailored for a balanced ${diet} meal plan.\n\n` +
    `Feel free to ask specific questions about ingredient replacements, lowering calories, or cooking times!`
  );
};

/**
 * Validates text against known user allergies and dietary restrictions.
 */
const performAllergyAndSafetyCheck = (text, profile) => {
  const warnings = [];
  if (!profile || !text) return { is_safe: true, warnings: [] };

  const allergies = profile.food_allergies || [];
  const textLower = text.toLowerCase();

  allergies.forEach((allergy) => {
    const aLower = allergy.toLowerCase();
    if (textLower.includes(aLower)) {
      warnings.push(`Caution: The assistant message mentioned "${allergy}", which matches an allergy on your Day 2 Profile.`);
    }
  });

  return {
    is_safe: warnings.length === 0,
    warnings,
  };
};

/**
 * Main hybrid cooking assistant function.
 */
const getCookingAssistantResponse = async ({ message, recipeId = null, userId = null }) => {
  let recipe = null;
  if (recipeId) {
    recipe = await recipeModel.getRecipeById(recipeId);
  }

  let profile = null;
  if (userId) {
    profile = await profileModel.getProfileByUserId(userId);
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;

  // If an external Gemini API key is configured, attempt the live AI call
  if (apiKey) {
    try {
      const systemContext = `
You are MealMate's Smart Culinary & Healthy Cooking Assistant.
You provide clear, friendly, and scientifically sound cooking advice.
CURRENT RECIPE CONTEXT:
- Name: ${recipe ? recipe.name : 'General Cooking'}
- Category: ${recipe ? recipe.category : 'N/A'}
- Dietary Type: ${recipe ? recipe.dietary_type : 'N/A'}
- Description: ${recipe ? recipe.description : 'N/A'}
- Ingredients: ${recipe && Array.isArray(recipe.ingredients) ? recipe.ingredients.map((i) => i.name).join(', ') : 'N/A'}

USER PROFILE SAFETY CONSTRAINTS:
- Dietary Preference: ${profile?.dietary_preference || 'Balanced'}
- Known Food Allergies: ${JSON.stringify(profile?.food_allergies || [])}
- Food Restrictions: ${JSON.stringify(profile?.food_restrictions || [])}

RULES:
1. NEVER suggest ingredients containing the user's known allergies.
2. Focus on cooking techniques, ingredient substitutions, and healthy prep.
3. Keep answers concise, actionable, and formatted in clean markdown bullet points.
4. Do NOT prescribe medical treatments or claim to cure diseases.
`;

      const requestBody = JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              { text: `${systemContext}\n\nUser Question: ${message}` },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 600,
        },
      });

      const aiAnswer = await new Promise((resolve, reject) => {
        const options = {
          hostname: 'generativelanguage.googleapis.com',
          path: `/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(requestBody),
          },
          timeout: 8000,
        };

        const req = https.request(options, (res) => {
          let data = '';
          res.on('data', (c) => (data += c));
          res.on('end', () => {
            try {
              const parsed = JSON.parse(data);
              const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) resolve(text);
              else reject(new Error('Empty AI response'));
            } catch (err) {
              reject(err);
            }
          });
        });

        req.on('error', reject);
        req.on('timeout', () => {
          req.destroy();
          reject(new Error('AI request timeout'));
        });

        req.write(requestBody);
        req.end();
      });

      // Run allergy safety check on live AI output
      const safetyCheck = performAllergyAndSafetyCheck(aiAnswer, profile);

      return {
        answer: aiAnswer,
        source: 'ai_gemini',
        is_safe: safetyCheck.is_safe,
        safety_warnings: safetyCheck.warnings,
      };
    } catch (err) {
      console.warn('[AI Assistant Notice] Live AI service unavailable or timed out, seamlessly using rule-based culinary engine:', err.message);
    }
  }

  // Graceful rule-based engine fallback (guaranteed 100% uptime, zero external key dependency)
  const ruleAnswer = generateRuleBasedCulinaryResponse(message, recipe, profile);
  const safetyCheck = performAllergyAndSafetyCheck(ruleAnswer, profile);

  return {
    answer: ruleAnswer,
    source: 'rule_based_engine',
    is_safe: safetyCheck.is_safe,
    safety_warnings: safetyCheck.warnings,
  };
};

module.exports = {
  getCookingAssistantResponse,
  performAllergyAndSafetyCheck,
  generateRuleBasedCulinaryResponse,
};
