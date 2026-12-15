/**
 * nluService.js
 * Layer 1: Natural Language Understanding (NLU) Engine
 *
 * Responsibilities:
 * - Spelling correction & informal phrase normalization
 * - Multi-question splitting (without breaking ingredient lists or A-vs-B comparisons)
 * - Multi-turn context & anaphora resolution ("it", "the second one", "another one", "make it vegetarian")
 * - Topic-shift detection so stale context never overrides a clear new topic
 * - Intent classification & structured entity extraction
 */
'use strict';

const { matchKnowledgeTopic } = require('../data/nutritionKnowledgeBase');

const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12,
};

const ORDINAL_MAP = [
  { pattern: /\b(1st|first)\s*(one|recipe|dish|option|meal|suggestion)?\b/i, index: 0 },
  { pattern: /\b(2nd|second)\s*(one|recipe|dish|option|meal|suggestion)?\b/i, index: 1 },
  { pattern: /\b(3rd|third)\s*(one|recipe|dish|option|meal|suggestion)?\b/i, index: 2 },
  { pattern: /\b(4th|fourth)\s*(one|recipe|dish|option|meal|suggestion)?\b/i, index: 3 },
  { pattern: /\b(5th|fifth)\s*(one|recipe|dish|option|meal|suggestion)?\b/i, index: 4 },
  { pattern: /\blast\s*(one|recipe|dish|option|meal|suggestion)\b/i, index: -1 },
];

const TYPO_MAP = [
  [/\bprotien(s)?\b/gi, 'protein'],
  [/\bcalries\b|\bcaloris\b|\bcaloires\b|\bcalori(e)?s?\b/gi, 'calories'],
  [/\bvegterian\b|\bvegitarian\b|\bvegeterian\b|\bvegatarian\b/gi, 'vegetarian'],
  [/\bbrekfast\b|\bbreakfst\b|\bbrakfast\b|\bbreafast\b/gi, 'breakfast'],
  [/\bdiner\b|\bdinnr\b/gi, 'dinner'],
  [/\blnch\b|\bluch\b/gi, 'lunch'],
  [/\bsnaks\b|\bsnck\b/gi, 'snack'],
  [/\bgrocry\b|\bgroceris\b|\bgrocrey\b/gi, 'grocery'],
  [/\brecpie(s)?\b|\breceipe(s)?\b|\brecepie(s)?\b|\bresipe(s)?\b/gi, 'recipe$1'],
  [/\bpaner\b|\bpaneer\b/gi, 'paneer'],
  [/\bmasla\b/gi, 'masala'],
  [/\bchappati\b|\bchapathi\b|\bchapti\b/gi, 'chapati'],
  [/\bintermitent\b|\bintermittant\b/gi, 'intermittent'],
  [/\bfermentaton\b|\bfermentashun\b/gi, 'fermentation'],
  [/\bprobiotcs\b|\bproboitics\b/gi, 'probiotics'],
  [/\bhydraton\b|\bhydrasion\b/gi, 'hydration'],
  [/\bcarbohidrates\b|\bcarbohydrats\b/gi, 'carbohydrates'],
  [/\bfibre\b/gi, 'fiber'],
  [/\ballergys\b|\balergy\b|\ballrgy\b/gi, 'allergy'],
  [/\balergies\b|\balergys\b/gi, 'allergies'],
  [/\bpotatos\b|\bpotatoes\b/gi, 'potatoes'],
  [/\btomatos\b|\btomatoes\b/gi, 'tomatoes'],
  [/\bonions\b/gi, 'onions'],
  [/\bsugest\b|\bsuggesst\b/gi, 'suggest'],
  [/\brecomend\b|\brecommnd\b/gi, 'recommend'],
  [/\bprepar\b/gi, 'prepare'],
  [/\bdiabtes\b|\bdiabetis\b/gi, 'diabetes'],
  [/\bfasting\b/gi, 'fasting'],
];

/**
 * Normalizes spacing and fixes common user typos.
 */
const normalizeText = (raw) => {
  let text = String(raw || '').trim().replace(/\s+/g, ' ');
  for (const [pattern, replacement] of TYPO_MAP) {
    text = text.replace(pattern, replacement);
  }
  return text;
};

/**
 * Normalizes plural ingredient words to singular root for accurate LIKE matching.
 */
const singularizeIngredient = (word) => {
  const w = String(word || '').toLowerCase().trim();
  if (w === 'potatoes') return 'potato';
  if (w === 'tomatoes') return 'tomato';
  if (w === 'chillies' || w === 'chilies') return 'chilli';
  if (w === 'berries') return 'berry';
  if (w === 'onions') return 'onion';
  if (w === 'carrots') return 'carrot';
  if (w === 'peas') return 'peas';
  if (w === 'oats') return 'oats';
  if (w === 'eggs') return 'egg';
  if (w === 'beans') return 'bean';
  if (w === 'lentils') return 'lentil';
  if (w === 'chickpeas') return 'chickpea';
  if (w === 'apples') return 'apple';
  if (w === 'bananas') return 'banana';
  if (w === 'peanuts') return 'peanut';
  if (w === 'almonds') return 'almond';
  if (w.endsWith('es') && w.length > 4 && !w.endsWith('ses')) return w.slice(0, -2);
  if (w.endsWith('s') && w.length > 4 && !/(oats|peas|nuts|seeds|herbs|spices|greens|sprouts)$/i.test(w)) {
    return w.slice(0, -1);
  }
  return w;
};

/**
 * Splits a multi-question message into up to 3 sub-queries when each clause is a genuine separate question/command.
 * Preserves ingredient lists ("potatoes and tomatoes") and comparison queries ("compare rice and chapati").
 */
const splitMultiQuestions = (normalizedMsg) => {
  const trimmed = normalizedMsg.trim();
  if (!trimmed) return [];

  // 1. Split on explicit '?' boundaries followed by more words, or ';'
  if (/[?;]/.test(trimmed)) {
    const rough = trimmed
      .split(/[?;]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 3);
    if (rough.length >= 2) {
      return rough.slice(0, 3);
    }
  }

  // 2. Check sentence boundaries (. Also / . Can you / . And)
  const dotParts = trimmed
    .split(/\.\s+(?=[a-zA-Z])/)
    .map((s) => s.trim().replace(/\.$/, ''))
    .filter((s) => s.length >= 4);
  if (dotParts.length >= 2) {
    const actionVerb = /\b(what|how|why|which|when|explain|suggest|recommend|give|show|tell|prepare|generate|create|plan|compare|find|check|summarize|hi|hello)\b/i;
    if (dotParts.every((p) => actionVerb.test(p))) {
      return dotParts.slice(0, 3);
    }
  }

  // 3. Check conjunctions like " and also " or " also " or " and suggest/explain/give/tell/prepare/what/how "
  const conjSplit = trimmed.split(
    /\s+(?:and\s+also|also|plus|and\s+(?=(?:suggest|recommend|give|show|tell|explain|prepare|generate|create|plan|compare|what|how|why|which)))\s+/i
  );
  if (conjSplit.length >= 2) {
    const valid = conjSplit.map((s) => s.trim()).filter((s) => s.length >= 5);
    if (valid.length >= 2) {
      return valid.slice(0, 3);
    }
  }

  return [trimmed];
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

const collectRecentlyShownRecipeIds = (recentHistory = [], maxCount = 24) => {
  const ids = [];
  const seen = new Set();
  for (let i = recentHistory.length - 1; i >= 0 && ids.length < maxCount; i--) {
    const m = recentHistory[i];
    if (m.sender !== 'assistant' || !m.metadata) continue;
    const ctx = m.metadata.contextState || {};
    const fromSuggested = Array.isArray(ctx.lastSuggestedRecipes) ? ctx.lastSuggestedRecipes : [];
    const fromCards = Array.isArray(m.metadata.cards?.recipes) ? m.metadata.cards.recipes : [];
    [...fromSuggested, ...fromCards].forEach((r) => {
      if (r && r.id && !seen.has(r.id)) {
        seen.add(r.id);
        ids.push(r.id);
      }
    });
    if (ctx.lastRecipeId && !seen.has(ctx.lastRecipeId)) {
      seen.add(ctx.lastRecipeId);
      ids.push(ctx.lastRecipeId);
    }
  }
  return ids;
};

const parseRequestedLimit = (msg, defaultLimit = 4) => {
  // Ignore numbers attached to minutes, calories, currency, or "ingredients"
  const scrubbed = msg
    .replace(/\b\d+\s*(?:min|mins|minutes?|kcal|calories?|cal|ingredients?|days?)\b/gi, ' ')
    .replace(/(?:₹|rs\.?)\s*\d+/gi, ' ')
    .replace(/\b(?:one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:ingredients?|days?|minutes?)\b/gi, ' ');

  const digitMatch = scrubbed.match(/\b(\d{1,2})\b/);
  if (digitMatch) {
    const n = parseInt(digitMatch[1], 10);
    if (n >= 1 && n <= 12) return n;
  }

  const words = scrubbed.toLowerCase().split(/\s+/);
  for (const w of words) {
    if (NUMBER_WORDS[w]) return NUMBER_WORDS[w];
  }
  return defaultLimit;
};

const isGeneralRecommendationPhrase = (phrase) => {
  const p = String(phrase || '').toLowerCase().trim();
  return (
    !p ||
    /^(a|an|some|any|healthy|good|best|quick|easy|light|high[- ]protein|low[- ]calorie|high[- ]fiber|indian|vegetarian|non[- ]vegetarian|vegan|eggetarian|breakfast|lunch|dinner|snacks?|meals?|dishes?|food|options?|something|different|another)/.test(p) ||
    /\brecipes?\b/.test(p) ||
    /\bwithout\b/.test(p) ||
    /\busing\b/.test(p) ||
    /\bin \d+ min/.test(p) ||
    /\bfor (weight|muscle|fitness|today|tomorrow|breakfast|lunch|dinner|tonight)\b/.test(p)
  );
};

const extractSpecificRecipeName = (msg) => {
  const trimmed = msg.trim().replace(/[?.!]+$/g, '').trim();

  // Pattern 1: "Give me the recipe of masala dosa" / "recipe for vegetable pulao"
  const m1 = trimmed.match(/(?:provide|give|show|tell|get|find|share)?\s*(?:me\s+)?(?:the\s+)?recipe\s+(?:of|for)\s+(.+)/i);
  if (m1 && m1[1] && !isGeneralRecommendationPhrase(m1[1])) {
    return m1[1].trim();
  }

  // Pattern 2: "How do I prepare masala dosa" / "How to make idli"
  const m2 = trimmed.match(/how\s+(?:do\s+i|can\s+i|to)\s+(?:prepare|make|cook)\s+(.+)/i);
  if (m2 && m2[1]) {
    const target = m2[1].trim();
    if (!/^(it|this|that|that recipe|this recipe|the \w+ one)$/i.test(target) && !isGeneralRecommendationPhrase(target)) {
      return target;
    }
  }

  // Pattern 3: "I want to make idli"
  const m3 = trimmed.match(/i\s+want\s+to\s+(?:make|cook|prepare)\s+(.+)/i);
  if (m3 && m3[1] && !isGeneralRecommendationPhrase(m3[1])) {
    return m3[1].trim();
  }

  // Pattern 4: "Give me masala dosa recipe" (only if phrase is multi-word or specific dish; single ingredient like "paneer recipe" goes to keyword recommendation!)
  const m4 = trimmed.match(/(?:provide|give|show|get|find)\s+me\s+(?:a\s+|the\s+)?(.+?)\s+recipe$/i);
  if (m4 && m4[1] && !isGeneralRecommendationPhrase(m4[1])) {
    const candidate = m4[1].trim();
    const singleIngredientWords = new Set(['paneer', 'oats', 'chicken', 'egg', 'dal', 'potato', 'rice', 'fish', 'tofu', 'millet', 'ragi', 'spinach']);
    if (!singleIngredientWords.has(candidate.toLowerCase())) {
      return candidate;
    }
  }

  // Pattern 5: "Show me vegetable pulao"
  const m5 = trimmed.match(/^show\s+me\s+(?:the\s+)?(.+)$/i);
  if (m5 && m5[1] && !isGeneralRecommendationPhrase(m5[1])) {
    return m5[1].trim();
  }

  return null;
};

const extractIngredientsFromQuery = (msg) => {
  let cleaned = msg
    .toLowerCase()
    .replace(/what can i (?:cook|make|prepare)(?: with| using)?/gi, '')
    .replace(/i have(?: only)?/gi, '')
    .replace(/(?:suggest|give|find|show)(?: me)?(?: some| a)? recipes?(?: using| with)?/gi, '')
    .replace(/available ingredients?/gi, '')
    .replace(/\band\b/gi, ',')
    .replace(/[?.!]/g, '');

  const parts = cleaned
    .split(',')
    .map((p) => singularizeIngredient(p.trim()))
    .filter(
      (p) =>
        p.length >= 2 &&
        p.length <= 35 &&
        !/^\d+\s*ingredients?$/.test(p) &&
        !/^(five|four|three|two|six)\s*ingredients?$/.test(p) &&
        !/^(leftover vegetables?|vegetables?)$/i.test(p)
    );

  return [...new Set(parts)];
};

const extractComparisonTerms = (msg) => {
  const cleaned = msg.replace(/[?.!]+$/g, '').trim();
  const vsMatch =
    cleaned.match(/(?:compare|comparison between|difference between)\s+(.+?)\s+(?:and|vs\.?|versus|with)\s+(.+)$/i) ||
    cleaned.match(/^(.+?)\s+(?:vs\.?|versus)\s+(.+)$/i);

  if (vsMatch) {
    const a = vsMatch[1].replace(/^(nutritional\s+)?(?:values?\s+of\s+)?/i, '').trim();
    const b = vsMatch[2].trim();
    if (a && b) return [a, b];
  }
  return null;
};

const extractRecipeQueryForNutrition = (msg) => {
  return msg
    .replace(/how many calories (are )?in/gi, '')
    .replace(/how much (protein|fiber|carbs|fat) (does|is in)/gi, '')
    .replace(/(does|is) (this recipe )?contain(s)?/gi, '')
    .replace(/is (.+?) suitable for me/gi, '$1')
    .replace(/is (.+?) rich in fiber/gi, '$1')
    .replace(/check whether (.+?) matches/gi, '$1')
    .replace(/nutrition (of|for|in)/gi, '')
    .replace(/[?.!]/g, '')
    .trim();
};

const extractEntities = (normalizedMsg) => {
  const q = normalizedMsg.toLowerCase();

  // Category
  let category = null;
  if (/\bbreakfast\b|\bmorning meal\b/.test(q)) category = 'Breakfast';
  else if (/\blunch\b|\bafternoon meal\b/.test(q)) category = 'Lunch';
  else if (/\bdinner\b|\btonight\b|\bsupper\b|\bnight meal\b/.test(q)) category = 'Dinner';
  else if (/\bsnacks?\b|\bevening snack\b/.test(q)) category = 'Snacks';

  // Dietary preference (non-veg ALWAYS checked before veg)
  let dietaryType = null;
  if (/\bnon[- ]?vegetarian\b|\bnon[- ]?veg\b/.test(q)) dietaryType = 'Non-Vegetarian';
  else if (/\bvegan\b/.test(q)) dietaryType = 'Vegan';
  else if (/\bvegetarian\b|\bveg\b/.test(q)) dietaryType = 'Vegetarian';
  else if (/\beggetarian\b/.test(q)) dietaryType = 'Eggetarian';

  // Time constraint ("cook in 15 minutes", "under 20 mins", "quick")
  let maxTimeMinutes = null;
  const timeMatch = q.match(/(?:in|under|within|less than)\s+(\d{1,2})\s*(?:min|mins|minutes?)\b/i);
  if (timeMatch) {
    maxTimeMinutes = parseInt(timeMatch[1], 10);
  } else if (/\bquick\b|\bfast\b|\binstant\b/.test(q)) {
    maxTimeMinutes = 20;
  }

  // Cooking method / equipment constraints
  const noOven = /\bwithout (?:an )?oven\b|\bno[- ]?oven\b|\bstovetop\b/.test(q);

  // Max ingredients constraint ("with five ingredients", "5 ingredients")
  let maxIngredients = null;
  const ingCountMatch = q.match(/\b(\d+|one|two|three|four|five|six|seven)\s+ingredients?\b/i);
  if (ingCountMatch) {
    const rawN = ingCountMatch[1].toLowerCase();
    maxIngredients = NUMBER_WORDS[rawN] || parseInt(rawN, 10) || null;
  }

  // Nutritional flags
  const highProtein = /\bhigh[- ]?protein\b|\bprotein[- ]?rich\b|\bmore protein\b/.test(q);
  const lowCalorie = /\blow[- ]?calorie\b|\blight\b|\bunder\s+\d+\s*(?:kcal|cal)/i.test(q);
  const highFiber = /\bhigh[- ]?fiber\b|\bfiber[- ]?rich\b/.test(q);
  const highIron = /\biron\b/.test(q);

  const calMatch = q.match(/(?:under|below|less than)\s+(\d{2,4})\s*(?:kcal|calories?|cal)\b/i);
  const maxCalories = calMatch ? Number(calMatch[1]) : (lowCalorie ? 300 : null);

  // Requested result limit
  const limit = parseRequestedLimit(normalizedMsg, 4);

  // Repetition avoidance signal
  const wantsDifferent = /\bdifferent\b|\banother\b|\bmore\b|\bnew\b|\bwithout repeating\b|\bsomething else\b|\bother\b/.test(q);

  // Keyword / single ingredient dish focus ("paneer recipe", "recipes using paneer")
  let searchKeyword = null;
  const kwMatch = q.match(/(?:a|an|some)\s+(paneer|tofu|oats|dal|chicken|egg|fish|millet|ragi|idli|dosa|poha|khichdi|upma|salad|soup|wrap|sandwich|smoothie)\s+(?:recipe|recipes|dish|dishes|meal|meals)/i);
  if (kwMatch) {
    searchKeyword = kwMatch[1];
  } else if (/\bpaneer\b/.test(q) && /\brecipe|cook|prepare|make|eat\b/.test(q)) {
    searchKeyword = 'paneer';
  }

  // Ordinal selection ("second one", "first recipe")
  let ordinalIndex = null;
  for (const ord of ORDINAL_MAP) {
    if (ord.pattern.test(q)) {
      ordinalIndex = ord.index;
      break;
    }
  }

  // "without <allergen>"
  const withoutMatch = q.match(/without\s+([a-z\s]+?)(?:[?.!]|$)/i);
  const excludedAllergen =
    withoutMatch &&
    withoutMatch[1] &&
    !/\b(an\s+oven|oven|repeating|oil|frying|deep\s*frying)\b/i.test(withoutMatch[1].trim())
      ? singularizeIngredient(withoutMatch[1].trim())
      : null;

  return {
    category,
    dietaryType,
    maxTimeMinutes,
    noOven,
    maxIngredients,
    highProtein,
    lowCalorie,
    maxCalories,
    highFiber,
    highIron,
    limit,
    wantsDifferent,
    searchKeyword,
    ordinalIndex,
    excludedAllergen,
    isWeekly: /\bweekly\b|\bweek\b|\bseven[- ]?day\b|\b7[- ]?day\b/.test(q),
    knowledgeTopic: matchKnowledgeTopic(q),
  };
};

/**
 * Classifies intent and resolves multi-turn conversational references for a single sub-query.
 */
const classifySubQuery = (subQuery, recentHistory = []) => {
  const normalized = normalizeText(subQuery);
  const q = normalized.toLowerCase().trim();
  const entities = extractEntities(normalized);
  const lastCtx = getLastAssistantContext(recentHistory);
  const recentlyShownIds = collectRecentlyShownRecipeIds(recentHistory);

  // 1. Medical diagnosis / prescription guard
  if (/\b(diagnose|prescribe|prescription|medicine|medication|cure my|treat my disease|dosage)\b/i.test(q)) {
    return { intent: 'medical_guard', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 2. Greeting / Thanks / Help
  if (
    /^(hi|hello|hey|good morning|good afternoon|good evening|namaste)\b[!,.\s]*(how can you help( me)?|what can you do|who are you)?$/i.test(q) ||
    /^(thanks|thank you|thankyou|thx|awesome|great|nice)[!.\s]*$/i.test(q) ||
    /^(can you help me|help|what can you do|how do you work)\??$/i.test(q)
  ) {
    const subtype = /^(thanks|thank you|thankyou|thx)/i.test(q) ? 'thanks' : 'greeting';
    return { intent: 'greeting_help', subtype, normalized, entities, lastCtx, recentlyShownIds };
  }

  // 3. Follow-up: User confirms suggested alternatives after missing recipe
  if (
    lastCtx.pendingSuggestion &&
    /^(yes|yeah|yep|sure|ok|okay|please|yes please|show me|go ahead|suggest them)$/i.test(q.replace(/[!.?]/g, ''))
  ) {
    return { intent: 'follow_up_confirm_alternatives', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 4. Follow-up: Ordinal selection ("tell me how to prepare the second one", "nutrition of the third one")
  if (entities.ordinalIndex !== null && Array.isArray(lastCtx.lastSuggestedRecipes) && lastCtx.lastSuggestedRecipes.length > 0) {
    const idx = entities.ordinalIndex === -1
      ? lastCtx.lastSuggestedRecipes.length - 1
      : entities.ordinalIndex;
    const selected = lastCtx.lastSuggestedRecipes[idx] || null;
    if (selected) {
      const wantsNutrition = /\b(calor|nutrition|protein|macro|carb|fat|fiber)\b/.test(q);
      return {
        intent: wantsNutrition ? 'follow_up_recipe_nutrition' : 'follow_up_select_recipe',
        selectedRecipe: selected,
        normalized,
        entities,
        lastCtx,
        recentlyShownIds,
      };
    }
  }

  // 5. Follow-up: Pronoun / Back-reference ("How do I prepare it?", "How many calories does it contain?", "Explain step by step", "What ingredients do I need for this recipe?")
  const hasPronounRef = /\b(it|this recipe|that recipe|this dish|that dish|previous suggestion|previous recipe|last recipe|this one)\b/i.test(q);
  const hasActiveRecipeRef = Boolean(lastCtx.lastRecipeId || lastCtx.lastRecipeName || (lastCtx.pendingSuggestion?.similarRecipes?.length));

  if (hasPronounRef && hasActiveRecipeRef) {
    if (/\b(calor|nutrition|protein|macro|carb|fat|fiber)\b/.test(q) && !/\bprepare|cook|make|ingredients?\b/.test(q)) {
      return { intent: 'follow_up_recipe_nutrition', normalized, entities, lastCtx, recentlyShownIds };
    }
    if (/\b(prepare|make|cook|step by step|steps|instructions?|ingredients?)\b/.test(q)) {
      return { intent: 'follow_up_prepare_recipe', normalized, entities, lastCtx, recentlyShownIds };
    }
    if (/\b(tell me more|explain|more about|details)\b/.test(q)) {
      return { intent: 'follow_up_tell_me_more', normalized, entities, lastCtx, recentlyShownIds };
    }
  }

  // 6. Follow-up: "Tell me more about your previous suggestion" / "Explain this" / "Make it simpler"
  if (
    /\btell me more\b.*\b(previous|last|that|this|suggestion)\b/i.test(q) ||
    /^(tell me more|more details|elaborate)$/i.test(q.replace(/[?.!]/g, ''))
  ) {
    return { intent: 'follow_up_tell_me_more', normalized, entities, lastCtx, recentlyShownIds };
  }
  if (/\b(make it simpler|explain this simply|simpler|in simple words|explain this)\b/i.test(q)) {
    return { intent: 'follow_up_simplify', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 7. Follow-up: "Make it vegetarian / vegan" (diet refinement on previous topic)
  if (/^(make|switch|change|convert)\s+(it|them|this|that|those)?\s*(to\s+)?(vegetarian|vegan|eggetarian|non[- ]?vegetarian)$/i.test(q.replace(/[?.!]/g, '')) && entities.dietaryType) {
    return { intent: 'follow_up_refine_diet', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 8. Follow-up: "Give me another recipe", "Suggest a different one", "Suggest another alternative without repeating previous recipes", "Can you suggest something different?"
  const isPureAnother =
    /\b(another|different|something else|more like this|similar recipes?)\b/i.test(q) &&
    !entities.category &&
    !entities.searchKeyword &&
    !entities.knowledgeTopic &&
    !/\bbreakfast|lunch|dinner|snack|budget|grocery|meal plan\b/i.test(q);
  if (isPureAnother) {
    return { intent: 'follow_up_more_options', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 9. Progress Summary
  if (
    /\bprogress\b|\bsummarize my nutrition\b|\bnutrition today\b|\bmeeting my calorie\b|\bhow much protein did i consume\b|\bweekly meal plan summary\b/.test(q) ||
    (/\bsummary\b/.test(q) && /\btoday|week|grocery|budget\b/.test(q))
  ) {
    return { intent: 'progress_summary', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 10. Recipe or Food Comparison ("Compare rice and chapati", "nutritional difference between oats and rice")
  const compTerms = extractComparisonTerms(normalized);
  if (compTerms || (/\bcompare\b|\bvs\.?\b|\bversus\b/.test(q) && !entities.knowledgeTopic)) {
    // Check if knowledge base explicitly covers "vegan vs vegetarian" / "brown rice vs white rice" / "oats vs rice"
    if (entities.knowledgeTopic && ['vegan_vs_vegetarian', 'brown_vs_white_rice', 'oats_vs_rice'].includes(entities.knowledgeTopic)) {
      return { intent: 'nutrition_knowledge', normalized, entities, lastCtx, recentlyShownIds };
    }
    return { intent: 'recipe_comparison', comparisonTerms: compTerms, normalized, entities, lastCtx, recentlyShownIds };
  }

  // 11. Grocery List Assistant (before meal plan so "add ingredients from my meal plan to groceries" routes here!)
  if (
    /\bgrocery\b|\bgroceries\b|\bshopping list\b|\bpending items\b|\bmissing ingredients\b|\bitems are still pending\b/.test(q) ||
    (/\b(add|remove)\b/.test(q) && /\b(list|groceries|grocery)\b/.test(q)) ||
    /\bwhat ingredients do i need\b/.test(q)
  ) {
    if (/\bwhat ingredients do i need\b/.test(q) && hasActiveRecipeRef && !/\bplan|groceries|list\b/.test(q)) {
      return { intent: 'follow_up_prepare_recipe', normalized, entities, lastCtx, recentlyShownIds };
    }
    return { intent: 'grocery_assistant', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 12. Meal Planning ("Plan my breakfast for tomorrow", "Generate a daily meal plan", "Create a seven-day vegetarian meal plan", "Plan meals within my budget")
  if (
    /\bmeal plan\b|\bplan my meals?\b|\bplan meals?\b|\bweekly menu\b|\beconomical weekly menu\b|\bweekly plan\b|\bdaily plan\b|\bplan my (breakfast|lunch|dinner)\b/.test(q) ||
    (/\bbreakfast\b/.test(q) && /\blunch\b/.test(q) && /\bdinner\b/.test(q))
  ) {
    return { intent: 'meal_plan_generate', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 13. Allergy & Dietary Safety Check ("Which recipes should I avoid based on my saved allergies?", "without peanuts", "suitable for me")
  if (
    /\bsuitable for me\b|\bsafe for me\b|\ballerg|\bwhich recipes should i avoid\b|\bavoid based on\b|\bpeanut[- ]?free\b|\bdairy[- ]?free\b|\bcontain peanut\b|\bmatches my dietary\b/.test(q) ||
    entities.excludedAllergen ||
    /^(show|find|give)\s+(me\s+)?vegan\s+recipes/.test(q)
  ) {
    return { intent: 'allergy_safety_check', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 14. Budget Assistant ("under ₹100", "reduce food expenses", "affordable protein sources")
  if (
    /\bbudget\b|₹|\brs\.?\s*\d+|\brupees\b|\bcheap\b|\baffordable\b|\bexpenses?\b|\beconomical\b|\bsave money\b/.test(q)
  ) {
    return { intent: 'budget_assistant', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 15. Nutrition & Food Knowledge ("What are calories?", "Why is fiber important?", "Which foods contain iron?", "Explain intermittent fasting", "What is fermentation?")
  if (entities.knowledgeTopic) {
    return { intent: 'nutrition_knowledge', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 16. Ingredient-Based Search & Substitutions ("I have rice, onion and tomato", "using potatoes and tomatoes", "instead of butter", "leftover vegetables", "with five ingredients")
  if (
    /\binstead of\b|\balternative for\b|\bsubstitute for\b/.test(q) ||
    /\bleftover\b/.test(q) ||
    /\bi have\b/.test(q) ||
    /\bwhat can i cook\b/.test(q) ||
    (/\busing\b/.test(q) && !/\busing an oven\b/.test(q))
  ) {
    return { intent: 'ingredient_finder', normalized, entities, lastCtx, recentlyShownIds };
  }

  if (entities.maxIngredients) {
    return { intent: 'personalized_recommendations', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 17. Nutrition Query on Specific Meal/Dish ("How much fiber is in my meal?", "How many calories are in Idli?")
  if (
    /\bhow many calories\b|\bcalories in\b|\bhow much protein\b|\bhow much fiber\b|\bnutrition (of|for|in)\b|\brich in fiber\b|\bmacros?\b/.test(q)
  ) {
    return { intent: 'nutrition_query_recipe', extractedQuery: extractRecipeQueryForNutrition(normalized), normalized, entities, lastCtx, recentlyShownIds };
  }

  // 18. Specific Recipe Request ("How do I prepare masala dosa?", "Give me the recipe of Masala Dosa")
  const dishName = extractSpecificRecipeName(normalized);
  if (dishName) {
    return { intent: 'specific_recipe_request', dishName, normalized, entities, lastCtx, recentlyShownIds };
  }

  // 19. Health & Wellness Tips ("Give me a healthy food tip", "healthy eating tips", "healthy snack alternatives")
  if (
    /\btips?\b|\bwellness\b|\bhealth advice\b|\beating habits?\b|\bsnack alternatives?\b|\bhealthy snack alternatives?\b/.test(q)
  ) {
    return { intent: 'wellness_tips', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 20. Personalized Food & Recipe Recommendations (broad natural language!)
  if (
    /\brecommend\b|\bsuggest\b|\bwhat should i eat\b|\bwhat to eat\b|\bi'?m hungry\b|\bhungry\b|\bhealthy food idea\b|\bfood idea\b|\bgood to eat\b|\bwhat can i prepare\b|\bwhat can i cook\b|\bcan i prepare\b/.test(q) ||
    entities.category ||
    entities.dietaryType ||
    entities.highProtein ||
    entities.lowCalorie ||
    entities.maxTimeMinutes ||
    entities.noOven ||
    entities.searchKeyword ||
    /\brecipes?\b|\bmeals?\b|\bdishes?\b|\bfood\b/.test(q)
  ) {
    return { intent: 'personalized_recommendations', normalized, entities, lastCtx, recentlyShownIds };
  }

  // 21. Out-of-scope detection (only when clearly unrelated to food, cooking, nutrition, health, groceries, or budget)
  const foodHealthDomain = /\b(food|eat|meal|cook|recipe|dish|diet|nutrition|calorie|protein|carb|fat|fiber|vitamin|mineral|iron|calcium|water|hydrat|snack|breakfast|lunch|dinner|fruit|veg|grain|rice|oats|dal|paneer|egg|chicken|fish|milk|curd|yogurt|allerg|gluten|sugar|salt|oil|ghee|butter|grocery|budget|health|wellness|weight|fitness|fasting|gut|probiotic|ferment)\b/i;
  if (!foodHealthDomain.test(q)) {
    return { intent: 'out_of_scope', normalized, entities, lastCtx, recentlyShownIds };
  }

  return { intent: 'general', normalized, entities, lastCtx, recentlyShownIds };
};

/**
 * Main Layer-1 entry point: normalizes text, detects multi-questions, and returns analyzed sub-queries.
 */
const understandMessage = (rawMessage, recentHistory = []) => {
  const normalizedFull = normalizeText(rawMessage);
  const subQueries = splitMultiQuestions(normalizedFull);
  const analyzed = subQueries.map((sq) => classifySubQuery(sq, recentHistory));

  return {
    rawMessage,
    normalizedFull,
    isMultiQuestion: analyzed.length > 1,
    subQueries: analyzed,
  };
};

module.exports = {
  understandMessage,
  classifySubQuery,
  normalizeText,
  singularizeIngredient,
  splitMultiQuestions,
  extractEntities,
  extractIngredientsFromQuery,
  extractComparisonTerms,
  extractSpecificRecipeName,
  getLastAssistantContext,
  collectRecentlyShownRecipeIds,
};
