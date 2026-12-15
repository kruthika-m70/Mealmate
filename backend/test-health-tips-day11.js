/**
 * MealMate – Day 11 Test Suite
 * Personalized Health Tips & Smart Recommendations
 *
 * Run: node test-health-tips-day11.js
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

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        if (res.headers['set-cookie']) {
          authCookie = res.headers['set-cookie'].map((c) => c.split(';')[0]).join('; ');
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
  console.log('\n=============================================================');
  console.log(' MealMate Day 11: Health Tips & Recommendations Test Suite');
  console.log('=============================================================\n');

  try {
    // 0. Test Unauthenticated Access Rejection
    console.log('--- Test 0: Security & Auth Enforcement ---');
    authCookie = '';
    const unauthRes = await request('GET', '/api/health-tips/personalized');
    assert(
      unauthRes.status === 401 || unauthRes.status === 403,
      'Reject unauthenticated access to /api/health-tips/personalized with 401/403',
      `Got ${unauthRes.status}`
    );

    // 1. Authenticate with test user
    console.log('\n--- Test 1: User Authentication ---');
    const loginRes = await request('POST', '/api/auth/login', {
      email: 'day4test@mealmate.app',
      password: 'TestPass2026!',
    });
    assert(
      loginRes.status === 200 && loginRes.body.success,
      'Login as test user (day4test@mealmate.app)',
      `Status: ${loginRes.status}`
    );

    // 2. Module 1: Personalized Health Tips
    console.log('\n--- Test 2: Personalized Health Tips (Module 1) ---');
    const personalTipsRes = await request('GET', '/api/health-tips/personalized');
    assert(
      personalTipsRes.status === 200 && personalTipsRes.body.success,
      'GET /api/health-tips/personalized succeeds',
      `Status: ${personalTipsRes.status}`
    );
    const personalTipsData = personalTipsRes.body.data;
    const personalTips = Array.isArray(personalTipsData) ? personalTipsData : (personalTipsData.tips || []);
    assert(
      Array.isArray(personalTips) && personalTips.length > 0,
      'Returns non-empty array of personalized tips based on user profile',
      `Count: ${personalTips ? personalTips.length : 0}`
    );
    if (personalTips && personalTips.length > 0) {
      const firstTip = personalTips[0];
      assert(
        firstTip.title && firstTip.category && firstTip.description,
        'Tip contains title, category, and description',
        JSON.stringify(firstTip)
      );
    }

    // 3. Category Filtering
    console.log('\n--- Test 3: Category Filtering ---');
    const categories = ['Nutrition', 'Hydration', 'Physical Activity', 'Meal Planning', 'Healthy Cooking', 'General Wellness'];
    for (const cat of categories) {
      const catRes = await request('GET', `/api/health-tips/category/${encodeURIComponent(cat)}`);
      assert(
        catRes.status === 200 && catRes.body.success && Array.isArray(catRes.body.data),
        `GET /api/health-tips/category/${cat} returns valid tips`,
        `Count: ${catRes.body.data ? catRes.body.data.length : 0}`
      );
    }

    // 4. Module 2: Goal-Based Recommendations
    console.log('\n--- Test 4: Goal-Based Recommendations (Module 2) ---');
    const goalRes = await request('GET', '/api/health-tips/goals');
    assert(
      goalRes.status === 200 && goalRes.body.success,
      'GET /api/health-tips/goals succeeds',
      `Status: ${goalRes.status}`
    );
    const goalData = goalRes.body.data;
    assert(
      goalData.userGoal !== undefined && Array.isArray(goalData.recommendations),
      'Goal recommendations contain userGoal and recommendations list',
      `User goal: ${goalData ? goalData.userGoal : 'none'}`
    );

    // 5. Module 3: Allergy-Aware Personalized Recipes
    console.log('\n--- Test 5: Personalized Recipe Recommendations (Module 3) ---');
    const recipesRes = await request('GET', '/api/health-tips/recipes');
    assert(
      recipesRes.status === 200 && recipesRes.body.success,
      'GET /api/health-tips/recipes succeeds',
      `Status: ${recipesRes.status}`
    );
    const recipeData = recipesRes.body.data;
    const recipesList = Array.isArray(recipeData) ? recipeData : (recipeData.recipes || []);
    assert(
      Array.isArray(recipesList) && recipesList.length > 0,
      'Returns recipe list matching profile criteria',
      `Recipe count: ${recipesList.length}`
    );

    // 6. Module 4: Hydration Recommendations
    console.log('\n--- Test 6: Hydration Recommendations (Module 4) ---');
    const hydrationRes = await request('GET', '/api/health-tips/hydration');
    assert(
      hydrationRes.status === 200 && hydrationRes.body.success,
      'GET /api/health-tips/hydration succeeds',
      `Status: ${hydrationRes.status}`
    );
    const hydData = hydrationRes.body.data;
    assert(
      hydData.targetMl > 0 && Array.isArray(hydData.tips),
      'Hydration response includes targetMl and dynamic tips',
      `Intake: ${hydData.consumedMl}ml / ${hydData.targetMl}ml (${hydData.percentage}%)`
    );

    // 7. Module 5: Physical Activity Recommendations
    console.log('\n--- Test 7: Physical Activity Recommendations (Module 5) ---');
    const activityRes = await request('GET', '/api/health-tips/activity');
    assert(
      activityRes.status === 200 && activityRes.body.success,
      'GET /api/health-tips/activity succeeds',
      `Status: ${activityRes.status}`
    );
    const actData = activityRes.body.data;
    assert(
      actData.stepGoal > 0 && Array.isArray(actData.recommendations),
      'Activity response includes stepGoal and actionable suggestions',
      `Steps: ${actData.currentSteps} / ${actData.stepGoal}`
    );

    // 8. Module 6: Daily Health Insights
    console.log('\n--- Test 8: Daily Health Insights (Module 6) ---');
    const dailyRes = await request('GET', '/api/health-tips/insights/daily');
    assert(
      dailyRes.status === 200 && dailyRes.body.success,
      'GET /api/health-tips/insights/daily succeeds',
      `Status: ${dailyRes.status}`
    );
    const dailyData = dailyRes.body.data;
    assert(
      dailyData.date && Array.isArray(dailyData.insights),
      'Daily insights include date and structured insight items',
      `Insight items: ${dailyData.insights ? dailyData.insights.length : 0}`
    );

    // 9. Module 7: Weekly Health Insights
    console.log('\n--- Test 9: Weekly Health Insights (Module 7) ---');
    const weeklyRes = await request('GET', '/api/health-tips/insights/weekly');
    assert(
      weeklyRes.status === 200 && weeklyRes.body.success,
      'GET /api/health-tips/insights/weekly succeeds',
      `Status: ${weeklyRes.status}`
    );
    const weeklyData = weeklyRes.body.data;
    assert(
      weeklyData.summary && Array.isArray(weeklyData.insights),
      'Weekly insights include summary stats and multi-day trend insights',
      `Average daily steps: ${weeklyData.summary ? weeklyData.summary.avgDailySteps : 0}`
    );

    // 10. Module 8: Save, Manage & Feedback
    console.log('\n--- Test 10: Save, Manage & Feedback (Module 8) ---');
    // First find a health tip id to save
    let tipToSave = personalTips && personalTips.length > 0 ? personalTips[0].id : null;
    if (!tipToSave) {
      const allTips = await request('GET', '/api/health-tips/category/Nutrition');
      if (allTips.body.data && allTips.body.data.length > 0) {
        tipToSave = allTips.body.data[0].id;
      }
    }

    assert(tipToSave !== null, 'Found an existing master tip id to test save/feedback', `Tip ID: ${tipToSave}`);

    if (tipToSave) {
      // Save tip
      const saveRes = await request('POST', '/api/health-tips/saved', { health_tip_id: tipToSave });
      assert(
        saveRes.status === 200 || saveRes.status === 201,
        'POST /api/health-tips/saved saves tip successfully',
        `Status: ${saveRes.status}`
      );

      // Verify it shows up in saved tips
      const getSavedRes = await request('GET', '/api/health-tips/saved');
      assert(
        getSavedRes.status === 200 && getSavedRes.body.success && Array.isArray(getSavedRes.body.data),
        'GET /api/health-tips/saved returns saved tips list',
        `Saved count: ${getSavedRes.body.data ? getSavedRes.body.data.length : 0}`
      );
      const isSaved = getSavedRes.body.data.some((t) => t.id === tipToSave || t.health_tip_id === tipToSave);
      assert(isSaved, 'Saved tip is present in user saved list');

      // Record feedback
      const feedbackRes = await request('POST', '/api/health-tips/feedback', {
        health_tip_id: tipToSave,
        is_helpful: true,
        feedback_text: 'Helpful and easy to implement in my daily routine!',
      });
      assert(
        feedbackRes.status === 200 && feedbackRes.body.success,
        'POST /api/health-tips/feedback records helpful feedback',
        `Status: ${feedbackRes.status}`
      );

      // Remove saved tip
      const removeRes = await request('DELETE', `/api/health-tips/saved/${tipToSave}`);
      assert(
        removeRes.status === 200 && removeRes.body.success,
        'DELETE /api/health-tips/saved/:id removes saved tip',
        `Status: ${removeRes.status}`
      );
    }

  } catch (err) {
    console.error('Unexpected error during test execution:', err);
    failed++;
  }

  console.log('\n=============================================================');
  console.log(` Test Summary: Total: ${total} | Passed: ${passed} | Failed: ${failed}`);
  console.log('=============================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests();
