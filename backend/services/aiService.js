/**
 * aiService.js
 * MealMate Smart Nutrition Assistant – AI Integration Layer
 *
 * Hybrid AI integration:
 * - Reads GEMINI_API_KEY or AI_API_KEY exclusively from backend environment variables.
 * - Never exposes API keys or transmits PII (emails, passwords, tokens) to external AI providers.
 * - Grounds every AI response strictly in verified database facts passed via contextPayload.
 * - Gracefully handles missing API keys, rate limits, or timeouts by returning { usedAI: false }.
 */
'use strict';

const https = require('https');

const LANGUAGE_NAMES = {
  en: 'English',
};

const RESPONSE_ANGLES = [
  'Lead with a warm, direct culinary answer followed by concise highlights.',
  'Lead with the key nutritional insight, then present practical meal ideas or steps clearly.',
  'Use a crisp, encouraging coaching tone with structured bullets and a practical cooking tip.',
  'Keep the phrasing fresh and distinct from previous turns while presenting exact verified details.',
];

/**
 * Builds a strict, non-PII, database-grounded prompt for Gemini.
 */
const buildGroundedPrompt = ({
  userMessage,
  userContext,
  moduleData,
  language = 'en',
  recentHistory = [],
  responseMode = 'standard',
  variationIndex = 0,
}) => {
  const targetLang = LANGUAGE_NAMES[language] || 'English';
  const styleAngle = RESPONSE_ANGLES[Math.abs(variationIndex) % RESPONSE_ANGLES.length];

  const sanitizedProfile = userContext?.isAuthenticated
    ? {
        dietary_preference: userContext.profile?.dietary_preference || 'Not set',
        food_allergies: userContext.profile?.food_allergies || [],
        food_restrictions: userContext.profile?.food_restrictions || [],
        health_goal: userContext.profile?.health_goal || 'Balanced Nutrition',
        fitness_goal: userContext.profile?.fitness_goal || 'Not set',
        calorie_target: userContext.calorieTarget || 'Not set',
      }
    : { status: 'Guest user (personalized features disabled)' };

  const historyLines = (recentHistory || [])
    .slice(-8)
    .map((m) => `${m.sender === 'user' ? 'User' : 'Assistant'}: ${String(m.message).slice(0, 350)}`)
    .join('\n');

  const modeDirective =
    responseMode === 'simple'
      ? 'Explain in very simple, beginner-friendly, short language.'
      : responseMode === 'steps'
        ? 'Present clear numbered step-by-step instructions.'
        : responseMode === 'more'
          ? 'Provide richer culinary and nutritional depth without inventing unsupported facts.'
          : styleAngle;

  return `
You are "MealMate Adaptive Smart Nutrition Assistant", a warm, accurate, conversational food, nutrition, and healthy meal-planning assistant.

STRICT GROUNDING & SAFETY RULES:
1. Respond in ${targetLang}. Style guidance: ${modeDirective}
2. ONLY cite MealMate saved recipe names, ingredients, nutrition values, market prices, meal plans, grocery items, and user progress present in VERIFIED DATABASE CONTEXT below.
3. NEVER invent or fabricate MealMate recipes, nutrition numbers, prices, or user logs. If moduleData shows found=false for a requested dish, clearly explain it is not currently in MealMate's recipe database and optionally mention any similarRecipes from context.
4. NEVER suggest ingredients that conflict with the user's known allergies or dietary restrictions.
5. If a recipe has allergen_verification_status = "Unverified", NEVER claim it is allergen-safe; advise checking packaging and labels.
6. NEVER diagnose diseases, prescribe medication, or promise weight-loss outcomes. Include a brief educational caveat when discussing topics like fasting or health conditions.
7. If the user asked multiple questions in one message, answer each part clearly in separate sections.
8. Vary your phrasing naturally from previous assistant messages in RECENT HISTORY without altering any factual numbers or safety warnings. Do not output raw JSON.

USER PROFILE CONTEXT (No PII):
${JSON.stringify(sanitizedProfile, null, 2)}

VERIFIED CONTEXT FOR THIS QUERY:
${JSON.stringify(moduleData || {}, null, 2)}

RECENT CONVERSATION:
${historyLines || 'None'}

USER MESSAGE:
${userMessage}
`.trim();
};

/**
 * Calls Google Gemini REST API using native https (zero external SDK dependency).
 */
const callGeminiApi = (prompt, apiKey, model = 'gemini-2.0-flash') => {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.65,
        topP: 0.9,
        maxOutputTokens: 900,
      },
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      path: `/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
      timeout: 8000,
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode >= 400) {
            return reject(new Error(parsed?.error?.message || `Gemini HTTP ${res.statusCode}`));
          }
          const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!text) return reject(new Error('Empty response from Gemini API'));
          resolve(text.trim());
        } catch (err) {
          reject(err);
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Gemini API request timed out'));
    });

    req.write(body);
    req.end();
  });
};

/**
 * Generates an AI-enhanced natural language reply grounded in database facts.
 * Falls back cleanly with { usedAI: false } if API key is missing or provider fails.
 */
const generateGroundedResponse = async ({
  userMessage,
  userContext,
  moduleData,
  language = 'en',
  recentHistory = [],
  responseMode = 'standard',
  variationIndex = 0,
}) => {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.AI_API_KEY || '').trim();
  if (!apiKey) {
    return { usedAI: false, text: null, reason: 'missing_api_key' };
  }

  const prompt = buildGroundedPrompt({
    userMessage,
    userContext,
    moduleData,
    language,
    recentHistory,
    responseMode,
    variationIndex,
  });

  try {
    const text = await callGeminiApi(prompt, apiKey, 'gemini-2.0-flash');
    return { usedAI: true, text, provider: 'gemini-2.0-flash' };
  } catch (err1) {
    try {
      const text = await callGeminiApi(prompt, apiKey, 'gemini-1.5-flash');
      return { usedAI: true, text, provider: 'gemini-1.5-flash' };
    } catch (err2) {
      console.warn('[SmartAssistant AI Fallback]:', err2.message || err1.message);
      return { usedAI: false, text: null, reason: err2.message || 'ai_provider_error' };
    }
  }
};

module.exports = {
  generateGroundedResponse,
  buildGroundedPrompt,
};
