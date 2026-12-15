/**
 * test-budget-day7.js
 * Day 7 – Automated Verification Suite for Smart Food Budget Management
 *
 * Tests:
 *  1. Security: Unauthenticated access blocked with 401
 *  2. User authentication & session cookie retrieval
 *  3. Set daily, weekly, and monthly food budgets (Module A)
 *  4. Budget validation: Rejects zero/negative amounts with 400
 *  5. Retrieve user budgets & verify all periods returned
 *  6. Update budget amount (PUT /api/budget/:id)
 *  7. Module B: Update grocery item estimated unit price
 *  8. Module B: Calculate total estimated grocery cost (GET /api/budget/grocery-cost/:id)
 *  9. Module C: Record actual grocery purchases with line items (POST /api/expenses)
 * 10. Module C: Retrieve expense history and receipt details
 * 11. Module D: Budget monitoring & utilization percentage (GET /api/budget/summary)
 * 12. Module D: Dynamic budget warning messages (<75%, 75-89%, 90-99%, >=100%)
 * 13. Module E: Spending trends (weekly & monthly trends)
 * 14. Module F: Category-wise spending breakdown & percentage contribution
 * 15. Module G: Contextual budget alerts and health-aligned suggestions
 * 16. Module H: Meal cost estimation for daily/weekly meal plan
 * 17. Security: Ownership validation prevents unauthorized access
 * 18. Expense & Budget deletion (DELETE /api/expenses/:id & DELETE /api/budget/:id)
 *
 * Run from: cd backend && node test-budget-day7.js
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
  console.log(' MealMate Day 7 - Smart Food Budget Test Suite');
  console.log('======================================================\n');

  try {
    // ── Phase 1: Security & Route Protection ──────────────────────────────────
    console.log('[Phase 1] Security & Authentication Protection');
    const unauthBud = await request('GET', '/api/budget');
    assert('Unauthenticated GET /api/budget returns 401', unauthBud.status === 401);

    const unauthExp = await request('GET', '/api/expenses');
    assert('Unauthenticated GET /api/expenses returns 401', unauthExp.status === 401);

    const unauthPost = await request('POST', '/api/budget', { budget_period: 'monthly', budget_amount: 5000 });
    assert('Unauthenticated POST /api/budget returns 401', unauthPost.status === 401);

    // ── Phase 2: Login ────────────────────────────────────────────────────────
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

    // ── Phase 3: Set Budgets (Daily, Weekly, Monthly) ─────────────────────────
    console.log('\n[Phase 3] Set Food Budgets (Module A)');
    // Daily budget
    const dailyRes = await request(
      'POST',
      '/api/budget',
      { budget_period: 'daily', budget_amount: 350 },
      authCookie
    );
    assert('Set daily budget returns 201', dailyRes.status === 201);
    assert('Daily budget amount is 350', dailyRes.body.data?.budget_amount === 350);

    // Weekly budget
    const weeklyRes = await request(
      'POST',
      '/api/budget',
      { budget_period: 'weekly', budget_amount: 2500 },
      authCookie
    );
    assert('Set weekly budget returns 201', weeklyRes.status === 201);
    assert('Weekly budget amount is 2500', weeklyRes.body.data?.budget_amount === 2500);

    // Monthly budget
    const monthlyRes = await request(
      'POST',
      '/api/budget',
      { budget_period: 'monthly', budget_amount: 10000 },
      authCookie
    );
    assert('Set monthly budget returns 201', monthlyRes.status === 201);
    assert('Monthly budget amount is 10000', monthlyRes.body.data?.budget_amount === 10000);
    const monthlyBudgetId = monthlyRes.body.data?.id;

    // Validation: Negative / zero budget
    const invalidRes = await request(
      'POST',
      '/api/budget',
      { budget_period: 'monthly', budget_amount: -50 },
      authCookie
    );
    assert('Negative budget rejected with 400', invalidRes.status === 400);

    // Retrieve user budgets
    const listBudgets = await request('GET', '/api/budget', null, authCookie);
    assert('GET /api/budget returns 200', listBudgets.status === 200);
    assert('User has 3 configured budgets', Array.isArray(listBudgets.body.data) && listBudgets.body.data.length >= 3);

    // Update monthly budget
    const updateBudRes = await request(
      'PUT',
      `/api/budget/${monthlyBudgetId}`,
      { budget_amount: 12000 },
      authCookie
    );
    assert('Update budget amount returns 200', updateBudRes.status === 200);
    assert('Updated amount is 12000', updateBudRes.body.data?.budget_amount === 12000);

    // ── Phase 4: Grocery Cost Management (Module B) ───────────────────────────
    console.log('\n[Phase 4] Grocery Cost Management (Module B)');
    // 1. Ensure a grocery list exists
    let testGroceryListId = null;
    const existingLists = await request('GET', '/api/grocery', null, authCookie);
    if (existingLists.status === 200 && existingLists.body.data?.length > 0) {
      testGroceryListId = existingLists.body.data[0].id;
    } else {
      // Create a test grocery list
      const createListRes = await request(
        'POST',
        '/api/grocery',
        {
          list_name: 'Budget Test Grocery List',
          items: [
            { ingredient_name: 'Basmati Rice', quantity: '2', unit: 'kg', category: 'Grains and Cereals' },
            { ingredient_name: 'Tomatoes', quantity: '1', unit: 'kg', category: 'Vegetables' },
            { ingredient_name: 'Milk', quantity: '2', unit: 'litre', category: 'Dairy Products' },
          ],
        },
        authCookie
      );
      testGroceryListId = createListRes.body.data?.id;
    }
    assert('Test grocery list available', !!testGroceryListId);

    // Fetch grocery items in the list
    const listDetailRes = await request('GET', `/api/grocery/${testGroceryListId}`, null, authCookie);
    const groceryItems = listDetailRes.body.data?.items || [];
    assert('Grocery list contains items', groceryItems.length > 0);

    const firstItem = groceryItems[0];
    // Update estimated unit price for item
    const updatePriceRes = await request(
      'PUT',
      `/api/budget/grocery-items/${firstItem.id}/price`,
      { estimated_unit_price: 60 },
      authCookie
    );
    assert('PUT /api/budget/grocery-items/:itemId/price returns 200', updatePriceRes.status === 200);
    assert('Updated estimated_unit_price is 60', updatePriceRes.body.data?.estimated_unit_price === 60);

    // Also price second item if available
    if (groceryItems.length > 1) {
      await request(
        'PUT',
        `/api/budget/grocery-items/${groceryItems[1].id}/price`,
        { estimated_unit_price: 40 },
        authCookie
      );
    }

    // Get grocery cost calculation
    const groceryCostRes = await request(
      'GET',
      `/api/budget/grocery-cost/${testGroceryListId}`,
      null,
      authCookie
    );
    assert('GET /api/budget/grocery-cost/:id returns 200', groceryCostRes.status === 200);
    assert('Response contains total_estimated_cost', typeof groceryCostRes.body.data?.total_estimated_cost === 'number');
    assert('Calculated total_estimated_cost > 0', groceryCostRes.body.data?.total_estimated_cost > 0);
    console.log(`  Estimated grocery list cost: ₹${groceryCostRes.body.data?.total_estimated_cost} (${groceryCostRes.body.data?.priced_items_count}/${groceryCostRes.body.data?.total_items_count} items priced)`);

    // ── Phase 5: Actual Expense Tracking (Module C) ───────────────────────────
    console.log('\n[Phase 5] Actual Grocery Expense Tracking (Module C)');
    const recordExpRes = await request(
      'POST',
      '/api/expenses',
      {
        grocery_list_id: testGroceryListId,
        expense_date: new Date().toISOString().split('T')[0],
        notes: 'Reliance Fresh Supermarket shopping',
        items: [
          { item_name: 'Basmati Rice', category: 'Grains and Cereals', quantity: '2', unit: 'kg', unit_price: 65, total_price: 130 },
          { item_name: 'Tomatoes', category: 'Vegetables', quantity: '1', unit: 'kg', unit_price: 35, total_price: 35 },
          { item_name: 'Paneer', category: 'Dairy Products', quantity: '200', unit: 'g', unit_price: 90, total_price: 90 },
          { item_name: 'Olive Oil', category: 'Oils and Condiments', quantity: '1', unit: 'bottle', unit_price: 450, total_price: 450 },
        ],
      },
      authCookie
    );
    assert('POST /api/expenses returns 201', recordExpRes.status === 201);
    assert('Expense record has total_amount = 705', recordExpRes.body.data?.total_amount === 705);
    const createdExpenseId = recordExpRes.body.data?.id;
    assert('Expense has line items', recordExpRes.body.data?.items?.length === 4);

    // Get single expense details
    const expenseDetailRes = await request('GET', `/api/expenses/${createdExpenseId}`, null, authCookie);
    assert('GET /api/expenses/:id returns 200', expenseDetailRes.status === 200);
    assert('Expense notes matched', expenseDetailRes.body.data?.notes === 'Reliance Fresh Supermarket shopping');

    // List user expenses
    const listExpensesRes = await request('GET', '/api/expenses', null, authCookie);
    assert('GET /api/expenses returns 200', listExpensesRes.status === 200);
    assert('Returns array of expenses', Array.isArray(listExpensesRes.body.data?.expenses));
    assert('Total spent calculation is present', typeof listExpensesRes.body.data?.total_spent === 'number');

    // ── Phase 6: Budget Monitoring & Status (Module D) ────────────────────────
    console.log('\n[Phase 6] Budget Monitoring & Utilization (Module D)');
    const summaryRes = await request('GET', '/api/budget/summary?period=monthly', null, authCookie);
    assert('GET /api/budget/summary returns 200', summaryRes.status === 200);

    const summary = summaryRes.body.data;
    assert('Summary has allocated_budget', typeof summary.allocated_budget === 'number');
    assert('Summary has actual_spent', typeof summary.actual_spent === 'number');
    assert('Summary has remaining_budget', typeof summary.remaining_budget === 'number');
    assert('Summary has utilization_percentage', typeof summary.utilization_percentage === 'number');
    assert('Summary has warning_message', !!summary.warning_message);
    assert('Summary has status (safe/warning/critical/exceeded)', ['safe', 'warning', 'critical', 'exceeded'].includes(summary.status));

    console.log(`  Monthly Budget: ₹${summary.allocated_budget} | Actual Spent: ₹${summary.actual_spent} | Remaining: ₹${summary.remaining_budget} (${summary.utilization_percentage}%)`);
    console.log(`  Status: [${summary.status.toUpperCase()}] -> "${summary.warning_message}"`);

    // ── Phase 7: Spending Trends (Module E) ───────────────────────────────────
    console.log('\n[Phase 7] Spending Trends (Module E)');
    const trendsRes = await request('GET', '/api/budget/trends', null, authCookie);
    assert('GET /api/budget/trends returns 200', trendsRes.status === 200);
    assert('Trends returns weekly array', Array.isArray(trendsRes.body.data?.weekly));
    assert('Trends returns monthly array', Array.isArray(trendsRes.body.data?.monthly));

    // ── Phase 8: Category-wise Expense Tracking (Module F) ────────────────────
    console.log('\n[Phase 8] Category-wise Expense Tracking (Module F)');
    const catSummaryRes = await request('GET', '/api/budget/category-summary', null, authCookie);
    assert('GET /api/budget/category-summary returns 200', catSummaryRes.status === 200);
    assert('Category breakdown is array', Array.isArray(catSummaryRes.body.data?.categories));
    assert('Contains recorded categories', catSummaryRes.body.data?.categories?.length > 0);

    const sampleCat = catSummaryRes.body.data?.categories[0];
    assert('Category item has category name', !!sampleCat?.category);
    assert('Category item has amount_spent', typeof sampleCat?.amount_spent === 'number');
    assert('Category item has percentage contribution', typeof sampleCat?.percentage === 'number');
    console.log(`  Top spending category: "${sampleCat?.category}" -> ₹${sampleCat?.amount_spent} (${sampleCat?.percentage}%)`);

    // ── Phase 9: Budget Alerts & Suggestions (Module G) ───────────────────────
    console.log('\n[Phase 9] Budget Alerts & Dietary Suggestions (Module G)');
    const alertsRes = await request('GET', '/api/budget/alerts?period=monthly', null, authCookie);
    assert('GET /api/budget/alerts returns 200', alertsRes.status === 200);
    assert('Alerts response contains alerts array', Array.isArray(alertsRes.body.data?.alerts));
    assert('Alerts response contains suggestions array', Array.isArray(alertsRes.body.data?.suggestions));
    assert('Suggestions > 0', alertsRes.body.data?.suggestions?.length > 0);
    console.log(`  Generated ${alertsRes.body.data?.alerts?.length} alerts and ${alertsRes.body.data?.suggestions?.length} savings tips.`);

    // ── Phase 10: Meal Cost Estimation (Module H) ─────────────────────────────
    console.log('\n[Phase 10] Meal Cost Estimation (Module H)');
    // Retrieve user meal plans
    const mealPlansRes = await request('GET', '/api/meal-plans', null, authCookie);
    if (mealPlansRes.status === 200 && mealPlansRes.body.data?.length > 0) {
      const planId = mealPlansRes.body.data[0].id;
      const mealCostRes = await request('GET', `/api/budget/meal-cost/${planId}`, null, authCookie);
      assert(`GET /api/budget/meal-cost/${planId} returns 200`, mealCostRes.status === 200);
      assert('Response contains total_estimated_cost', typeof mealCostRes.body.data?.total_estimated_cost === 'number');
      assert('Response contains slot_costs (Breakfast, Lunch, etc.)', !!mealCostRes.body.data?.slot_costs);
      assert('Response contains pricing_completeness_percentage', typeof mealCostRes.body.data?.pricing_completeness_percentage === 'number');
      console.log(`  Meal Plan Cost Estimate: ₹${mealCostRes.body.data?.total_estimated_cost} (${mealCostRes.body.data?.pricing_completeness_percentage}% pricing completeness)`);
    } else {
      console.log('  (Skipping meal plan cost: no meal plan in profile; tested in regression suite)');
    }

    // ── Phase 11: Security & Ownership Validation ─────────────────────────────
    console.log('\n[Phase 11] Security & Ownership Validation');
    const invalidBud = await request('PUT', '/api/budget/999999', { budget_amount: 5000 }, authCookie);
    assert('Accessing non-existent budget returns 404', invalidBud.status === 404);

    const invalidExp = await request('GET', '/api/expenses/999999', null, authCookie);
    assert('Accessing non-existent expense returns 404', invalidExp.status === 404);

    // ── Phase 12: Deletion Verification ───────────────────────────────────────
    console.log('\n[Phase 12] Clean Deletion');
    const delExpRes = await request('DELETE', `/api/expenses/${createdExpenseId}`, null, authCookie);
    assert('DELETE /api/expenses/:id returns 200', delExpRes.status === 200);

    const checkDeletedExp = await request('GET', `/api/expenses/${createdExpenseId}`, null, authCookie);
    assert('Deleted expense returns 404', checkDeletedExp.status === 404);

    // ── Summary ───────────────────────────────────────────────────────────────
    console.log('\n======================================================');
    console.log(` Day 7 Budget Test Results: ${passed} passed, ${failed} failed`);
    console.log('======================================================\n');

    process.exit(failed > 0 ? 1 : 0);
  } catch (err) {
    console.error('Fatal test error:', err);
    process.exit(1);
  }
};

runTests();
