/**
 * validationService.js
 * Layer 4: Response Validation & Safety Guard
 *
 * Ensures every response (AI-generated or synthesized from DB) complies with:
 * 1. User dietary preferences (Vegan / Vegetarian / Eggetarian)
 * 2. Known food allergies and restrictions
 * 3. Factual integrity (never claims missing recipes exist, never marks Unverified as allergen-safe)
 * 4. Medical safety (no diagnosis, medication prescriptions, or guaranteed weight-loss promises)
 * 5. Card relevance (no recipe cards leaked on greetings or out-of-scope replies)
 */
'use strict';

const { cleanList, safeJson } = require('./recipeAssistantService');

const FORBIDDEN_MEDICAL_PATTERNS = [
  /\bi diagnose\b/i,
  /\byou have (?:diabetes|cancer|anemia|hypertension|disease)\b/i,
  /\btake \d+\s*mg\b/i,
  /\bprescribe\b/i,
  /\bguaranteed to lose \d+/i,
  /\bcures? (?:cancer|diabetes|heart disease)\b/i,
];

const isRecipeCompatibleWithDiet = (recipe, dietaryPreference) => {
  if (!recipe || !dietaryPreference || dietaryPreference === 'All' || dietaryPreference === 'Non-Vegetarian') {
    return true;
  }
  const type = recipe.dietary_type;
  if (dietaryPreference === 'Vegan') return type === 'Vegan';
  if (dietaryPreference === 'Vegetarian') return type === 'Vegetarian' || type === 'Vegan';
  if (dietaryPreference === 'Eggetarian') return type === 'Vegetarian' || type === 'Vegan' || type === 'Eggetarian';
  return true;
};

/**
 * Validates and sanitizes cards & final text before sending to the client.
 */
const validateAndSanitizeResponse = ({ intent, moduleData = {}, cards = {}, proposedText = '', isAIGenerated = false, userContext = {} }) => {
  const adjustments = [];
  let safeText = String(proposedText || '').trim();
  const safeCards = { ...cards };

  const profile = userContext?.isAuthenticated ? userContext.profile : null;
  const userDiet = profile?.dietary_preference || null;
  const userAllergies = cleanList(safeJson(profile?.food_allergies, []));

  // 1. Suppress recipe cards for greetings / out-of-scope / medical guard
  if (['greeting_help', 'out_of_scope', 'medical_guard'].includes(intent)) {
    if (safeCards.recipes) {
      delete safeCards.recipes;
      adjustments.push('removed_irrelevant_cards');
    }
    if (safeCards.recipeDetail) {
      delete safeCards.recipeDetail;
      adjustments.push('removed_irrelevant_detail_card');
    }
  }

  // 2. Filter recipe list cards for dietary compatibility (only when user did NOT explicitly override diet for this query)
  const explicitOverride = Boolean(moduleData?.explicitDietaryOverride);
  if (Array.isArray(safeCards.recipes) && userDiet && !explicitOverride) {
    const filtered = safeCards.recipes.filter((r) => isRecipeCompatibleWithDiet(r, userDiet));
    if (filtered.length !== safeCards.recipes.length) {
      safeCards.recipes = filtered;
      adjustments.push('filtered_incompatible_diet_recipes');
    }
  }

  // 3. Validate AI-generated text for hallucinations & safety
  let rejectAI = false;
  if (isAIGenerated) {
    // Never allow AI to invent a missing recipe
    if (moduleData && moduleData.found === false && /\b(ingredients:|step 1|1\.\s+heat|1\.\s+mix)\b/i.test(safeText)) {
      rejectAI = true;
      adjustments.push('rejected_ai_invented_missing_recipe');
    }

    // Never allow AI to declare an unverified recipe allergen-safe
    if (moduleData?.allergenCheck && !moduleData.allergenCheck.isVerified && /\ballergen[- ]free\b|\bcompletely safe\b|\b100% safe\b/i.test(safeText)) {
      rejectAI = true;
      adjustments.push('rejected_ai_unsafe_allergen_claim');
    }

    // Medical safety check
    if (FORBIDDEN_MEDICAL_PATTERNS.some((p) => p.test(safeText))) {
      rejectAI = true;
      adjustments.push('rejected_ai_medical_claim');
    }
  }

  // 4. Append allergy verification note if a specific recipeDetail card has unverified status and user has allergies
  if (safeCards.recipeDetail && userAllergies.length > 0 && safeCards.recipeDetail.allergen_verification_status !== 'Verified') {
    const warnings = Array.isArray(safeCards.recipeDetail.safetyWarnings)
      ? [...safeCards.recipeDetail.safetyWarnings]
      : [];
    const labelMsg = 'Allergen status is Unverified — check ingredient labels carefully.';
    if (!warnings.some((w) => w.includes('Unverified'))) {
      warnings.push(labelMsg);
      safeCards.recipeDetail = { ...safeCards.recipeDetail, safetyWarnings: warnings };
    }
  }

  return {
    safeText,
    safeCards,
    rejectAI,
    validationPassed: !rejectAI,
    adjustments,
  };
};

module.exports = {
  validateAndSanitizeResponse,
  isRecipeCompatibleWithDiet,
};
