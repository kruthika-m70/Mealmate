/**
 * budgetModel.js
 * Day 7 – Smart Food Budget Management Model
 *
 * Implements:
 * - Module A: Daily, Weekly, Monthly Food Budgets
 * - Module B: Grocery Cost Management (Estimated Item & List Cost)
 * - Module C: Actual Expense Tracking (Receipts & Line Items)
 * - Module D: Budget Monitoring (Utilization %, Thresholds, Warnings)
 * - Module E: Food Budget Dashboard & Spending Trends
 * - Module F: Category-wise Expense Tracking & % Contribution
 * - Module G: Smart Budget Alerts & Suggestions
 * - Module H: Meal Cost Estimation
 */
'use strict';

const { pool } = require('../config/db');

// ── Quantity Parser ──────────────────────────────────────────────────────────
const parseQuantityNumber = (qtyStr) => {
  if (!qtyStr) return null;
  const str = String(qtyStr).trim();

  // Mixed fractions (e.g. "1 1/2")
  if (str.includes(' ') && str.includes('/')) {
    const parts = str.split(' ');
    const whole = parseFloat(parts[0]);
    const frac = parts[1].split('/');
    if (frac.length === 2) {
      const num = parseFloat(frac[0]);
      const den = parseFloat(frac[1]);
      if (!isNaN(whole) && !isNaN(num) && !isNaN(den) && den !== 0) {
        return whole + num / den;
      }
    }
  }

  // Pure fractions (e.g. "1/2", "3/4")
  if (str.includes('/')) {
    const parts = str.split('/');
    if (parts.length === 2) {
      const num = parseFloat(parts[0]);
      const den = parseFloat(parts[1]);
      if (!isNaN(num) && !isNaN(den) && den !== 0) {
        return num / den;
      }
    }
  }

  const val = parseFloat(str);
  return isNaN(val) ? null : val;
};

// ── 1. Budget Management (Module A) ──────────────────────────────────────────

/**
 * Upserts a food budget for a user (daily, weekly, or monthly).
 */
const upsertBudget = async (userId, { budget_period, budget_amount, start_date = null, end_date = null }) => {
  const period = String(budget_period).toLowerCase();
  if (!['daily', 'weekly', 'monthly'].includes(period)) {
    throw new Error('Budget period must be daily, weekly, or monthly.');
  }

  const amount = parseFloat(budget_amount);
  if (isNaN(amount) || amount <= 0) {
    throw new Error('Budget amount must be a positive number.');
  }

  const query = `
    INSERT INTO food_budgets (user_id, budget_period, budget_amount, start_date, end_date)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      budget_amount = VALUES(budget_amount),
      start_date = VALUES(start_date),
      end_date = VALUES(end_date),
      updated_at = CURRENT_TIMESTAMP
  `;

  await pool.execute(query, [userId, period, amount, start_date || null, end_date || null]);

  // Return updated record
  const [rows] = await pool.execute(
    `SELECT id, user_id, budget_period, CAST(budget_amount AS DOUBLE) AS budget_amount, start_date, end_date, created_at, updated_at
     FROM food_budgets
     WHERE user_id = ? AND budget_period = ? LIMIT 1`,
    [userId, period]
  );
  return rows[0] || null;
};

/**
 * Retrieves all budgets configured by the user.
 */
const getUserBudgets = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT id, user_id, budget_period, CAST(budget_amount AS DOUBLE) AS budget_amount, start_date, end_date, created_at, updated_at
     FROM food_budgets
     WHERE user_id = ?
     ORDER BY FIELD(budget_period, 'daily', 'weekly', 'monthly')`,
    [userId]
  );
  return rows;
};

/**
 * Updates a specific budget by ID, verifying user ownership.
 */
const updateBudgetById = async (id, userId, { budget_amount, start_date, end_date }) => {
  const amount = parseFloat(budget_amount);
  if (isNaN(amount) || amount <= 0) {
    throw new Error('Budget amount must be a positive number.');
  }

  const [res] = await pool.execute(
    `UPDATE food_budgets
     SET budget_amount = ?, start_date = COALESCE(?, start_date), end_date = COALESCE(?, end_date), updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND user_id = ?`,
    [amount, start_date || null, end_date || null, id, userId]
  );

  if (res.affectedRows === 0) return null;

  const [rows] = await pool.execute(
    `SELECT id, user_id, budget_period, CAST(budget_amount AS DOUBLE) AS budget_amount, start_date, end_date, created_at, updated_at
     FROM food_budgets
     WHERE id = ? AND user_id = ? LIMIT 1`,
    [id, userId]
  );
  return rows[0] || null;
};

/**
 * Deletes a budget by ID for a user.
 */
const deleteBudgetById = async (id, userId) => {
  const [res] = await pool.execute(
    `DELETE FROM food_budgets WHERE id = ? AND user_id = ?`,
    [id, userId]
  );
  return res.affectedRows > 0;
};

// ── 2. Grocery Cost Management (Module B) ─────────────────────────────────────

/**
 * Updates estimated unit price of an item in a user's grocery list.
 */
const updateGroceryItemPrice = async (itemId, userId, unitPrice) => {
  const price = unitPrice !== null && unitPrice !== '' ? parseFloat(unitPrice) : null;
  if (price !== null && (isNaN(price) || price < 0)) {
    throw new Error('Estimated unit price must be a valid non-negative number.');
  }

  // Verify item belongs to a list owned by this user
  const [rows] = await pool.execute(
    `SELECT gli.id, gli.grocery_list_id, gli.ingredient_name, gli.quantity, gli.unit, gli.category
     FROM grocery_list_items gli
     JOIN grocery_lists gl ON gl.id = gli.grocery_list_id
     WHERE gli.id = ? AND gl.user_id = ? LIMIT 1`,
    [itemId, userId]
  );

  if (rows.length === 0) return null;

  await pool.execute(
    `UPDATE grocery_list_items SET estimated_unit_price = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [price, itemId]
  );

  const [updated] = await pool.execute(
    `SELECT id, grocery_list_id, ingredient_name, quantity, unit, category, is_purchased,
            CAST(estimated_unit_price AS DOUBLE) AS estimated_unit_price
     FROM grocery_list_items WHERE id = ? LIMIT 1`,
    [itemId]
  );
  return updated[0];
};

/**
 * Retrieves a grocery list with calculated line-item estimated costs and total.
 */
const getGroceryCost = async (groceryListId, userId) => {
  const [listRows] = await pool.execute(
    `SELECT id, list_name, meal_plan_id, created_at FROM grocery_lists WHERE id = ? AND user_id = ? LIMIT 1`,
    [groceryListId, userId]
  );

  if (listRows.length === 0) return null;
  const list = listRows[0];

  const [itemRows] = await pool.execute(
    `SELECT id, grocery_list_id, ingredient_name, quantity, unit, category, is_purchased,
            CAST(estimated_unit_price AS DOUBLE) AS estimated_unit_price
     FROM grocery_list_items
     WHERE grocery_list_id = ?
     ORDER BY category ASC, ingredient_name ASC`,
    [groceryListId]
  );

  let totalEstimatedCost = 0;
  let pricedItemsCount = 0;

  const items = itemRows.map((item) => {
    const qtyNum = parseQuantityNumber(item.quantity) || 1;
    const unitPrice = item.estimated_unit_price;
    const estimatedCost = unitPrice !== null && unitPrice !== undefined ? parseFloat((qtyNum * unitPrice).toFixed(2)) : null;

    if (estimatedCost !== null) {
      totalEstimatedCost += estimatedCost;
      pricedItemsCount++;
    }

    return {
      ...item,
      quantity_numeric: qtyNum,
      estimated_total_cost: estimatedCost,
    };
  });

  return {
    grocery_list_id: list.id,
    list_name: list.list_name,
    meal_plan_id: list.meal_plan_id,
    total_estimated_cost: parseFloat(totalEstimatedCost.toFixed(2)),
    priced_items_count: pricedItemsCount,
    total_items_count: items.length,
    is_fully_priced: items.length > 0 && pricedItemsCount === items.length,
    items,
  };
};

// ── 3. Actual Expense Tracking (Module C) ─────────────────────────────────────

/**
 * Records an actual grocery purchase session with itemized receipts in a transaction.
 */
const recordExpense = async (userId, { grocery_list_id = null, expense_date, total_amount, notes = '', items = [] }) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const dateVal = expense_date || new Date().toISOString().split('T')[0];
    let computedTotal = 0;

    const validatedItems = [];
    if (Array.isArray(items) && items.length > 0) {
      for (const item of items) {
        const name = (item.item_name || item.ingredient_name || '').trim();
        if (!name) continue;

        const qtyStr = String(item.quantity || '1');
        const qtyNum = parseQuantityNumber(qtyStr) || 1;
        const uPrice = parseFloat(item.unit_price || item.estimated_unit_price || 0);
        const lTotal = item.total_price !== undefined ? parseFloat(item.total_price) : parseFloat((qtyNum * uPrice).toFixed(2));

        computedTotal += lTotal;
        validatedItems.push({
          grocery_item_id: item.grocery_item_id || item.id || null,
          item_name: name,
          category: item.category || 'Other Items',
          quantity: qtyStr,
          unit: item.unit || '',
          unit_price: uPrice,
          total_price: lTotal,
        });
      }
    }

    const finalTotal = total_amount !== undefined && total_amount !== null && total_amount !== ''
      ? parseFloat(total_amount)
      : parseFloat(computedTotal.toFixed(2));

    const [expenseRes] = await conn.execute(
      `INSERT INTO grocery_expenses (user_id, grocery_list_id, expense_date, total_amount, notes)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, grocery_list_id || null, dateVal, finalTotal, notes || null]
    );

    const expenseId = expenseRes.insertId;

    for (const item of validatedItems) {
      await conn.execute(
        `INSERT INTO grocery_expense_items (expense_id, grocery_item_id, item_name, category, quantity, unit, unit_price, total_price)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [expenseId, item.grocery_item_id, item.item_name, item.category, item.quantity, item.unit, item.unit_price, item.total_price]
      );
    }

    await conn.commit();
    return getExpenseById(expenseId, userId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

/**
 * Retrieves a single expense receipt with its line items.
 */
const getExpenseById = async (expenseId, userId) => {
  const [rows] = await pool.execute(
    `SELECT ge.id, ge.user_id, ge.grocery_list_id, ge.expense_date,
            CAST(ge.total_amount AS DOUBLE) AS total_amount, ge.notes, ge.created_at, ge.updated_at,
            gl.list_name
     FROM grocery_expenses ge
     LEFT JOIN grocery_lists gl ON gl.id = ge.grocery_list_id
     WHERE ge.id = ? AND ge.user_id = ? LIMIT 1`,
    [expenseId, userId]
  );

  if (rows.length === 0) return null;
  const expense = rows[0];

  const [items] = await pool.execute(
    `SELECT id, expense_id, grocery_item_id, item_name, category, quantity, unit,
            CAST(unit_price AS DOUBLE) AS unit_price, CAST(total_price AS DOUBLE) AS total_price, created_at
     FROM grocery_expense_items
     WHERE expense_id = ?
     ORDER BY id ASC`,
    [expenseId]
  );

  return {
    ...expense,
    items,
  };
};

/**
 * Retrieves user expense history with optional date range.
 */
const getUserExpenses = async (userId, { startDate = null, endDate = null, limit = 50, offset = 0 } = {}) => {
  const params = [userId];
  let filter = 'WHERE ge.user_id = ?';

  if (startDate) {
    filter += ' AND ge.expense_date >= ?';
    params.push(startDate);
  }
  if (endDate) {
    filter += ' AND ge.expense_date <= ?';
    params.push(endDate);
  }

  const query = `
    SELECT ge.id, ge.user_id, ge.grocery_list_id, ge.expense_date,
           CAST(ge.total_amount AS DOUBLE) AS total_amount, ge.notes, ge.created_at,
           gl.list_name,
           (SELECT COUNT(*) FROM grocery_expense_items gei WHERE gei.expense_id = ge.id) AS item_count
    FROM grocery_expenses ge
    LEFT JOIN grocery_lists gl ON gl.id = ge.grocery_list_id
    ${filter}
    ORDER BY ge.expense_date DESC, ge.id DESC
    LIMIT ? OFFSET ?
  `;
  params.push(Number(limit), Number(offset));

  const [rows] = await pool.query(query, params);

  // Grand total for filtered period
  const [totalRow] = await pool.query(
    `SELECT COALESCE(SUM(total_amount), 0) AS total_spent, COUNT(*) AS count
     FROM grocery_expenses ge
     ${filter}`,
    params.slice(0, params.length - 2)
  );

  return {
    expenses: rows,
    total_spent: parseFloat(totalRow[0].total_spent),
    count: totalRow[0].count,
  };
};

/**
 * Updates an expense receipt and replaces items if specified.
 */
const updateExpense = async (expenseId, userId, { expense_date, total_amount, notes, items }) => {
  const existing = await getExpenseById(expenseId, userId);
  if (!existing) return null;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const fields = [];
    const values = [];

    if (expense_date !== undefined) {
      fields.push('expense_date = ?');
      values.push(expense_date);
    }
    if (notes !== undefined) {
      fields.push('notes = ?');
      values.push(notes);
    }

    if (Array.isArray(items)) {
      // Delete old items and insert updated items
      await conn.execute(`DELETE FROM grocery_expense_items WHERE expense_id = ?`, [expenseId]);
      let calcTotal = 0;
      for (const item of items) {
        const name = (item.item_name || '').trim();
        if (!name) continue;
        const qtyStr = String(item.quantity || '1');
        const qtyNum = parseQuantityNumber(qtyStr) || 1;
        const uPrice = parseFloat(item.unit_price || 0);
        const lTotal = item.total_price !== undefined ? parseFloat(item.total_price) : parseFloat((qtyNum * uPrice).toFixed(2));
        calcTotal += lTotal;

        await conn.execute(
          `INSERT INTO grocery_expense_items (expense_id, grocery_item_id, item_name, category, quantity, unit, unit_price, total_price)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [expenseId, item.grocery_item_id || null, name, item.category || 'Other Items', qtyStr, item.unit || '', uPrice, lTotal]
        );
      }

      const finalTotal = total_amount !== undefined ? parseFloat(total_amount) : calcTotal;
      fields.push('total_amount = ?');
      values.push(finalTotal);
    } else if (total_amount !== undefined) {
      fields.push('total_amount = ?');
      values.push(parseFloat(total_amount));
    }

    if (fields.length > 0) {
      fields.push('updated_at = CURRENT_TIMESTAMP');
      values.push(expenseId, userId);
      await conn.execute(
        `UPDATE grocery_expenses SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
        values
      );
    }

    await conn.commit();
    return getExpenseById(expenseId, userId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

/**
 * Deletes an expense receipt and cascades items.
 */
const deleteExpense = async (expenseId, userId) => {
  const [res] = await pool.execute(
    `DELETE FROM grocery_expenses WHERE id = ? AND user_id = ?`,
    [expenseId, userId]
  );
  return res.affectedRows > 0;
};

// ── 4. Budget Monitoring & Dashboard Analytics (Modules D & E) ─────────────────

/**
 * Returns summary budget metrics, progress, warning states, and recent expenses.
 */
const getBudgetSummary = async (userId, period = 'monthly') => {
  const normalizedPeriod = ['daily', 'weekly', 'monthly'].includes(period) ? period : 'monthly';

  // 1. Get user's configured budgets
  const budgets = await getUserBudgets(userId);
  const activeBudget = budgets.find((b) => b.budget_period === normalizedPeriod) || null;
  const budgetAmount = activeBudget ? activeBudget.budget_amount : 0;

  // 2. Compute date range for active period
  let dateCondition = '';
  if (normalizedPeriod === 'daily') {
    dateCondition = 'expense_date = CURDATE()';
  } else if (normalizedPeriod === 'weekly') {
    dateCondition = 'YEARWEEK(expense_date, 1) = YEARWEEK(CURDATE(), 1)';
  } else {
    // monthly
    dateCondition = 'YEAR(expense_date) = YEAR(CURDATE()) AND MONTH(expense_date) = MONTH(CURDATE())';
  }

  // 3. Query actual expenses within the period
  const [actualRows] = await pool.execute(
    `SELECT COALESCE(SUM(total_amount), 0) AS total_spent, COUNT(*) AS trip_count
     FROM grocery_expenses
     WHERE user_id = ? AND ${dateCondition}`,
    [userId]
  );
  const actualSpent = parseFloat(actualRows[0].total_spent || 0);
  const tripCount = actualRows[0].trip_count;

  // 4. Query estimated cost from the user's latest grocery list
  const [latestList] = await pool.execute(
    `SELECT gl.id, gl.list_name,
            COALESCE(SUM(
              CASE WHEN gli.estimated_unit_price IS NOT NULL
                   THEN (CAST(gli.quantity AS DECIMAL(10,2)) * gli.estimated_unit_price)
                   ELSE 0 END
            ), 0) AS estimated_total
     FROM grocery_lists gl
     LEFT JOIN grocery_list_items gli ON gli.grocery_list_id = gl.id
     WHERE gl.user_id = ?
     GROUP BY gl.id
     ORDER BY gl.id DESC LIMIT 1`,
    [userId]
  );
  const estimatedCost = latestList.length > 0 ? parseFloat(latestList[0].estimated_total || 0) : 0;

  // 5. Calculate remaining & utilization %
  const remainingBudget = Math.max(0, parseFloat((budgetAmount - actualSpent).toFixed(2)));
  const utilizationPercentage = budgetAmount > 0 ? Math.round((actualSpent / budgetAmount) * 100) : 0;

  // 6. Dynamic warning message & status
  let status = 'safe';
  let message = 'Budget is under control.';
  if (budgetAmount <= 0) {
    status = 'unset';
    message = 'No budget allocated yet. Set your budget to start tracking.';
  } else if (utilizationPercentage >= 100) {
    status = 'exceeded';
    message = 'Budget exceeded! Review optional items and avoid non-essential expenses.';
  } else if (utilizationPercentage >= 90) {
    status = 'critical';
    message = 'Budget is almost exhausted. Exercise caution with further purchases.';
  } else if (utilizationPercentage >= 75) {
    status = 'warning';
    message = 'Budget is getting close. Approaching allocated limits.';
  }

  // 7. Recent 5 purchases
  const [recentRows] = await pool.execute(
    `SELECT id, expense_date, CAST(total_amount AS DOUBLE) AS total_amount, notes
     FROM grocery_expenses
     WHERE user_id = ?
     ORDER BY expense_date DESC, id DESC LIMIT 5`,
    [userId]
  );

  return {
    period: normalizedPeriod,
    allocated_budget: budgetAmount,
    actual_spent: actualSpent,
    remaining_budget: remainingBudget,
    utilization_percentage: utilizationPercentage,
    estimated_grocery_cost: estimatedCost,
    status,
    warning_message: message,
    shopping_trips_count: tripCount,
    all_budgets: budgets,
    recent_purchases: recentRows,
  };
};

/**
 * Returns weekly and monthly spending trends based on actual records.
 */
const getSpendingTrends = async (userId) => {
  // Weekly trend (last 6 weeks)
  const [weeklyRows] = await pool.execute(
    `SELECT
       DATE_FORMAT(MIN(expense_date), '%d %b') AS week_start,
       YEARWEEK(expense_date, 1) AS yw,
       CAST(SUM(total_amount) AS DOUBLE) AS total
     FROM grocery_expenses
     WHERE user_id = ? AND expense_date >= DATE_SUB(CURDATE(), INTERVAL 6 WEEK)
     GROUP BY YEARWEEK(expense_date, 1)
     ORDER BY yw ASC`,
    [userId]
  );

  // Monthly trend (last 6 months)
  const [monthlyRows] = await pool.execute(
    `SELECT
       DATE_FORMAT(MIN(expense_date), '%b %Y') AS month_label,
       DATE_FORMAT(MIN(expense_date), '%Y-%m') AS ym,
       CAST(SUM(total_amount) AS DOUBLE) AS total
     FROM grocery_expenses
     WHERE user_id = ? AND expense_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
     GROUP BY DATE_FORMAT(expense_date, '%Y-%m')
     ORDER BY ym ASC`,
    [userId]
  );

  return {
    weekly: weeklyRows.map((r) => ({ label: `Week of ${r.week_start}`, total: r.total })),
    monthly: monthlyRows.map((r) => ({ label: r.month_label, total: r.total })),
  };
};

// ── 5. Category-wise Expense Tracking (Module F) ──────────────────────────────

/**
 * Calculates spending breakdown by grocery department with percentage contribution.
 */
const getCategoryExpenseSummary = async (userId, period = null) => {
  let dateFilter = '';
  if (period === 'monthly') {
    dateFilter = 'AND YEAR(ge.expense_date) = YEAR(CURDATE()) AND MONTH(ge.expense_date) = MONTH(CURDATE())';
  } else if (period === 'weekly') {
    dateFilter = 'AND YEARWEEK(ge.expense_date, 1) = YEARWEEK(CURDATE(), 1)';
  }

  const query = `
    SELECT
      gei.category,
      CAST(SUM(gei.total_price) AS DOUBLE) AS amount_spent,
      COUNT(gei.id) AS item_count
    FROM grocery_expense_items gei
    JOIN grocery_expenses ge ON ge.id = gei.expense_id
    WHERE ge.user_id = ? ${dateFilter}
    GROUP BY gei.category
    ORDER BY amount_spent DESC
  `;

  const [rows] = await pool.execute(query, [userId]);
  const grandTotal = rows.reduce((acc, cur) => acc + cur.amount_spent, 0);

  const breakdown = rows.map((r) => ({
    category: r.category,
    amount_spent: r.amount_spent,
    item_count: r.item_count,
    percentage: grandTotal > 0 ? parseFloat(((r.amount_spent / grandTotal) * 100).toFixed(1)) : 0,
  }));

  return {
    total_spending: parseFloat(grandTotal.toFixed(2)),
    categories: breakdown,
  };
};

// ── 6. Smart Budget Alerts & Suggestions (Module G) ───────────────────────────

/**
 * Generates proactive alerts and health-aligned, dietary-safe suggestions.
 */
const getBudgetAlertsAndSuggestions = async (userId, period = 'monthly') => {
  const summary = await getBudgetSummary(userId, period);

  // Get user profile preferences & allergies to ensure safe suggestions
  const [profiles] = await pool.execute(
    `SELECT dietary_preference, food_allergies FROM user_profiles WHERE user_id = ? LIMIT 1`,
    [userId]
  );
  const profile = profiles[0] || {};
  let allergies = [];
  try {
    allergies = typeof profile.food_allergies === 'string' ? JSON.parse(profile.food_allergies) : (profile.food_allergies || []);
  } catch {
    allergies = [];
  }

  const alerts = [];
  const suggestions = [];

  // Alerts based on utilization
  if (summary.allocated_budget > 0) {
    if (summary.utilization_percentage >= 100) {
      alerts.push({
        type: 'danger',
        title: 'Budget Exceeded',
        message: `Your ${period} budget has been exceeded by ₹${(summary.actual_spent - summary.allocated_budget).toFixed(2)}.`,
      });
    } else if (summary.utilization_percentage >= 90) {
      alerts.push({
        type: 'warning',
        title: 'Budget Almost Exhausted',
        message: `You have ₹${summary.remaining_budget} remaining (${100 - summary.utilization_percentage}% left) for this ${period}.`,
      });
    } else if (summary.utilization_percentage >= 75) {
      alerts.push({
        type: 'info',
        title: 'Approaching Budget Limit',
        message: `You have consumed ${summary.utilization_percentage}% of your ${period} food budget.`,
      });
    } else {
      alerts.push({
        type: 'success',
        title: 'Budget On Track',
        message: `You have ₹${summary.remaining_budget} left in your ${period} food budget (${100 - summary.utilization_percentage}% available).`,
      });
    }
  }

  // Dietary and budget-smart suggestions
  suggestions.push({
    icon: '🌾',
    title: 'Grains & Pulses in Bulk',
    tip: 'Buying pantry staples like lentils, whole wheat, and brown rice in monthly bulk packages lowers per-unit cost significantly.',
  });

  suggestions.push({
    icon: '🥦',
    title: 'Seasonal Vegetables',
    tip: 'Opt for in-season local produce which tends to be fresher, denser in micronutrients, and 30-50% more economical than off-season imports.',
  });

  suggestions.push({
    icon: '📋',
    title: 'Stick to Planned Groceries',
    tip: 'Review optional grocery items on your list and check your kitchen inventory before purchasing to prevent food waste.',
  });

  if (profile.dietary_preference === 'Vegetarian' || profile.dietary_preference === 'Vegan') {
    suggestions.push({
      icon: '🫘',
      title: 'Plant Protein Value',
      tip: 'Legumes like chickpeas, black beans, and green gram provide high-quality protein at a fraction of the cost of processed meat alternatives.',
    });
  }

  return {
    summary: {
      budget: summary.allocated_budget,
      spent: summary.actual_spent,
      remaining: summary.remaining_budget,
      utilization: summary.utilization_percentage,
    },
    alerts,
    suggestions,
    dietary_preference: profile.dietary_preference || 'Standard',
    allergies,
  };
};

// ── 7. Meal Cost Estimation (Module H) ────────────────────────────────────────

/**
 * Estimates ingredient and serving cost of recipes in a meal plan using available price records.
 */
const getMealPlanCost = async (mealPlanId, userId) => {
  // 1. Verify meal plan exists and belongs to user
  const [plans] = await pool.execute(
    `SELECT id, plan_type, plan_name, start_date, end_date FROM meal_plans WHERE id = ? AND user_id = ? LIMIT 1`,
    [mealPlanId, userId]
  );
  if (plans.length === 0) return null;
  const plan = plans[0];

  // 2. Fetch meals in the plan
  const [mealRows] = await pool.execute(
    `SELECT mpi.id AS item_id, mpi.plan_date, mpi.meal_type, mpi.servings,
            r.id AS recipe_id, r.name AS recipe_name, r.servings AS recipe_default_servings
     FROM meal_plan_items mpi
     JOIN recipes r ON r.id = mpi.recipe_id
     WHERE mpi.meal_plan_id = ?
     ORDER BY mpi.plan_date ASC, FIELD(mpi.meal_type, 'Breakfast', 'Lunch', 'Evening Snacks', 'Dinner')`,
    [mealPlanId]
  );

  // 3. Collect all unique recipe IDs
  const recipeIds = [...new Set(mealRows.map((m) => m.recipe_id))];
  if (recipeIds.length === 0) {
    return {
      meal_plan_id: plan.id,
      plan_name: plan.plan_name,
      plan_type: plan.plan_type,
      total_estimated_cost: 0,
      meals: [],
      pricing_completeness: 0,
    };
  }

  // 4. Fetch ingredients for all recipes in the plan
  const [ingredients] = await pool.query(
    `SELECT ri.recipe_id, ri.quantity, ri.unit, i.id AS ingredient_id, i.name AS ingredient_name
     FROM recipe_ingredients ri
     JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE ri.recipe_id IN (?)`,
    [recipeIds]
  );

  // 5. Look up recent unit prices for these ingredients from user's grocery records
  const [priceRows] = await pool.execute(
    `SELECT LOWER(gei.item_name) AS item_name, AVG(gei.unit_price) AS avg_unit_price
     FROM grocery_expense_items gei
     JOIN grocery_expenses ge ON ge.id = gei.expense_id
     WHERE ge.user_id = ?
     GROUP BY LOWER(gei.item_name)`,
    [userId]
  );

  const priceMap = new Map();
  priceRows.forEach((p) => {
    priceMap.set(p.item_name.toLowerCase().trim(), parseFloat(p.avg_unit_price));
  });

  // Also check grocery_list_items estimated_unit_price
  const [listPriceRows] = await pool.execute(
    `SELECT LOWER(gli.ingredient_name) AS item_name, AVG(gli.estimated_unit_price) AS avg_price
     FROM grocery_list_items gli
     JOIN grocery_lists gl ON gl.id = gli.grocery_list_id
     WHERE gl.user_id = ? AND gli.estimated_unit_price IS NOT NULL
     GROUP BY LOWER(gli.ingredient_name)`,
    [userId]
  );
  listPriceRows.forEach((p) => {
    const key = p.item_name.toLowerCase().trim();
    if (!priceMap.has(key)) {
      priceMap.set(key, parseFloat(p.avg_price));
    }
  });

  // 6. Calculate recipe costs
  const recipeCostMap = new Map();
  ingredients.forEach((ing) => {
    const rId = ing.recipe_id;
    if (!recipeCostMap.has(rId)) {
      recipeCostMap.set(rId, { totalCost: 0, totalIngs: 0, pricedIngs: 0, ingredientsList: [] });
    }
    const rData = recipeCostMap.get(rId);
    rData.totalIngs++;

    const ingNameLower = ing.ingredient_name.toLowerCase().trim();
    const unitPrice = priceMap.get(ingNameLower);
    const qty = parseQuantityNumber(ing.quantity) || 1;

    let cost = null;
    if (unitPrice !== undefined && unitPrice !== null) {
      cost = parseFloat((qty * unitPrice).toFixed(2));
      rData.totalCost += cost;
      rData.pricedIngs++;
    }

    rData.ingredientsList.push({
      ingredient_name: ing.ingredient_name,
      quantity: ing.quantity,
      unit: ing.unit,
      unit_price: unitPrice || null,
      estimated_cost: cost,
    });
  });

  // 7. Assemble meals with costs
  let totalPlanCost = 0;
  let totalIngredientsCount = 0;
  let pricedIngredientsCount = 0;

  const slotBreakdown = {
    Breakfast: 0,
    Lunch: 0,
    'Evening Snacks': 0,
    Dinner: 0,
  };

  const processedMeals = mealRows.map((meal) => {
    const rCost = recipeCostMap.get(meal.recipe_id) || { totalCost: 0, totalIngs: 0, pricedIngs: 0, ingredientsList: [] };
    const servingsRatio = (meal.servings || 1) / (meal.recipe_default_servings || 1);
    const mealCost = parseFloat((rCost.totalCost * servingsRatio).toFixed(2));
    const costPerServing = meal.servings > 0 ? parseFloat((mealCost / meal.servings).toFixed(2)) : 0;

    totalPlanCost += mealCost;
    totalIngredientsCount += rCost.totalIngs;
    pricedIngredientsCount += rCost.pricedIngs;

    if (slotBreakdown[meal.meal_type] !== undefined) {
      slotBreakdown[meal.meal_type] += mealCost;
    }

    return {
      meal_type: meal.meal_type,
      plan_date: meal.plan_date,
      recipe_name: meal.recipe_name,
      servings: meal.servings,
      cost: mealCost,
      cost_per_serving: costPerServing,
      is_fully_priced: rCost.totalIngs > 0 && rCost.totalIngs === rCost.pricedIngs,
      ingredients: rCost.ingredientsList,
    };
  });

  const completeness = totalIngredientsCount > 0 ? Math.round((pricedIngredientsCount / totalIngredientsCount) * 100) : 0;

  return {
    meal_plan_id: plan.id,
    plan_name: plan.plan_name,
    plan_type: plan.plan_type,
    start_date: plan.start_date,
    end_date: plan.end_date,
    total_estimated_cost: parseFloat(totalPlanCost.toFixed(2)),
    pricing_completeness_percentage: completeness,
    is_fully_priced: completeness === 100,
    slot_costs: {
      Breakfast: parseFloat(slotBreakdown.Breakfast.toFixed(2)),
      Lunch: parseFloat(slotBreakdown.Lunch.toFixed(2)),
      'Evening Snacks': parseFloat(slotBreakdown['Evening Snacks'].toFixed(2)),
      Dinner: parseFloat(slotBreakdown.Dinner.toFixed(2)),
    },
    meals: processedMeals,
  };
};

module.exports = {
  parseQuantityNumber,
  upsertBudget,
  getUserBudgets,
  updateBudgetById,
  deleteBudgetById,
  updateGroceryItemPrice,
  getGroceryCost,
  recordExpense,
  getExpenseById,
  getUserExpenses,
  updateExpense,
  deleteExpense,
  getBudgetSummary,
  getSpendingTrends,
  getCategoryExpenseSummary,
  getBudgetAlertsAndSuggestions,
  getMealPlanCost,
};
