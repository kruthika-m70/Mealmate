/**
 * MealMate – Day 9 Test Suite
 * Personalized Health Dashboard & Activity Tracking
 *
 * Run: node test-health-day9.js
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
  console.log(' MealMate Day 9 – Health Tracking Test Suite');
  console.log('═══════════════════════════════════════════════════════\n');

  // ── Phase 1: Authentication & Protection ───────────────────
  console.log('── Phase 1: Authentication & Security ──────────────');
  const unAuthRes = await request('GET', '/api/health/dashboard');
  assert(unAuthRes.status === 401, 'Unauthenticated GET /api/health/dashboard rejected with 401');

  const unAuthWater = await request('POST', '/api/health/water', { quantity_ml: 250 });
  assert(unAuthWater.status === 401, 'Unauthenticated POST /api/health/water rejected with 401');

  const loginRes = await request('POST', '/api/auth/login', {
    email: 'day4test@mealmate.app',
    password: 'TestPass2026!',
  });
  assert(loginRes.status === 200, 'Login succeeds with 200');
  assert(!!authCookie, 'Auth cookie captured');

  // ── Phase 2: Estimated Targets & Configurable Goals ────────
  console.log('\n── Phase 2: Estimated Targets & Goals ──────────────');
  const targetRes = await request('GET', '/api/health/targets');
  assert(targetRes.status === 200, 'GET /api/health/targets returns 200');
  assert(targetRes.body.success === true, 'Targets response success: true');
  assert(targetRes.body.data.target_calories > 0, `Target calories calculated: ${targetRes.body.data?.target_calories}`);
  assert(targetRes.body.data.target_protein > 0, `Target protein calculated: ${targetRes.body.data?.target_protein}g`);
  assert(targetRes.body.data.is_estimated === true, 'Target contains non-medical estimated flag');
  assert(typeof targetRes.body.data.disclaimer === 'string', 'Target contains medical disclaimer');

  const goalsRes = await request('GET', '/api/health/goals');
  assert(goalsRes.status === 200, 'GET /api/health/goals returns 200');
  assert(goalsRes.body.data.water_goal_ml > 0, `Default water goal: ${goalsRes.body.data?.water_goal_ml} ml`);
  assert(goalsRes.body.data.step_goal > 0, `Default step goal: ${goalsRes.body.data?.step_goal} steps`);

  const updateGoalRes = await request('PUT', '/api/health/goals', {
    water_goal_ml: 3000,
    step_goal: 10000,
    custom_calorie_target: 2200,
  });
  assert(updateGoalRes.status === 200, 'PUT /api/health/goals returns 200');
  assert(updateGoalRes.body.data.water_goal_ml === 3000, 'Updated water goal = 3000');
  assert(updateGoalRes.body.data.step_goal === 10000, 'Updated step goal = 10000');
  assert(updateGoalRes.body.data.custom_calorie_target === 2200, 'Updated custom_calorie_target = 2200');

  // Verify custom_calorie_target applies to estimated targets
  const updatedTargets = await request('GET', '/api/health/targets');
  assert(updatedTargets.body.data.target_calories === 2200, 'Estimated target calories reflects custom target');

  // Test invalid goal inputs
  const invalidGoal = await request('PUT', '/api/health/goals', { water_goal_ml: -500 });
  assert(invalidGoal.status === 400, 'Negative water goal rejected with 400');

  // ── Phase 3: Meal Consumption & Nutrition Tracking ─────────
  console.log('\n── Phase 3: Meal Consumption & Nutrition Tracking ──');
  const todayStr = new Date().toISOString().split('T')[0];

  // Log recipe 1 (Idli: 180 kcal, 6.5g protein, 36g carbs, 3.2g fiber, 0.8g fat) as consumed
  const consumeRes = await request('POST', '/api/health/meals/consume', {
    recipe_id: 1,
    consumed_date: todayStr,
    consumption_status: 'consumed',
    meal_type: 'Breakfast',
  });
  assert(consumeRes.status === 201, 'POST /meals/consume returns 201');
  assert(consumeRes.body.data.consumption_status === 'consumed', 'Status is consumed');
  const consumptionId = consumeRes.body.data.id;

  // Log recipe 3 (Vegetable Upma: 250 kcal, 6.8g protein) as skipped
  const skipRes = await request('POST', '/api/health/meals/consume', {
    recipe_id: 3,
    consumed_date: todayStr,
    consumption_status: 'skipped',
    meal_type: 'Lunch',
  });
  assert(skipRes.status === 201, 'POST /meals/consume for skipped meal returns 201');
  assert(skipRes.body.data.consumption_status === 'skipped', 'Status is skipped');

  // Verify consumed totals only count consumed meals (not skipped meals!)
  const mealsRes = await request('GET', `/api/health/meals?date=${todayStr}`);
  assert(mealsRes.status === 200, 'GET /meals returns 200');
  assert(mealsRes.body.data.consumed_totals.calories >= 180, `Calories consumed >= 180 (got ${mealsRes.body.data?.consumed_totals?.calories})`);
  assert(mealsRes.body.data.consumed_totals.protein >= 6.5, `Protein consumed >= 6.5g (got ${mealsRes.body.data?.consumed_totals?.protein}g)`);
  assert(mealsRes.body.data.meals_consumed_count >= 1, 'At least 1 meal counted as consumed');
  assert(mealsRes.body.data.meals_skipped_count >= 1, 'At least 1 meal counted as skipped');

  // Update status of consumed meal to skipped
  const updateStatusRes = await request('PUT', `/api/health/meals/${consumptionId}/status`, {
    consumption_status: 'skipped',
  });
  assert(updateStatusRes.status === 200, 'PUT /meals/:id/status updates to skipped');

  // Change it back to consumed
  await request('PUT', `/api/health/meals/${consumptionId}/status`, { consumption_status: 'consumed' });

  // ── Phase 4: Water Intake Tracking ─────────────────────────
  console.log('\n── Phase 4: Water Intake Tracking ──────────────────');
  const waterRes1 = await request('POST', '/api/health/water', { quantity_ml: 250, recorded_date: todayStr });
  assert(waterRes1.status === 201, 'POST /api/health/water (250 ml) returns 201');
  const waterId = waterRes1.body.data.id;

  const waterRes2 = await request('POST', '/api/health/water', { quantity_ml: 500, recorded_date: todayStr });
  assert(waterRes2.status === 201, 'POST /api/health/water (500 ml) returns 201');

  const getWaterRes = await request('GET', `/api/health/water?date=${todayStr}`);
  assert(getWaterRes.status === 200, 'GET /api/health/water returns 200');
  assert(getWaterRes.body.data.total_water_ml >= 750, `Total water >= 750 ml (got ${getWaterRes.body.data?.total_water_ml})`);

  // Edit water entry
  const editWaterRes = await request('PUT', `/api/health/water/${waterId}`, { quantity_ml: 350 });
  assert(editWaterRes.status === 200, 'PUT /api/health/water/:id returns 200');
  assert(editWaterRes.body.data.quantity_ml === 350, 'Quantity updated to 350 ml');

  // Delete water entry
  const delWaterRes = await request('DELETE', `/api/health/water/${waterId}`);
  assert(delWaterRes.status === 200, 'DELETE /api/health/water/:id returns 200');

  // Invalid water input
  const invalidWater = await request('POST', '/api/health/water', { quantity_ml: -200 });
  assert(invalidWater.status === 400, 'Negative water quantity rejected with 400');

  // ── Phase 5: Step Tracking ─────────────────────────────────
  console.log('\n── Phase 5: Daily Step Tracking ────────────────────');
  const stepsRes = await request('POST', '/api/health/steps', {
    step_count: 6500,
    recorded_date: todayStr,
  });
  assert(stepsRes.status === 200, 'POST /api/health/steps returns 200');
  assert(stepsRes.body.data.step_count === 6500, 'Logged step count is 6500');
  assert(stepsRes.body.data.source === 'manual_entry', 'Marked as manual_entry');

  const getStepsRes = await request('GET', `/api/health/steps?date=${todayStr}`);
  assert(getStepsRes.status === 200, 'GET /api/health/steps returns 200');
  assert(getStepsRes.body.data.step_count === 6500, 'Retrieved steps = 6500');

  // Update step count for the same date (upsert)
  const updateStepsRes = await request('POST', '/api/health/steps', {
    step_count: 8200,
    recorded_date: todayStr,
  });
  assert(updateStepsRes.status === 200, 'Update step count returns 200');
  assert(updateStepsRes.body.data.step_count === 8200, 'Updated step count = 8200');

  // Negative steps rejected
  const badSteps = await request('POST', '/api/health/steps', { step_count: -100 });
  assert(badSteps.status === 400, 'Negative steps rejected with 400');

  // ── Phase 6: Weight Tracking ───────────────────────────────
  console.log('\n── Phase 6: Weight Tracking ────────────────────────');
  const weightRes = await request('POST', '/api/health/weight', {
    weight: 68.5,
    recorded_date: todayStr,
    notes: 'Morning weigh-in',
  });
  assert(weightRes.status === 201, 'POST /api/health/weight returns 201');
  assert(weightRes.body.data.weight === 68.5, 'Weight logged as 68.5 kg');
  const weightId = weightRes.body.data.id;

  const getWeightRes = await request('GET', '/api/health/weight');
  assert(getWeightRes.status === 200, 'GET /api/health/weight returns 200');
  assert(Array.isArray(getWeightRes.body.data), 'Weight history is array');
  assert(getWeightRes.body.data.length > 0, 'Weight history has records');

  // Update weight entry
  const editWeightRes = await request('PUT', `/api/health/weight/${weightId}`, {
    weight: 68.2,
    notes: 'Corrected morning weight',
  });
  assert(editWeightRes.status === 200, 'PUT /api/health/weight/:id returns 200');
  assert(editWeightRes.body.data.weight === 68.2, 'Weight updated to 68.2 kg');

  // Invalid weight
  const invalidWeight = await request('POST', '/api/health/weight', { weight: 5 });
  assert(invalidWeight.status === 400, 'Unrealistic weight (<10 kg) rejected with 400');

  // ── Phase 7: Daily & Weekly Reports ────────────────────────
  console.log('\n── Phase 7: Daily & Weekly Reports ─────────────────');
  const dailyReportRes = await request('GET', `/api/health/reports/daily?date=${todayStr}`);
  assert(dailyReportRes.status === 200, 'GET /reports/daily returns 200');
  assert(dailyReportRes.body.data.consumed.calories >= 180, 'Daily report has consumed calories');
  assert(dailyReportRes.body.data.consumed.water_ml >= 500, 'Daily report has consumed water');
  assert(dailyReportRes.body.data.consumed.steps === 8200, 'Daily report has steps completed');
  assert(dailyReportRes.body.data.consumed.current_weight_kg === 68.2, 'Daily report shows current weight');

  const weeklyReportRes = await request('GET', `/api/health/reports/weekly?end_date=${todayStr}`);
  assert(weeklyReportRes.status === 200, 'GET /reports/weekly returns 200');
  assert(weeklyReportRes.body.data.daily_breakdown.length === 7, 'Weekly report contains 7-day breakdown');
  assert(typeof weeklyReportRes.body.data.weekly_averages.avg_daily_calories === 'number', 'Has avg_daily_calories');
  assert(typeof weeklyReportRes.body.data.weekly_averages.avg_daily_steps === 'number', 'Has avg_daily_steps');

  // ── Phase 8: Dashboard Overview & Insights ─────────────────
  console.log('\n── Phase 8: Dashboard Overview & Insights ──────────');
  const dashRes = await request('GET', `/api/health/dashboard?date=${todayStr}`);
  assert(dashRes.status === 200, 'GET /api/health/dashboard returns 200');
  assert(dashRes.body.data.daily !== undefined, 'Dashboard has daily section');
  assert(dashRes.body.data.weekly !== undefined, 'Dashboard has weekly section');
  assert(Array.isArray(dashRes.body.data.insights), 'Dashboard has insights array');
  assert(dashRes.body.data.insights.length > 0, `Generated ${dashRes.body.data.insights.length} data-based health insights`);

  // Verify non-medical insights phrasing
  const sampleInsight = dashRes.body.data.insights[0];
  assert(typeof sampleInsight.message === 'string', 'Insight contains message');
  assert(typeof sampleInsight.category === 'string', 'Insight contains category');

  // ── Summary ───────────────────────────────────────────────
  console.log('\n═══════════════════════════════════════════════════════');
  console.log(` Day 9 Health Tests: ${passed} passed, ${failed} failed / ${total} total`);
  console.log('═══════════════════════════════════════════════════════');
  if (failed > 0) process.exit(1);
  else process.exit(0);
}

runTests().catch(err => {
  console.error('Test runner fatal error:', err);
  process.exit(1);
});
