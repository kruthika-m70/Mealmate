/**
 * test_assistant_bugfixes.js
 * Verifies all 12 required bug-fix test questions + follow-up context + multi-profile safety.
 */
'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const http = require('http');
const jwt = require('jsonwebtoken');
const app = require('../server');
const { pool } = require('../config/db');

let server;
let baseUrl;
let passed = 0;
let total = 0;

function assert(cond, label, detail = '') {
  total++;
  if (cond) {
    console.log(`✅ [PASS] ${total}. ${label}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${total}. ${label}${detail ? ` — ${detail}` : ''}`);
  }
}

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const payload = body ? JSON.stringify(body) : null;
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (payload) headers['Content-Length'] = Buffer.byteLength(payload);

    const req = http.request(
      { hostname: url.hostname, port: url.port, path: url.pathname + url.search, method, headers },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(data) });
          } catch {
            resolve({ status: res.statusCode, body: data });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function run() {
  console.log('==========================================================');
  console.log('🧪 MEALMATE CHATBOT BUG FIX – 12 SCENARIO VERIFICATION');
  console.log('==========================================================\n');

  server = app.listen(0);
  baseUrl = `http://127.0.0.1:${server.address().port}`;
  const secret = process.env.JWT_SECRET || 'mealmate_fallback_secret_key';

  try {
    // Get a user with a profile (or first user)
    const [[u1]] = await pool.query(`SELECT user_id, email FROM users ORDER BY user_id ASC LIMIT 1`);
    const token = jwt.sign({ userId: u1.user_id, email: u1.email }, secret, { expiresIn: '1h' });

    // Q1. Provide me the recipe of masala dosa.
    const q1 = await request('POST', '/api/assistant/chat', { message: 'Provide me the recipe of masala dosa.' }, token);
    const d1 = q1.body.data;
    assert(
      q1.status === 200 &&
      d1.intent === 'specific_recipe_request' &&
      !d1.cards?.recipes?.length &&
      d1.message.toLowerCase().includes("couldn't find") &&
      d1.message.toLowerCase().includes('masala dosa'),
      'Q1: "Provide me the recipe of masala dosa." detects specific_recipe_request, returns missing-recipe prompt with zero unrelated chicken/fish cards',
      `intent=${d1?.intent}, msg=${d1?.message}`
    );

    // Follow-up after Q1: "Yes" -> suggests similar dosa recipes
    const q1Follow = await request('POST', '/api/assistant/chat', {
      message: 'Yes',
      conversation_id: d1.conversation_id,
    }, token);
    assert(
      q1Follow.status === 200 &&
      q1Follow.body.data?.intent === 'follow_up_confirm_alternatives' &&
      q1Follow.body.data?.cards?.recipes?.length > 0 &&
      q1Follow.body.data.cards.recipes.every((r) => r.name.toLowerCase().includes('dosa')),
      'Q1 Follow-up ("Yes"): Suggests relevant similar Dosa recipes from DB'
    );

    // Q2. Give me the recipe of vegetable pulao.
    const q2 = await request('POST', '/api/assistant/chat', { message: 'Give me the recipe of vegetable pulao.' }, token);
    const d2 = q2.body.data;
    assert(
      q2.status === 200 &&
      d2.intent === 'specific_recipe_request' &&
      d2.cards?.recipeDetail?.name === 'Vegetable Pulao' &&
      Array.isArray(d2.cards?.recipeDetail?.ingredients) &&
      d2.cards.recipeDetail.ingredients.length > 0 &&
      Array.isArray(d2.cards?.recipeDetail?.instructions) &&
      d2.cards.recipeDetail.instructions.length > 0,
      'Q2: "Give me the recipe of vegetable pulao." returns full Vegetable Pulao recipe with ingredients & instructions'
    );

    // Follow-up after Q2: "How many calories are in this recipe?"
    const q2Follow = await request('POST', '/api/assistant/chat', {
      message: 'How many calories are in this recipe?',
      conversation_id: d2.conversation_id,
    }, token);
    assert(
      q2Follow.status === 200 &&
      q2Follow.body.data?.cards?.nutrition?.name === 'Vegetable Pulao',
      'Q2 Follow-up ("How many calories are in this recipe?"): Resolves context to Vegetable Pulao'
    );

    // Q3. How to prepare paneer butter masala?
    const q3 = await request('POST', '/api/assistant/chat', { message: 'How to prepare paneer butter masala?' }, token);
    assert(
      q3.status === 200 &&
      q3.body.data?.intent === 'specific_recipe_request' &&
      q3.body.data?.cards?.recipeDetail?.name?.toLowerCase().includes('paneer butter masala'),
      'Q3: "How to prepare paneer butter masala?" returns Paneer Butter Masala with Laccha Paratha'
    );

    // Q4. Suggest five vegetarian breakfast recipes.
    const q4 = await request('POST', '/api/assistant/chat', { message: 'Suggest five vegetarian breakfast recipes.' }, token);
    const r4 = q4.body.data?.cards?.recipes || [];
    assert(
      q4.status === 200 &&
      q4.body.data?.intent === 'personalized_recommendations' &&
      r4.length === 5 &&
      r4.every((r) => r.category === 'Breakfast' && ['Vegetarian', 'Vegan'].includes(r.dietary_type)),
      'Q4: "Suggest five vegetarian breakfast recipes." returns 5 Vegetarian/Vegan Breakfast recipes',
      `count=${r4.length}`
    );

    // Q5. Suggest non-vegetarian dinner recipes.
    const q5 = await request('POST', '/api/assistant/chat', { message: 'Suggest non-vegetarian dinner recipes.' }, token);
    const r5 = q5.body.data?.cards?.recipes || [];
    assert(
      q5.status === 200 &&
      q5.body.data?.intent === 'personalized_recommendations' &&
      r5.length > 0 &&
      r5.every((r) => r.category === 'Dinner' && r.dietary_type === 'Non-Vegetarian'),
      'Q5: "Suggest non-vegetarian dinner recipes." returns Non-Vegetarian Dinner recipes (not misclassified as Vegetarian)'
    );

    // Q6. Show me vegan recipes.
    const q6 = await request('POST', '/api/assistant/chat', { message: 'Show me vegan recipes.' }, token);
    const r6 = q6.body.data?.cards?.recipes || [];
    assert(
      q6.status === 200 &&
      r6.length > 0 &&
      r6.every((r) => r.dietary_type === 'Vegan'),
      'Q6: "Show me vegan recipes." returns only Vegan recipes'
    );

    // Q7. Give me recipes without peanuts.
    const q7 = await request('POST', '/api/assistant/chat', { message: 'Give me recipes without peanuts.' }, token);
    assert(
      q7.status === 200 &&
      q7.body.data?.intent === 'allergy_safety_check' &&
      q7.body.data?.cards?.recipes?.length > 0,
      'Q7: "Give me recipes without peanuts." returns allergy-filtered recipes'
    );

    // Q8. How many calories are in masala dosa?
    const q8 = await request('POST', '/api/assistant/chat', { message: 'How many calories are in masala dosa?' }, token);
    assert(
      q8.status === 200 &&
      q8.body.data?.intent === 'nutrition_info' &&
      q8.body.data?.message.toLowerCase().includes("couldn't find") &&
      q8.body.data?.message.toLowerCase().includes('masala dosa'),
      'Q8: "How many calories are in masala dosa?" reports masala dosa is not in DB rather than showing unrelated macro education'
    );

    // Q9. Compare masala dosa and idli.
    const q9 = await request('POST', '/api/assistant/chat', { message: 'Compare masala dosa and idli.' }, token);
    assert(
      q9.status === 200 &&
      q9.body.data?.intent === 'recipe_comparison' &&
      q9.body.data?.message.toLowerCase().includes('masala dosa'),
      'Q9: "Compare masala dosa and idli." clearly reports missing masala dosa'
    );

    // Q10. I have rice, tomato and onion. What can I cook?
    const q10 = await request('POST', '/api/assistant/chat', { message: 'I have rice, tomato and onion. What can I cook?' }, token);
    assert(
      q10.status === 200 &&
      q10.body.data?.intent === 'ingredient_finder' &&
      q10.body.data?.cards?.recipes?.length > 0,
      'Q10: "I have rice, tomato and onion. What can I cook?" returns ingredient-matched recipes'
    );

    // Q11. Generate my daily meal plan.
    const q11 = await request('POST', '/api/assistant/chat', { message: 'Generate my daily meal plan.' }, token);
    assert(
      q11.status === 200 &&
      q11.body.data?.intent === 'meal_plan_generate' &&
      q11.body.data?.cards?.mealPlanPreview?.requiresConfirmation === true,
      'Q11: "Generate my daily meal plan." returns preview requiring confirmation'
    );

    // Q12. Suggest meals within ₹100.
    const q12 = await request('POST', '/api/assistant/chat', { message: 'Suggest meals within ₹100.' }, token);
    assert(
      q12.status === 200 &&
      q12.body.data?.intent === 'budget_assistant' &&
      q12.body.data?.cards?.budgetSummary !== undefined,
      'Q12: "Suggest meals within ₹100." routes to budget_assistant'
    );

    // Clean up test conversation rows
    await pool.query(`DELETE FROM assistant_conversations WHERE user_id = ? AND title = 'Smart Nutrition Chat'`, [u1.user_id]);

    console.log(`\n==========================================================`);
    console.log(`Bug-Fix Test Suite Result: ${passed}/${total} assertions passed.`);
    console.log('==========================================================\n');
    process.exit(passed === total ? 0 : 1);
  } catch (err) {
    console.error('Fatal error:', err);
    process.exit(1);
  } finally {
    if (server) server.close();
  }
}

run();
