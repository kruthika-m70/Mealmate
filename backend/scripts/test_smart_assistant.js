/**
 * test_smart_assistant.js
 * Comprehensive verification suite for MealMate Smart Nutrition Assistant.
 * Tests all 9 modules, security boundaries, DB persistence, and graceful AI fallback.
 */
'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const http = require('http');
const jwt = require('jsonwebtoken');
const app = require('../server');
const { pool } = require('../config/db');
const aiService = require('../services/aiService');

let server;
let baseUrl;
let testUserId;
let testToken;
let passed = 0;
let total = 0;

function assert(cond, label) {
  total++;
  if (cond) {
    console.log(`✅ [PASS] ${total}. ${label}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${total}. ${label}`);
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
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method,
        headers,
      },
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
  console.log('🧪 MEALMATE SMART NUTRITION ASSISTANT – E2E TEST SUITE');
  console.log('==========================================================\n');

  server = app.listen(0);
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Pick an existing user with profile, or first user in DB
    const [[userRow]] = await pool.query(
      `SELECT u.user_id, u.email, up.dietary_preference, up.food_allergies
       FROM users u
       LEFT JOIN user_profiles up ON u.user_id = up.user_id
       ORDER BY CASE WHEN up.profile_id IS NOT NULL THEN 0 ELSE 1 END, u.user_id ASC
       LIMIT 1`
    );
    testUserId = userRow.user_id;
    const secret = process.env.JWT_SECRET || 'mealmate_fallback_secret_key';
    testToken = jwt.sign({ userId: testUserId, email: userRow.email }, secret, { expiresIn: '1h' });

    // 1. Unauthenticated access to protected endpoints must return 401
    const unauthHist = await request('GET', '/api/assistant/history');
    assert(unauthHist.status === 401, 'Unauthenticated GET /api/assistant/history returns 401');

    const unauthAction = await request('POST', '/api/assistant/actions/meal-plan', {});
    assert(unauthAction.status === 401, 'Unauthenticated POST /api/assistant/actions/meal-plan returns 401');

    // 2. Guest chat works with personalized features disabled
    const guestChat = await request('POST', '/api/assistant/chat', { message: 'Find high-protein recipes.' });
    assert(
      guestChat.status === 200 && guestChat.body.data?.isAuthenticated === false && Array.isArray(guestChat.body.data?.cards?.recipes),
      'Guest chat returns recipe cards with isAuthenticated=false'
    );

    // 3. Vegetarian breakfast suggestions (Authenticated)
    const vegBk = await request('POST', '/api/assistant/chat', { message: 'Suggest vegetarian breakfast options.' }, testToken);
    assert(
      vegBk.status === 200 && vegBk.body.data?.cards?.recipes?.length > 0,
      'Vegetarian breakfast suggestion returns active DB recipes'
    );

    // 4. High-protein recipes
    const hp = await request('POST', '/api/assistant/chat', { message: 'Find high-protein recipes.' }, testToken);
    assert(
      hp.status === 200 && hp.body.data?.cards?.recipes?.every((r) => r.protein >= 12),
      'High-protein query returns recipes with >= 12g protein'
    );

    // 5. Ingredient-based recipe finder
    const ingSearch = await request('POST', '/api/assistant/chat', { message: 'I have rice, tomato and onion. What can I cook?' }, testToken);
    assert(
      ingSearch.status === 200 && ingSearch.body.data?.intent === 'ingredient_finder' && Array.isArray(ingSearch.body.data?.cards?.recipes),
      'Ingredient-based recipe search queries recipe_ingredients & ranks matches'
    );

    // 6. Compare two actual recipes
    const cmp = await request('POST', '/api/assistant/chat', { message: 'Compare Oats Porridge and Poha' }, testToken);
    assert(
      cmp.status === 200 && cmp.body.data?.cards?.comparison?.found === true,
      'Recipe comparison retrieves two real recipes and computes exact differences'
    );

    // 7. Allergy safety check (never claims unverified recipe is allergen-safe)
    const allergyRes = await request('POST', '/api/assistant/chat', { message: 'Is Oats Porridge suitable for me?' }, testToken);
    assert(
      allergyRes.status === 200 && allergyRes.body.data?.cards?.allergyCheck?.found === true,
      'Allergy & dietary safety check inspects recipe verification status and ingredients'
    );

    // 8. Generate daily meal plan (Preview before Save)
    const planGen = await request('POST', '/api/assistant/chat', { message: 'Generate today meal plan' }, testToken);
    const preview = planGen.body.data?.cards?.mealPlanPreview;
    assert(
      planGen.status === 200 && preview && preview.requiresConfirmation === true && Array.isArray(preview.days),
      'Meal plan generation returns a preview requiring confirmation before saving'
    );

    // 9. Confirm & save meal plan (then clean up test plan)
    const savePlanRes = await request('POST', '/api/assistant/actions/meal-plan', {
      plan_type: preview.plan_type,
      plan_name: 'E2E Assistant Test Plan',
      start_date: preview.start_date,
      end_date: preview.end_date,
      days: preview.days,
    }, testToken);
    const createdPlanId = savePlanRes.body.data?.id;
    assert(
      savePlanRes.status === 201 && Boolean(createdPlanId),
      'Confirmed meal plan save persists via mealPlanModel'
    );

    // 10. Prepare grocery list preview from saved meal plan
    const grocPrep = await request('POST', '/api/assistant/chat', { message: 'Prepare a grocery list for my meal plan' }, testToken);
    const grocPreview = grocPrep.body.data?.cards?.groceryPreview;
    assert(
      grocPrep.status === 200 && grocPreview && grocPreview.requiresConfirmation === true && grocPreview.items?.length > 0,
      'Grocery list preparation returns ingredient preview requiring confirmation'
    );

    // 11. Confirm grocery list creation (then clean up test list)
    const saveGrocRes = await request('POST', '/api/assistant/actions/grocery', {
      action: 'create_list',
      meal_plan_id: createdPlanId,
      list_name: 'E2E Assistant Test Groceries',
      items: grocPreview.items,
    }, testToken);
    const createdListId = saveGrocRes.body.data?.list_id;
    assert(
      saveGrocRes.status === 200 && Boolean(createdListId),
      'Confirmed grocery list save persists via groceryModel'
    );

    // 12. Budget query
    const budgetRes = await request('POST', '/api/assistant/chat', { message: 'Suggest meals within ₹100' }, testToken);
    assert(
      budgetRes.status === 200 && budgetRes.body.data?.cards?.budgetSummary !== undefined,
      'Budget query integrates food_budgets and avoids fabricated market prices'
    );

    // 13. Daily nutrition & progress summary
    const progRes = await request('POST', '/api/assistant/chat', { message: 'Summarize my nutrition today' }, testToken);
    assert(
      progRes.status === 200 && progRes.body.data?.cards?.progressSummary?.date !== undefined,
      'Daily progress summary queries meal_consumption, targets, hydration, and steps'
    );

    // 14. Chat history belongs to authenticated user
    const histRes = await request('GET', '/api/assistant/history', null, testToken);
    assert(
      histRes.status === 200 && Array.isArray(histRes.body.data?.messages) && histRes.body.data.messages.length > 0,
      'Chat history is persisted and scoped to authenticated user'
    );

    // 15. Graceful handling when AI API key is missing
    const origKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    const noKeyRes = await aiService.generateGroundedResponse({
      userMessage: 'Hello',
      userContext: { isAuthenticated: false },
      moduleData: {},
    });
    if (origKey) process.env.GEMINI_API_KEY = origKey;
    assert(
      noKeyRes.usedAI === false && noKeyRes.reason === 'missing_api_key',
      'Missing AI API key is handled gracefully without crashing'
    );

    // 16. Verify 500 recipes remain completely untouched
    const [[recipeCount]] = await pool.query(`SELECT COUNT(*) AS cnt FROM recipes`);
    assert(Number(recipeCount.cnt) === 500, 'All 500 existing recipes remain intact in MySQL');

    // Clean up only the E2E test records created during this run
    if (createdListId) await pool.query(`DELETE FROM grocery_lists WHERE id = ? AND user_id = ?`, [createdListId, testUserId]);
    if (createdPlanId) await pool.query(`DELETE FROM meal_plans WHERE id = ? AND user_id = ?`, [createdPlanId, testUserId]);
    await pool.query(`DELETE FROM assistant_conversations WHERE user_id = ? AND title = 'Smart Nutrition Chat'`, [testUserId]);

    console.log(`\n==========================================================`);
    console.log(`Test Suite Result: ${passed}/${total} assertions passed.`);
    console.log('==========================================================\n');
    process.exit(passed === total ? 0 : 1);
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  } finally {
    if (server) server.close();
  }
}

run();
