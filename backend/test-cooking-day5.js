/**
 * test-cooking-day5.js
 * Day 5 – Automated Verification Suite for Interactive Cooking Guidance Module.
 *
 * Tests:
 *  1. GET /api/recipes/1 returns valid cooking_time (number) and cooking_tips (array)
 *  2. Instructions array has clear, actionable cooking steps
 *  3. Ingredients list contains valid names, quantities, and units
 *  4. Serving size recalculation mathematics (handles integers, decimals, fractions like 1/2, 1/4)
 *  5. Progress calculation formula (0%, 50%, 100%)
 *  6. Smart timer minute extraction from instruction text
 *  7. All 24 seeded recipes across all categories have cooking times and chef tips
 *  8. Invalid non-numeric recipe ID returns 400
 *  9. Nonexistent recipe ID returns 404
 * 10. Cooking guidance works seamlessly without requiring authentication (publicly accessible)
 *
 * Run from: cd backend && node test-cooking-day5.js
 */
'use strict';

const http = require('http');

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
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        const json = (() => {
          try {
            return JSON.parse(data);
          } catch {
            return {};
          }
        })();
        resolve({ status: res.statusCode, body: json });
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

// ─── Serving size recalculation logic test mirror ─────────────────────────────
const parseQuantity = (qtyStr) => {
  if (!qtyStr) return null;
  const str = String(qtyStr).trim();
  if (str.includes('/')) {
    const parts = str.split('/');
    if (parts.length === 2) {
      const num = parseFloat(parts[0]);
      const den = parseFloat(parts[1]);
      if (!isNaN(num) && !isNaN(den) && den !== 0) return num / den;
    }
  }
  const val = parseFloat(str);
  return isNaN(val) ? null : val;
};

const scaleQuantity = (rawQty, baseServings, newServings) => {
  const numeric = parseQuantity(rawQty);
  if (numeric === null) return rawQty; // "as required"
  const ratio = newServings / baseServings;
  const scaled = numeric * ratio;
  return Number.isInteger(scaled) ? String(scaled) : String(parseFloat(scaled.toFixed(2)));
};

// ─── Smart timer minute extractor test mirror ─────────────────────────────────
const extractSuggestedMinutes = (stepText) => {
  if (!stepText) return null;
  const match = stepText.match(/(\d+)(?:\s*-\s*\d+)?\s*(?:minutes|minute|mins|min)\b/i);
  return match && match[1] ? parseInt(match[1], 10) : null;
};

// ─── Test Suite Execution ─────────────────────────────────────────────────────
(async () => {
  console.log('\n══════════════════════════════════════════════════');
  console.log(' MealMate Day 5 – Interactive Cooking Guidance Tests');
  console.log('══════════════════════════════════════════════════\n');

  // Test 1: Recipe details API delivers cooking_time and cooking_tips
  await test('GET /api/recipes/1 returns cooking_time and cooking_tips', async () => {
    const res = await request('GET', '/api/recipes/1');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    const r = res.body.data;
    assert(r, 'Recipe data missing');
    assert(typeof r.cooking_time === 'number' && r.cooking_time >= 0, 'cooking_time should be a non-negative number');
    assert(Array.isArray(r.cooking_tips) && r.cooking_tips.length > 0, 'cooking_tips should be a non-empty array');
  });

  // Test 2: Instructions array
  await test('Recipe contains structured instructions array with multiple steps', async () => {
    const res = await request('GET', '/api/recipes/1');
    const r = res.body.data;
    assert(Array.isArray(r.instructions), 'instructions should be an array');
    assert(r.instructions.length >= 3, `Expected at least 3 steps, found ${r.instructions.length}`);
    assert(typeof r.instructions[0] === 'string' && r.instructions[0].length > 10, 'Step should be descriptive');
  });

  // Test 3: Ingredients list
  await test('Recipe contains ingredients with name, quantity, and unit', async () => {
    const res = await request('GET', '/api/recipes/1');
    const r = res.body.data;
    assert(Array.isArray(r.ingredients) && r.ingredients.length > 0, 'ingredients should not be empty');
    const firstIng = r.ingredients[0];
    assert(firstIng.name, 'Ingredient should have a name');
    assert(firstIng.quantity !== undefined, 'Ingredient should have quantity');
    assert(firstIng.unit !== undefined, 'Ingredient should have unit');
  });

  // Test 4: Fractional Serving Size recalculation
  await test('Serving size adjustment math accurately scales integers, decimals & fractions', async () => {
    // 2 servings -> 4 servings (doubled)
    assert(scaleQuantity('1', 2, 4) === '2', '1 cup doubled should be 2');
    assert(scaleQuantity('1/2', 2, 4) === '1', '1/2 cup doubled should be 1');
    assert(scaleQuantity('1/4', 2, 4) === '0.5', '1/4 cup doubled should be 0.5');
    assert(scaleQuantity('1.5', 2, 4) === '3', '1.5 cups doubled should be 3');

    // 2 servings -> 1 serving (halved)
    assert(scaleQuantity('1', 2, 1) === '0.5', '1 cup halved should be 0.5');
    assert(scaleQuantity('1/2', 2, 1) === '0.25', '1/2 cup halved should be 0.25');

    // Qualitative quantity preservation
    assert(scaleQuantity('as required', 2, 4) === 'as required', 'Qualitative quantities must not be altered');
    assert(scaleQuantity('to taste', 2, 6) === 'to taste', 'To taste must be preserved');
  });

  // Test 5: Cooking progress percentage calculation
  await test('Cooking progress percentage reflects completion accurately', async () => {
    const calcProgress = (done, total) => (total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0);
    assert(calcProgress(0, 7) === 0, '0 steps done should be 0%');
    assert(calcProgress(3, 6) === 50, '3 of 6 steps should be 50%');
    assert(calcProgress(7, 7) === 100, 'All steps done should be 100%');
  });

  // Test 6: Smart timer minute suggestion from text
  await test('Smart timer extracts minutes accurately from step instructions', async () => {
    assert(extractSuggestedMinutes('Steam in an idli steamer on medium heat for 10-12 minutes until clean.') === 10);
    assert(extractSuggestedMinutes('Simmer on low flame for 15 minutes.') === 15);
    assert(extractSuggestedMinutes('Sauté vegetables for 5 mins.') === 5);
    assert(extractSuggestedMinutes('Mix thoroughly with salt.') === null);
  });

  // Test 7: All 24 recipes have cooking_time and cooking_tips
  await test('All 24 recipes across all categories have cooking times and tips', async () => {
    const res = await request('GET', '/api/recipes');
    assert(res.status === 200, 'GET /api/recipes failed');
    const recipes = res.body.data;
    assert(recipes.length === 24, `Expected 24 recipes, got ${recipes.length}`);

    for (const r of recipes) {
      assert(typeof r.cooking_time === 'number', `Recipe ${r.name} missing cooking_time`);
      assert(Array.isArray(r.cooking_tips) && r.cooking_tips.length > 0, `Recipe ${r.name} missing cooking_tips`);
      assert(r.preparation_time > 0, `Recipe ${r.name} invalid preparation_time`);
    }
  });

  // Test 8: Invalid non-numeric recipe ID returns 400
  await test('Invalid non-numeric recipe ID is rejected with 400 Bad Request', async () => {
    const res = await request('GET', '/api/recipes/abc');
    assert(res.status === 400, `Expected 400, got ${res.status}`);
  });

  // Test 9: Nonexistent recipe ID returns 404
  await test('Nonexistent recipe ID returns 404 Not Found', async () => {
    const res = await request('GET', '/api/recipes/99999');
    assert(res.status === 404, `Expected 404, got ${res.status}`);
  });

  // Test 10: Public accessibility
  await test('Cooking guide data is accessible without forcing authentication', async () => {
    const res = await request('GET', '/api/recipes/2');
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(res.body.data.name === 'Vegetable Dosa', 'Should return Vegetable Dosa');
  });

  console.log('\n══════════════════════════════════════════════════');
  console.log(` Day 5 Test Results: ${passed} passed, ${failed} failed`);
  console.log('══════════════════════════════════════════════════\n');

  if (failed > 0) process.exit(1);
})().catch((err) => {
  console.error('[Day 5 Test Runner Error]:', err);
  process.exit(1);
});

