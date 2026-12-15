/**
 * test-cooking-assistant-day5.js
 * Day 5 – Automated Verification Suite for Hybrid Smart Cooking Assistant.
 *
 * Tests:
 *  1. GET /api/cooking/recipe/:id/guidance returns prep instructions, methods, times, and tips
 *  2. POST /api/cooking/substitutions returns safe culinary alternatives with conversion ratios
 *  3. POST /api/cooking/substitutions prioritizes allergy validation (Peanuts / Dairy / Soy)
 *  4. POST /api/cooking/substitutions validates dietary preference (Vegetarian / Vegan)
 *  5. GET /api/cooking/methods returns all 7 core cooking techniques with complete specifications
 *  6. GET /api/cooking/tips/:id returns tailored healthy cooking recommendations
 *  7. POST /api/cooking/chat handles recipe context and returns clear guidance
 *  8. POST /api/cooking/chat handles oil-free / less oil culinary queries
 *  9. POST /api/cooking/chat handles protein enhancement queries
 * 10. GET /api/cooking/chat/:recipeId retrieves persistent chat history from MySQL
 * 11. Error handling: invalid recipe ID rejected with 400/404
 * 12. Error handling: empty chat message rejected with 400
 *
 * Run from: cd backend && node test-cooking-assistant-day5.js
 */
'use strict';

const http = require('http');

const TEST_EMAIL = 'day4test@mealmate.app';
const TEST_PASSWORD = 'TestPass2026!';

let authCookie = '';

// ─── HTTP Helper ──────────────────────────────────────────────────────────────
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
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        const setCookie = res.headers['set-cookie'];
        const json = (() => {
          try {
            return JSON.parse(data);
          } catch {
            return {};
          }
        })();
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

(async () => {
  console.log('\n══════════════════════════════════════════════════');
  console.log(' MealMate Day 5 – Hybrid Smart Cooking Assistant Tests');
  console.log('══════════════════════════════════════════════════\n');

  // Setup: Login to acquire authenticated user cookie with Day 2 profile context
  console.log('── Setup: Authenticating test user with Vegetarian & Allergy profile ──');
  const loginRes = await request('POST', '/api/auth/login', {
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
  });
  assert(loginRes.status === 200, `Login failed: ${loginRes.status}`);
  authCookie = (loginRes.setCookie?.[0] || '').split(';')[0];
  assert(authCookie, 'Authentication cookie missing');
  console.log('  ✅  Logged in. Session cookie acquired.\n');

  // Module A: Recipe Guidance
  console.log('── Module A: Smart Recipe Preparation Guidance ──');
  await test('GET /api/cooking/recipe/1/guidance returns preparation guidance', async () => {
    const res = await request('GET', '/api/cooking/recipe/1/guidance', null, authCookie);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    const g = res.body.data;
    assert(g.recipe_id === 1, 'Wrong recipe ID');
    assert(Array.isArray(g.instructions) && g.instructions.length > 0, 'instructions missing');
    assert(Array.isArray(g.recommended_methods) && g.recommended_methods.length > 0, 'recommended_methods missing');
    assert(Array.isArray(g.ingredient_prep_guidance) && g.ingredient_prep_guidance.length > 0, 'ingredient_prep_guidance missing');
    assert(g.total_time === g.preparation_time + g.cooking_time, 'total_time mismatch');
  });

  // Module B: Ingredient Substitutions
  console.log('\n── Module B: Ingredient Substitution Assistant ──');
  await test('POST /api/cooking/substitutions returns safe alternatives with ratios', async () => {
    const res = await request('POST', '/api/cooking/substitutions', { ingredient_name: 'Butter' }, authCookie);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    const data = res.body.data;
    assert(Array.isArray(data) && data.length > 0, 'Substitutions data should not be empty');
    const butterEntry = data[0];
    assert(butterEntry.ingredient === 'Butter', 'Entry should be Butter');
    assert(butterEntry.safe_alternatives_count > 0, 'Should have safe alternatives');
    const firstAlt = butterEntry.alternatives[0];
    assert(firstAlt.name && firstAlt.ratio && firstAlt.health_benefit, 'Alternative missing required fields');
  });

  await test('POST /api/cooking/substitutions filters out or flags profile allergens', async () => {
    // User profile has Peanuts allergy. Requesting substitutions for Peanuts:
    const res = await request('POST', '/api/cooking/substitutions', { ingredient_name: 'Peanuts' }, authCookie);
    assert(res.status === 200, 'Expected 200');
    const data = res.body.data;
    assert(data.length > 0, 'Should find peanut substitutions');
    const alternatives = data[0].alternatives;
    // Sunflower and pumpkin seeds should be safe and recommended
    const sunflowerSeed = alternatives.find((a) => a.name.includes('Sunflower'));
    assert(sunflowerSeed && sunflowerSeed.is_safe, 'Sunflower seeds should be safe replacement for peanuts');
  });

  await test('POST /api/cooking/substitutions respects user dietary preference', async () => {
    // User is Vegetarian. Checking substitutions for paneer:
    const res = await request('POST', '/api/cooking/substitutions', { ingredient_name: 'Paneer' }, authCookie);
    assert(res.status === 200, 'Expected 200');
    const data = res.body.data;
    assert(data.length > 0, 'Should find paneer substitutions');
    const tofuAlt = data[0].alternatives.find((a) => a.name.includes('Tofu'));
    assert(tofuAlt && tofuAlt.is_safe, 'Tofu should be safe and recommended');
  });

  // Module C: Healthy Cooking Recommendations
  console.log('\n── Module C: Healthy Cooking Recommendations ──');
  await test('GET /api/cooking/tips/1 returns tailored healthy recommendations', async () => {
    const res = await request('GET', '/api/cooking/tips/1', null, authCookie);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(Array.isArray(res.body.data) && res.body.data.length >= 3, 'Should return at least 3 tips');
    const firstTip = res.body.data[0];
    assert(firstTip.title && firstTip.tip, 'Tip missing title or description');
  });

  // Module D: Cooking Methods
  console.log('\n── Module D: Cooking Method Explanation ──');
  await test('GET /api/cooking/methods returns all 7 core methods with full specifications', async () => {
    const res = await request('GET', '/api/cooking/methods');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    const methods = res.body.data;
    assert(Array.isArray(methods) && methods.length === 7, `Expected 7 methods, got ${methods.length}`);
    const requiredMethods = ['steaming', 'boiling', 'grilling', 'roasting', 'baking', 'sauteing', 'stir-frying'];
    for (const reqId of requiredMethods) {
      const found = methods.find((m) => m.id === reqId);
      assert(found, `Method ${reqId} not found`);
      assert(found.meaning && found.how_to && found.when_to_use && found.healthy_considerations, `Method ${reqId} incomplete`);
    }
  });

  // Module E & F: Hybrid AI Cooking Chat
  console.log('\n── Module E & F: Hybrid AI Cooking Chat & Safety Engine ──');
  await test('POST /api/cooking/chat responds to general recipe cooking question', async () => {
    const res = await request(
      'POST',
      '/api/cooking/chat',
      { message: 'How can I make this recipe healthier?', recipe_id: 1 },
      authCookie
    );
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.data.message && res.body.data.message.length > 20, 'Response message too short');
    assert(res.body.data.source, 'Response source must be specified');
  });

  await test('POST /api/cooking/chat answers oil reduction query with actionable steps', async () => {
    const res = await request(
      'POST',
      '/api/cooking/chat',
      { message: 'Can I prepare this recipe without oil?', recipe_id: 1 },
      authCookie
    );
    assert(res.status === 200, 'Expected 200');
    assert(res.body.data.message.toLowerCase().includes('oil'), 'Answer should directly address oil reduction');
  });

  await test('POST /api/cooking/chat answers protein enhancement query matching user diet', async () => {
    const res = await request(
      'POST',
      '/api/cooking/chat',
      { message: 'How can I increase protein in this meal?', recipe_id: 1 },
      authCookie
    );
    assert(res.status === 200, 'Expected 200');
    assert(res.body.data.message.toLowerCase().includes('protein'), 'Answer should address protein');
  });

  await test('GET /api/cooking/chat/:recipeId retrieves persistent chat history', async () => {
    const res = await request('GET', '/api/cooking/chat/1', null, authCookie);
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(Array.isArray(res.body.data) && res.body.data.length >= 2, 'Should have saved chat messages in MySQL');
    const roles = res.body.data.map((m) => m.role);
    assert(roles.includes('user') && roles.includes('assistant'), 'Should contain both user and assistant roles');
  });

  // Module G & Security Validation
  console.log('\n── Error Handling & Security ──');
  await test('Invalid recipe ID is rejected with 400 Bad Request', async () => {
    const res = await request('GET', '/api/cooking/recipe/invalid/guidance');
    assert(res.status === 400, `Expected 400, got ${res.status}`);
  });

  await test('Empty message to chat endpoint is rejected with 400', async () => {
    const res = await request('POST', '/api/cooking/chat', { message: '   ' }, authCookie);
    assert(res.status === 400, `Expected 400, got ${res.status}`);
  });

  console.log('\n══════════════════════════════════════════════════');
  console.log(` Day 5 Assistant Test Results: ${passed} passed, ${failed} failed`);
  console.log('══════════════════════════════════════════════════\n');

  if (failed > 0) process.exit(1);
})().catch((err) => {
  console.error('[Day 5 Assistant Runner Error]:', err);
  process.exit(1);
});
