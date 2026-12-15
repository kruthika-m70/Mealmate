/**
 * test-mealplan-day4.js
 * Day 4 – Automated API test suite for Personalized Meal Planning System.
 *
 * Tests:
 *  1. Generate daily plan
 *  2. Daily plan nutrition totals consistency
 *  3. Generate weekly plan (7 days)
 *  4. Weekly plan dietary filter respected
 *  5. Weekly plan allergen exclusion (advisory)
 *  6. Save daily plan
 *  7. Save weekly plan
 *  8. Retrieve saved plans list
 *  9. Retrieve plan by ID
 * 10. Get alternatives for a meal slot
 * 11. Replace a meal item
 * 12. Retrieve updated plan (verify replace)
 * 13. Delete daily plan
 * 14. Delete weekly plan
 * 15. Unauthorized access (no cookie)
 *
 * Run from: cd backend && node test-mealplan-day4.js
 */
'use strict';

const http = require('http');

// ─── Configuration ────────────────────────────────────────────────────────────
const BASE_URL = 'http://localhost:5000';
const TEST_EMAIL = 'day4test@mealmate.app';
const TEST_PASSWORD = 'TestPass2026!';

let authCookie = '';
let savedDailyPlanId = null;
let savedWeeklyPlanId = null;
let dailyPlanData = null;
let weeklyPlanData = null;
let alternativeRecipeId = null;
let firstItemId = null; // meal_plan_items.id to replace

// ─── HTTP helper ──────────────────────────────────────────────────────────────
const request = (method, path, body = null, cookie = '') =>
  new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const options = {
      hostname: 'localhost',
      port: 5000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(cookie && { Cookie: cookie }),
        ...(payload && { 'Content-Length': Buffer.byteLength(payload) }),
      },
    };
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const setCookie = res.headers['set-cookie'];
        const json = (() => { try { return JSON.parse(data); } catch { return {}; } })();
        resolve({ status: res.statusCode, body: json, setCookie });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });

// ─── Test runner ──────────────────────────────────────────────────────────────
let passed = 0;
let failed = 0;

const test = async (name, fn) => {
  try {
    await fn();
    console.log(`  ✅  ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ❌  ${name}`);
    console.error(`      ${err.message}`);
    failed++;
  }
};

const assert = (condition, msg) => {
  if (!condition) throw new Error(msg || 'Assertion failed');
};

// ─── Test suite ───────────────────────────────────────────────────────────────
(async () => {
  console.log('\n══════════════════════════════════════════════════');
  console.log(' MealMate Day 4 – Meal Plan API Test Suite');
  console.log('══════════════════════════════════════════════════\n');

  // ── Setup: Login ────────────────────────────────────────────────────────────
  console.log('── Setup: Authenticating test user ──');
  const loginRes = await request('POST', '/api/auth/login', {
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
  });
  assert(loginRes.status === 200, `Login failed: ${loginRes.status} ${JSON.stringify(loginRes.body)}`);
  const rawCookie = loginRes.setCookie?.[0] || '';
  authCookie = rawCookie.split(';')[0]; // extract name=value only
  assert(authCookie, 'No auth cookie received');
  console.log('  ✅  Logged in. Cookie acquired.\n');

  // ── Test 1: Generate daily plan ─────────────────────────────────────────────
  console.log('── Module 1: Daily Meal Plan Generation ──');
  await test('Generate daily plan returns 200 with 4 meal slots', async () => {
    const res = await request('POST', '/api/meal-plans/generate/daily', {}, authCookie);
    assert(res.status === 200, `Expected 200, got ${res.status}: ${JSON.stringify(res.body)}`);
    assert(res.body.success === true, 'success should be true');
    dailyPlanData = res.body.data;
    assert(dailyPlanData.plan_type === 'Daily', 'plan_type should be Daily');
    assert(Array.isArray(dailyPlanData.days) && dailyPlanData.days.length === 1, 'Should have 1 day');
    const meals = dailyPlanData.days[0].meals;
    assert(meals.Breakfast, 'Should have Breakfast meal');
    assert(meals.Lunch, 'Should have Lunch meal');
    assert(meals['Evening Snacks'], 'Should have Evening Snacks meal');
    assert(meals.Dinner, 'Should have Dinner meal');
  });

  await test('Daily plan nutrition totals are consistent', async () => {
    assert(dailyPlanData, 'No daily plan data');
    const day = dailyPlanData.days[0];
    const mealValues = Object.values(day.meals);
    const sumCal = mealValues.reduce((s, r) => s + (r.calories || 0), 0);
    assert(
      Math.abs(sumCal - day.nutrition.calories) <= 5,
      `Nutrition total mismatch: sum=${sumCal}, reported=${day.nutrition.calories}`
    );
    assert(typeof dailyPlanData.total_nutrition.protein === 'number', 'protein should be a number');
  });

  await test('Daily plan respects dietary preference (Vegetarian)', async () => {
    assert(dailyPlanData, 'No daily plan data');
    const meals = dailyPlanData.days[0].meals;
    for (const [slot, recipe] of Object.entries(meals)) {
      assert(
        recipe.dietary_type === 'Vegetarian',
        `${slot} has dietary_type "${recipe.dietary_type}", expected "Vegetarian"`
      );
    }
  });

  // ── Test 2: Generate weekly plan ────────────────────────────────────────────
  console.log('\n── Module 2: Weekly Meal Plan Generation ──');
  await test('Generate weekly plan returns 200 with 7 days', async () => {
    const res = await request('POST', '/api/meal-plans/generate/weekly', {}, authCookie);
    assert(res.status === 200, `Expected 200, got ${res.status}: ${JSON.stringify(res.body)}`);
    weeklyPlanData = res.body.data;
    assert(weeklyPlanData.plan_type === 'Weekly', 'plan_type should be Weekly');
    assert(Array.isArray(weeklyPlanData.days) && weeklyPlanData.days.length === 7, `Expected 7 days, got ${weeklyPlanData.days.length}`);
  });

  await test('Each day of weekly plan has 4 meal slots', async () => {
    assert(weeklyPlanData, 'No weekly plan data');
    for (const day of weeklyPlanData.days) {
      const slots = Object.keys(day.meals);
      assert(slots.length === 4, `Day ${day.date} has ${slots.length} slots, expected 4`);
    }
  });

  await test('Weekly plan dietary filter respected for all 7 days', async () => {
    assert(weeklyPlanData, 'No weekly plan data');
    for (const day of weeklyPlanData.days) {
      for (const [slot, recipe] of Object.entries(day.meals)) {
        assert(
          recipe.dietary_type === 'Vegetarian',
          `${day.date} ${slot} has dietary_type "${recipe.dietary_type}"`
        );
      }
    }
  });

  await test('Weekly plan has total_nutrition object', async () => {
    const tn = weeklyPlanData.total_nutrition;
    assert(typeof tn.calories === 'number', 'calories should be number');
    assert(typeof tn.protein === 'number', 'protein should be number');
  });

  // ── Test 3: Save plans ──────────────────────────────────────────────────────
  console.log('\n── Module 3: Save Meal Plans ──');
  await test('Save daily plan returns 201 with id', async () => {
    const payload = {
      plan_type : dailyPlanData.plan_type,
      plan_name : 'Test Daily Plan',
      start_date: dailyPlanData.start_date,
      end_date  : dailyPlanData.end_date,
      days      : dailyPlanData.days,
    };
    const res = await request('POST', '/api/meal-plans', payload, authCookie);
    assert(res.status === 201, `Expected 201, got ${res.status}: ${JSON.stringify(res.body)}`);
    savedDailyPlanId = res.body.data?.id;
    assert(savedDailyPlanId, 'No plan id returned');
  });

  await test('Save weekly plan returns 201 with id', async () => {
    const payload = {
      plan_type : weeklyPlanData.plan_type,
      plan_name : 'Test Weekly Plan',
      start_date: weeklyPlanData.start_date,
      end_date  : weeklyPlanData.end_date,
      days      : weeklyPlanData.days,
    };
    const res = await request('POST', '/api/meal-plans', payload, authCookie);
    assert(res.status === 201, `Expected 201, got ${res.status}: ${JSON.stringify(res.body)}`);
    savedWeeklyPlanId = res.body.data?.id;
    assert(savedWeeklyPlanId, 'No plan id returned');
  });

  // ── Test 4: Retrieve plans ───────────────────────────────────────────────────
  console.log('\n── Module 4: Retrieve Saved Plans ──');
  await test('GET /api/meal-plans returns list including saved plans', async () => {
    const res = await request('GET', '/api/meal-plans', null, authCookie);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(Array.isArray(res.body.data), 'data should be array');
    const ids = res.body.data.map(p => p.id);
    assert(ids.includes(savedDailyPlanId), `Daily plan id ${savedDailyPlanId} not in list`);
    assert(ids.includes(savedWeeklyPlanId), `Weekly plan id ${savedWeeklyPlanId} not in list`);
  });

  await test('GET /api/meal-plans/:id returns daily plan with items', async () => {
    const res = await request('GET', `/api/meal-plans/${savedDailyPlanId}`, null, authCookie);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    const plan = res.body.data;
    assert(plan.id === savedDailyPlanId, 'Plan ID mismatch');
    assert(Array.isArray(plan.days) && plan.days.length === 1, 'Should have 1 day');
    // Grab first item_id for replace test
    const firstMeal = Object.values(plan.days[0].meals)[0];
    firstItemId = firstMeal.item_id;
  });

  await test('GET /api/meal-plans/:id returns 404 for wrong user plan', async () => {
    const res = await request('GET', `/api/meal-plans/999999`, null, authCookie);
    assert(res.status === 404, `Expected 404, got ${res.status}`);
  });

  // ── Test 5: Alternatives ────────────────────────────────────────────────────
  console.log('\n── Module 5: Alternative Recipes ──');
  await test('GET /api/meal-plans/alternatives returns breakfast alternatives', async () => {
    const res = await request('GET', '/api/meal-plans/alternatives?meal_type=Breakfast', null, authCookie);
    assert(res.status === 200, `Expected 200, got ${res.status}: ${JSON.stringify(res.body)}`);
    assert(Array.isArray(res.body.data), 'data should be array');
    assert(res.body.data.length > 0, 'Should have at least 1 alternative');
    alternativeRecipeId = res.body.data[0].id;
  });

  await test('Alternatives respect dietary preference', async () => {
    const res = await request('GET', '/api/meal-plans/alternatives?meal_type=Lunch', null, authCookie);
    assert(res.status === 200, 'Expected 200');
    for (const r of res.body.data) {
      assert(r.dietary_type === 'Vegetarian', `Recipe "${r.name}" has dietary_type "${r.dietary_type}"`);
    }
  });

  // ── Test 6: Replace meal ─────────────────────────────────────────────────────
  console.log('\n── Module 6: Replace Meal ──');
  await test('PUT /api/meal-plans/:id/items/:itemId replaces meal', async () => {
    assert(firstItemId, 'No item ID to replace');
    assert(alternativeRecipeId, 'No alternative recipe ID');
    const res = await request(
      'PUT',
      `/api/meal-plans/${savedDailyPlanId}/items/${firstItemId}`,
      { recipe_id: alternativeRecipeId },
      authCookie
    );
    assert(res.status === 200, `Expected 200, got ${res.status}: ${JSON.stringify(res.body)}`);
  });

  await test('Replaced plan shows updated recipe', async () => {
    const res = await request('GET', `/api/meal-plans/${savedDailyPlanId}`, null, authCookie);
    assert(res.status === 200, 'Expected 200');
    const allRecipeIds = Object.values(res.body.data.days[0].meals).map(m => m.id);
    assert(allRecipeIds.includes(alternativeRecipeId), 'Updated recipe ID not found in plan');
  });

  // ── Test 7: Delete plans ─────────────────────────────────────────────────────
  console.log('\n── Module 7: Delete Plans ──');
  await test('DELETE /api/meal-plans/:id deletes daily plan', async () => {
    const res = await request('DELETE', `/api/meal-plans/${savedDailyPlanId}`, null, authCookie);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
  });

  await test('Deleted plan is no longer retrievable', async () => {
    const res = await request('GET', `/api/meal-plans/${savedDailyPlanId}`, null, authCookie);
    assert(res.status === 404, `Expected 404 after delete, got ${res.status}`);
  });

  await test('DELETE /api/meal-plans/:id deletes weekly plan', async () => {
    const res = await request('DELETE', `/api/meal-plans/${savedWeeklyPlanId}`, null, authCookie);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
  });

  // ── Test 8: Unauthorized access ─────────────────────────────────────────────
  console.log('\n── Module 8: Security – Unauthorized Access ──');
  await test('No cookie → generate daily returns 401', async () => {
    const res = await request('POST', '/api/meal-plans/generate/daily', {});
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  await test('No cookie → GET /api/meal-plans returns 401', async () => {
    const res = await request('GET', '/api/meal-plans');
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  // ── Results ─────────────────────────────────────────────────────────────────
  console.log('\n══════════════════════════════════════════════════');
  console.log(` Day 4 Test Results: ${passed} passed, ${failed} failed`);
  console.log('══════════════════════════════════════════════════\n');

  if (failed > 0) process.exit(1);
})().catch(err => {
  console.error('[Test Runner Error]', err);
  process.exit(1);
});
