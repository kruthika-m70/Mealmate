/**
 * MealMate – Day 10 Test Suite
 * Advanced Nutrition Management
 *
 * Run: node test-nutrition-day10.js
 * Requires: backend server running on localhost:5000
 *           Test user: day4test@mealmate.app / TestPass2026!
 */
require('dotenv').config();
const http = require('http');

let authCookie = '';

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const options = {
      hostname: 'localhost',
      port: 5000,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(authCookie ? { Cookie: authCookie } : {}),
        ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
      },
    };

    const req = http.request(options, res => {
      let data = '';
      res.on('data', chunk => (data += chunk));
      res.on('end', () => {
        if (res.headers['set-cookie']) {
          authCookie = res.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
        }
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

let passed = 0;
let failed = 0;
let total = 0;

function assert(condition, label, details = '') {
  total++;
  if (condition) {
    console.log(`  ✅ PASS [${total}] ${label}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL [${total}] ${label}${details ? ' → ' + details : ''}`);
    failed++;
  }
}

async function runTests() {
  console.log('═══════════════════════════════════════════════════════');
  console.log(' MealMate Day 10 – Advanced Nutrition Test Suite');
  console.log('═══════════════════════════════════════════════════════\n');

  // ── Phase 1: Authentication & Security ───────────────────
  console.log('── Phase 1: Authentication & Security ──────────────');
  const unAuthGoals = await request('GET', '/api/nutrition/goals');
  assert(unAuthGoals.status === 401, 'Unauthenticated GET /api/nutrition/goals returns 401');

  const unAuthConsumption = await request('POST', '/api/nutrition/consumption', { recipe_id: 1 });
  assert(unAuthConsumption.status === 401, 'Unauthenticated POST /api/nutrition/consumption returns 401');

  const loginRes = await request('POST', '/api/auth/login', {
    email: 'day4test@mealmate.app',
    password: 'TestPass2026!',
  });
  assert(loginRes.status === 200, 'Login succeeds with 200');
  assert(!!authCookie, 'Auth cookie captured');

  // ── Phase 2: Personalized Nutrition Targets ───────────────
  console.log('\n── Phase 2: Personalized Nutrition Targets ─────────');
  const targetsRes = await request('GET', '/api/nutrition/goals');
  assert(targetsRes.status === 200, 'GET /api/nutrition/goals returns 200');
  assert(targetsRes.body.success === true, 'Response success: true');
  assert(targetsRes.body.data.targets.calories > 0, `Target calories calculated: ${targetsRes.body.data?.targets?.calories}`);
  assert(targetsRes.body.data.targets.protein > 0, `Target protein calculated: ${targetsRes.body.data?.targets?.protein}g`);
  assert(typeof targetsRes.body.data.disclaimer === 'string', 'Targets include non-medical disclaimer');
  assert(targetsRes.body.data.micronutrient_guidelines !== undefined, 'Includes micronutrient guidelines');

  // Update goals
  const updateGoalsRes = await request('PUT', '/api/nutrition/goals', {
    calories_target: 2150,
    protein_target: 95.0,
    carbohydrates_target: 260.0,
    fat_target: 65.0,
    fiber_target: 30.0,
  });
  assert(updateGoalsRes.status === 200, 'PUT /api/nutrition/goals returns 200');
  assert(updateGoalsRes.body.data.calories_target === 2150, 'Updated calories target is 2150');
  assert(updateGoalsRes.body.data.protein_target === 95.0, 'Updated protein target is 95g');

  // Invalid targets validation
  const badCal = await request('PUT', '/api/nutrition/goals', {
    calories_target: 200, // unrealistic low
    protein_target: 90,
    carbohydrates_target: 200,
    fat_target: 60,
    fiber_target: 25,
  });
  assert(badCal.status === 400, 'Calories < 800 rejected with 400');

  // ── Phase 3: Detailed Recipe Nutritional Information ───────
  console.log('\n── Phase 3: Detailed Recipe Nutrition Information ──');
  const recipeNutRes = await request('GET', '/api/nutrition/recipes/1'); // Idli
  assert(recipeNutRes.status === 200, 'GET /api/nutrition/recipes/1 returns 200');
  assert(recipeNutRes.body.data.id === 1, 'Recipe ID matches 1');
  assert(recipeNutRes.body.data.per_serving.calories.value > 0, 'Has per-serving calories');
  assert(recipeNutRes.body.data.per_serving.saturated_fat.value !== undefined, 'Has saturated_fat information');
  assert(recipeNutRes.body.data.per_serving.sodium.value !== undefined, 'Has sodium information');
  assert(recipeNutRes.body.data.full_recipe.calories.value > 0, 'Has full-recipe calories calculation');
  assert(typeof recipeNutRes.body.data.data_completeness_percentage === 'number', 'Shows data completeness percentage');

  const invalidRecipe = await request('GET', '/api/nutrition/recipes/99999');
  assert(invalidRecipe.status === 404, 'Non-existent recipe returns 404');

  // ── Phase 4: Daily Food Intake Tracking ────────────────────
  console.log('\n── Phase 4: Daily Food Intake Tracking ─────────────');
  const todayStr = new Date().toISOString().split('T')[0];

  // 1. Log Breakfast: 2 servings of Idli (recipe 1: 180 kcal/serving * 2 = 360 kcal)
  const logRes1 = await request('POST', '/api/nutrition/consumption', {
    recipe_id: 1,
    meal_category: 'Breakfast',
    servings: 2,
    consumed_date: todayStr,
    consumed_time: '08:30:00',
  });
  assert(logRes1.status === 201, 'POST /consumption (Breakfast Idli x2) returns 201');
  assert(logRes1.body.data.servings === 2, 'Servings = 2');
  assert(logRes1.body.data.nutrition_consumed.calories.value === 360, 'Calories scaled correctly (180 * 2 = 360)');
  const consumptionId = logRes1.body.data.id;

  // 2. Log Lunch: 1.5 servings of Dal Rice (recipe 8: 320 kcal * 1.5 = 480 kcal)
  const logRes2 = await request('POST', '/api/nutrition/consumption', {
    recipe_id: 8,
    meal_category: 'Lunch',
    servings: 1.5,
    consumed_date: todayStr,
    consumed_time: '13:15:00',
  });
  assert(logRes2.status === 201, 'POST /consumption (Lunch Dal Rice x1.5) returns 201');
  assert(logRes2.body.data.nutrition_consumed.calories.value === 480, 'Calories scaled correctly (320 * 1.5 = 480)');

  // 3. Get Consumption List
  const listRes = await request('GET', `/api/nutrition/consumption?date=${todayStr}`);
  assert(listRes.status === 200, 'GET /consumption returns 200');
  assert(listRes.body.count >= 2, `Consumption count >= 2 (got ${listRes.body.count})`);

  // 4. Edit Consumption (change servings to 1.5)
  const editRes = await request('PUT', `/api/nutrition/consumption/${consumptionId}`, {
    servings: 1.5,
    meal_category: 'Breakfast',
  });
  assert(editRes.status === 200, 'PUT /consumption/:id returns 200');
  assert(editRes.body.data.servings === 1.5, 'Updated servings = 1.5');

  // 5. Test invalid servings
  const badServings = await request('POST', '/api/nutrition/consumption', {
    recipe_id: 1,
    servings: -2,
  });
  assert(badServings.status === 400, 'Negative servings rejected with 400');

  // ── Phase 5: Daily Nutrition Summary ───────────────────────
  console.log('\n── Phase 5: Daily Nutrition Summary ────────────────');
  const summaryRes = await request('GET', `/api/nutrition/daily-summary?date=${todayStr}`);
  assert(summaryRes.status === 200, 'GET /daily-summary returns 200');
  assert(summaryRes.body.data.macros.calories.consumed > 0, 'Consumed calories aggregated');
  assert(summaryRes.body.data.macros.protein.consumed > 0, 'Consumed protein aggregated');
  assert(summaryRes.body.data.macros.calories.percentage > 0, 'Calorie percentage calculated');
  assert(['below_target', 'within_target', 'above_target'].includes(summaryRes.body.data.macros.calories.status), 'Valid calorie status');
  assert(summaryRes.body.data.micronutrients.sodium.consumed !== null, 'Aggregates sodium consumed');
  assert(summaryRes.body.data.micronutrients.calcium.consumed !== null, 'Aggregates calcium consumed');

  // ── Phase 6: Meal-Wise Nutrition Analysis ──────────────────
  console.log('\n── Phase 6: Meal-Wise Nutrition Analysis ───────────');
  const mealAnalysisRes = await request('GET', `/api/nutrition/meal-analysis?date=${todayStr}`);
  assert(mealAnalysisRes.status === 200, 'GET /meal-analysis returns 200');
  assert(Array.isArray(mealAnalysisRes.body.data.meals), 'Meals is array');
  assert(mealAnalysisRes.body.data.meals.length === 5, 'Includes 5 meal categories');

  const breakfastMeal = mealAnalysisRes.body.data.meals.find(m => m.meal_category === 'Breakfast');
  assert(breakfastMeal !== undefined, 'Breakfast category found');
  assert(breakfastMeal.calories > 0, 'Breakfast has calories');
  assert(breakfastMeal.contribution_percentage > 0, 'Breakfast has contribution percentage');

  // ── Phase 7: Nutrition Balance Analysis ────────────────────
  console.log('\n── Phase 7: Nutrition Balance Analysis ─────────────');
  const balanceRes = await request('GET', `/api/nutrition/analysis?date=${todayStr}`);
  assert(balanceRes.status === 200, 'GET /analysis returns 200');
  assert(balanceRes.body.data.macro_distribution !== undefined, 'Contains macro_distribution');
  assert(typeof balanceRes.body.data.macro_distribution.protein_pct === 'number', 'Protein energy % calculated');
  assert(Array.isArray(balanceRes.body.data.observations), 'Observations is array');
  assert(balanceRes.body.data.observations.length > 0, 'Generated nutritional balance observations');

  // ── Phase 8: Personalized Nutrition Suggestions ───────────
  console.log('\n── Phase 8: Personalized Nutrition Suggestions ─────');
  const suggestionsRes = await request('GET', `/api/nutrition/suggestions?date=${todayStr}`);
  assert(suggestionsRes.status === 200, 'GET /suggestions returns 200');
  assert(Array.isArray(suggestionsRes.body.data.suggestions), 'Suggestions is array');
  if (suggestionsRes.body.data.suggestions.length > 0) {
    const firstSug = suggestionsRes.body.data.suggestions[0];
    assert(typeof firstSug.category === 'string', 'Suggestion has category');
    assert(Array.isArray(firstSug.recipes), 'Suggestion has recipes array');
  } else {
    assert(true, 'No deficits active (suggestions empty, valid)');
  }

  // ── Phase 9: Weekly Nutrition Report ───────────────────────
  console.log('\n── Phase 9: Weekly Nutrition Report ────────────────');
  const weeklyRes = await request('GET', `/api/nutrition/reports/weekly?end_date=${todayStr}`);
  assert(weeklyRes.status === 200, 'GET /reports/weekly returns 200');
  assert(weeklyRes.body.data.daily_trends.length === 7, 'Weekly report contains 7 daily trends');
  assert(weeklyRes.body.data.tracked_days >= 1, `Tracked days >= 1 (got ${weeklyRes.body.data?.tracked_days})`);
  assert(typeof weeklyRes.body.data.weekly_averages.avg_daily_calories === 'number', 'Calculates avg_daily_calories');
  assert(typeof weeklyRes.body.data.weekly_averages.avg_daily_protein === 'number', 'Calculates avg_daily_protein');

  // ── Phase 10: Clean Deletion & Missing Data Check ──────────
  console.log('\n── Phase 10: Deletion & Edge Cases ─────────────────');
  const delRes = await request('DELETE', `/api/nutrition/consumption/${consumptionId}`);
  assert(delRes.status === 200, 'DELETE /consumption/:id returns 200');

  const delNotFound = await request('DELETE', '/api/nutrition/consumption/999999');
  assert(delNotFound.status === 404, 'Deleting non-existent consumption returns 404');

  // ── Summary ───────────────────────────────────────────────
  console.log('\n═══════════════════════════════════════════════════════');
  console.log(` Day 10 Nutrition Tests: ${passed} passed, ${failed} failed / ${total} total`);
  console.log('═══════════════════════════════════════════════════════');
  if (failed > 0) process.exit(1);
  else process.exit(0);
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
