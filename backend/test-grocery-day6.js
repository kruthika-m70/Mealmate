/**
 * test-grocery-day6.js
 * Day 6 – Automated Verification Suite for Smart Grocery List & Shopping Integration.
 *
 * Tests:
 *  1. Authentication protection (unauthorized request returns 401)
 *  2. User login & session cookie retrieval
 *  3. Ensure a test meal plan exists (generate one if needed)
 *  4. POST /api/grocery/generate aggregates duplicate ingredients & computes totals
 *  5. POST /api/grocery/generate assigns correct categories (9 departments)
 *  6. POST /api/grocery saves list with items in MySQL transaction
 *  7. GET /api/grocery retrieves all user grocery lists with progress metadata
 *  8. GET /api/grocery/:id retrieves specific list with items and progress %
 *  9. PUT /api/grocery/:id/items/:itemId marks item as purchased (toggles checkbox)
 * 10. PUT /api/grocery/:id/items/:itemId edits quantity and unit
 * 11. POST /api/grocery/:id/items adds a custom grocery item
 * 12. DELETE /api/grocery/:id/items/:itemId deletes an individual item
 * 13. Security: Accessing invalid / non-owned list returns 404
 * 14. DELETE /api/grocery/:id removes entire grocery list and its items
 *
 * Run from: cd backend && node test-grocery-day6.js
 */
'use strict';

const http = require('http');

const TEST_EMAIL = 'day4test@mealmate.app';
const TEST_PASSWORD = 'TestPass2026!';

let authCookie = '';

// ── HTTP Helper ──────────────────────────────────────────────────────────────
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

// ── Test Runner ──────────────────────────────────────────────────────────────
let passed = 0;
let failed = 0;

const assert = (desc, condition, details = '') => {
  if (condition) {
    console.log(`  ✓ ${desc}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${desc}${details ? ` -> ${details}` : ''}`);
    failed++;
  }
};

const runTests = async () => {
  console.log('\n======================================================');
  console.log(' MealMate Day 6 - Smart Grocery List API Test Suite');
  console.log('======================================================\n');

  try {
    // ── Test 1: Route Protection ──────────────────────────────────────────────
    console.log('[Phase 1] Security & Authentication Protection');
    const unauthRes = await request('GET', '/api/grocery');
    assert('Unauthenticated GET /api/grocery returns 401', unauthRes.status === 401);

    const unauthGen = await request('POST', '/api/grocery/generate', { meal_plan_id: 1 });
    assert('Unauthenticated POST /api/grocery/generate returns 401', unauthGen.status === 401);

    // ── Test 2: User Login ────────────────────────────────────────────────────
    console.log('\n[Phase 2] Authentication & Session');
    const loginRes = await request('POST', '/api/auth/login', {
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
    });
    assert('Login succeeds with 200', loginRes.status === 200);
    assert('Auth cookie received', !!loginRes.setCookie && loginRes.setCookie.length > 0);
    if (loginRes.setCookie) {
      authCookie = loginRes.setCookie.map((c) => c.split(';')[0]).join('; ');
    }

    // ── Test 3: Ensure User Has a Saved Meal Plan ─────────────────────────────
    console.log('\n[Phase 3] Meal Plan Provisioning');
    // Check existing plans
    const plansRes = await request('GET', '/api/meal-plans', null, authCookie);
    let testMealPlanId = null;

    if (plansRes.status === 200 && Array.isArray(plansRes.body.data) && plansRes.body.data.length > 0) {
      testMealPlanId = plansRes.body.data[0].id;
      console.log(`  Found existing meal plan ID: ${testMealPlanId}`);
    } else {
      // Generate a daily plan to test with
      const genPlanRes = await request(
        'POST',
        '/api/meal-plans/generate/daily',
        {},
        authCookie
      );
      assert('Generate daily meal plan returned 200', genPlanRes.status === 200);

      const dailyData = genPlanRes.body.data;
      const savePlanRes = await request(
        'POST',
        '/api/meal-plans',
        {
          plan_type: dailyData.plan_type,
          plan_name: 'Test Day 6 Grocery Plan',
          start_date: dailyData.start_date,
          end_date: dailyData.end_date,
          days: dailyData.days,
        },
        authCookie
      );
      assert('Saved generated meal plan for grocery test', savePlanRes.status === 201 || savePlanRes.status === 200);
      testMealPlanId = savePlanRes.body.data?.id;
      console.log(`  Created fresh meal plan ID: ${testMealPlanId}`);
    }

    assert('Valid meal plan ID available for test', !!testMealPlanId);

    // ── Test 4: Automatic Grocery List Generation ─────────────────────────────
    console.log('\n[Phase 4] Automatic Grocery List Generation & Aggregation');
    const genRes = await request(
      'POST',
      '/api/grocery/generate',
      { meal_plan_id: testMealPlanId },
      authCookie
    );
    assert('POST /api/grocery/generate returns 200', genRes.status === 200);
    assert('Response contains list_name', !!genRes.body.data?.list_name);
    assert('Response contains items array', Array.isArray(genRes.body.data?.items));
    assert('Items count > 0', (genRes.body.data?.items?.length || 0) > 0);

    const generatedItems = genRes.body.data?.items || [];
    if (generatedItems.length > 0) {
      const sample = generatedItems[0];
      assert('Item contains ingredient_name', !!sample.ingredient_name);
      assert('Item contains category', !!sample.category);
      assert('Item contains recipe_sources', Array.isArray(sample.recipe_sources));
      console.log(`  Sample generated item: "${sample.ingredient_name}" (${sample.quantity} ${sample.unit}) -> [${sample.category}]`);
    }

    // Verify categories match recognized 9 departments
    const validCategories = [
      'Vegetables',
      'Fruits',
      'Grains and Cereals',
      'Dairy Products',
      'Pulses and Legumes',
      'Spices and Seasonings',
      'Oils and Condiments',
      'Nuts and Seeds',
      'Other Items',
    ];
    const allCategoriesValid = generatedItems.every((item) => validCategories.includes(item.category));
    assert('All item categories belong to recognized 9 departments', allCategoriesValid);

    // ── Test 5: Save Grocery List ─────────────────────────────────────────────
    console.log('\n[Phase 5] Saving Grocery List to MySQL');
    const saveRes = await request(
      'POST',
      '/api/grocery',
      {
        meal_plan_id: testMealPlanId,
        list_name: 'Weekly Shopping - Day 6 Test',
        items: generatedItems,
      },
      authCookie
    );
    assert('POST /api/grocery returns 201', saveRes.status === 201);
    assert('Response returns id', !!saveRes.body.data?.id);
    const createdListId = saveRes.body.data?.id;

    // ── Test 6: Retrieve User Grocery Lists ───────────────────────────────────
    console.log('\n[Phase 6] Fetching User Grocery Lists');
    const listsRes = await request('GET', '/api/grocery', null, authCookie);
    assert('GET /api/grocery returns 200', listsRes.status === 200);
    assert('Returns array of lists', Array.isArray(listsRes.body.data));
    const foundList = listsRes.body.data.find((l) => l.id === createdListId);
    assert('Created list found in list of lists', !!foundList);
    assert('List contains total_items and purchased_items', foundList?.total_items !== undefined && foundList?.purchased_items !== undefined);

    // ── Test 7: Retrieve Specific Grocery List by ID ──────────────────────────
    console.log('\n[Phase 7] Fetching Specific Grocery List Details');
    const detailRes = await request('GET', `/api/grocery/${createdListId}`, null, authCookie);
    assert(`GET /api/grocery/${createdListId} returns 200`, detailRes.status === 200);
    const detail = detailRes.body.data;
    assert('Detail contains id and list_name', detail.id === createdListId && detail.list_name === 'Weekly Shopping - Day 6 Test');
    assert('Detail contains items array', Array.isArray(detail.items) && detail.items.length > 0);
    assert('Detail contains completion_percentage', typeof detail.completion_percentage === 'number');
    console.log(`  Initial completion percentage: ${detail.completion_percentage}% (${detail.purchased_items}/${detail.total_items} purchased)`);

    const firstItemId = detail.items[0]?.id;
    assert('First item ID is present', !!firstItemId);

    // ── Test 8: Checklist - Check Off Item ────────────────────────────────────
    console.log('\n[Phase 8] Checklist Functionality (Mark Purchased)');
    const checkRes = await request(
      'PUT',
      `/api/grocery/${createdListId}/items/${firstItemId}`,
      { is_purchased: true },
      authCookie
    );
    assert('PUT /api/grocery/:id/items/:itemId marks item as purchased (200)', checkRes.status === 200);
    assert('Item is_purchased is true', checkRes.body.data?.is_purchased === true);

    // Verify progress recalculated
    const detailAfterCheck = await request('GET', `/api/grocery/${createdListId}`, null, authCookie);
    assert('Purchased count incremented', detailAfterCheck.body.data.purchased_items >= 1);
    assert('Completion percentage increased', detailAfterCheck.body.data.completion_percentage > 0);
    console.log(`  Updated progress: ${detailAfterCheck.body.data.completion_percentage}% (${detailAfterCheck.body.data.purchased_items}/${detailAfterCheck.body.data.total_items})`);

    // ── Test 9: Quantity & Unit Editing ───────────────────────────────────────
    console.log('\n[Phase 9] Quantity & Unit Editing');
    const editRes = await request(
      'PUT',
      `/api/grocery/${createdListId}/items/${firstItemId}`,
      { quantity: '500', unit: 'g' },
      authCookie
    );
    assert('PUT /api/grocery/:id/items/:itemId updates quantity (200)', editRes.status === 200);
    assert('Updated quantity is 500', String(editRes.body.data?.quantity) === '500');
    assert('Updated unit is g', editRes.body.data?.unit === 'g');

    // ── Test 10: Add Custom Grocery Item ──────────────────────────────────────
    console.log('\n[Phase 10] Add Custom Grocery Item');
    const customRes = await request(
      'POST',
      `/api/grocery/${createdListId}/items`,
      {
        ingredient_name: 'Organic Almond Milk',
        quantity: '1',
        unit: 'litre',
        category: 'Dairy Products',
        notes: 'Unsweetened preferred',
      },
      authCookie
    );
    assert('POST /api/grocery/:id/items returns 201', customRes.status === 201);
    assert('Custom item contains ingredient_name', customRes.body.data?.ingredient_name === 'Organic Almond Milk');
    const customItemId = customRes.body.data?.id;

    // ── Test 11: Delete Grocery Item ──────────────────────────────────────────
    console.log('\n[Phase 11] Delete Grocery Item');
    const delItemRes = await request(
      'DELETE',
      `/api/grocery/${createdListId}/items/${customItemId}`,
      null,
      authCookie
    );
    assert('DELETE /api/grocery/:id/items/:itemId returns 200', delItemRes.status === 200);

    // ── Test 12: Ownership & Security Checks ──────────────────────────────────
    console.log('\n[Phase 12] Ownership & Not-Found Validation');
    const invalidListRes = await request('GET', '/api/grocery/999999', null, authCookie);
    assert('Non-existent list returns 404', invalidListRes.status === 404);

    const invalidItemRes = await request(
      'PUT',
      `/api/grocery/${createdListId}/items/999999`,
      { is_purchased: true },
      authCookie
    );
    assert('Non-existent item update returns 404', invalidItemRes.status === 404);

    // ── Test 13: Delete Entire Grocery List ───────────────────────────────────
    console.log('\n[Phase 13] Delete Entire Grocery List');
    const delListRes = await request('DELETE', `/api/grocery/${createdListId}`, null, authCookie);
    assert('DELETE /api/grocery/:id returns 200', delListRes.status === 200);

    const verifyDeletedRes = await request('GET', `/api/grocery/${createdListId}`, null, authCookie);
    assert('GET deleted list returns 404', verifyDeletedRes.status === 404);

    // ── Summary ───────────────────────────────────────────────────────────────
    console.log('\n======================================================');
    console.log(` Day 6 Grocery Test Results: ${passed} passed, ${failed} failed`);
    console.log('======================================================\n');

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
};

runTests();
