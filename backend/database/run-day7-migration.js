/**
 * run-day7-migration.js
 * Executes Day 7 database schema migration for Smart Food Budget Management.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../.env') });

const { pool } = require('../config/db');

async function runMigration() {
  console.log('Starting Day 7 Database Migration...');
  const conn = await pool.getConnection();

  try {
    // 1. Check and add estimated_unit_price to grocery_list_items
    const [cols] = await conn.query('DESCRIBE grocery_list_items');
    const hasCol = cols.some((c) => c.Field === 'estimated_unit_price');
    if (!hasCol) {
      console.log('Adding estimated_unit_price to grocery_list_items...');
      await conn.query('ALTER TABLE grocery_list_items ADD COLUMN estimated_unit_price DECIMAL(10, 2) DEFAULT NULL AFTER unit');
      console.log('✓ Added estimated_unit_price column.');
    } else {
      console.log('✓ estimated_unit_price column already present.');
    }

    // 2. Execute table creations
    await conn.query(`
      CREATE TABLE IF NOT EXISTS food_budgets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        budget_period ENUM('daily', 'weekly', 'monthly') NOT NULL,
        budget_amount DECIMAL(10, 2) NOT NULL,
        start_date DATE DEFAULT NULL,
        end_date DATE DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_user_period (user_id, budget_period),
        INDEX idx_user_budget (user_id, budget_period),
        CONSTRAINT fk_food_budgets_user
          FOREIGN KEY (user_id) REFERENCES users(user_id)
          ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('✓ food_budgets table created/verified.');

    await conn.query(`
      CREATE TABLE IF NOT EXISTS grocery_expenses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        grocery_list_id INT DEFAULT NULL,
        expense_date DATE NOT NULL,
        total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        notes TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_expense_user_date (user_id, expense_date),
        CONSTRAINT fk_grocery_expenses_user
          FOREIGN KEY (user_id) REFERENCES users(user_id)
          ON DELETE CASCADE,
        CONSTRAINT fk_grocery_expenses_list
          FOREIGN KEY (grocery_list_id) REFERENCES grocery_lists(id)
          ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('✓ grocery_expenses table created/verified.');

    await conn.query(`
      CREATE TABLE IF NOT EXISTS grocery_expense_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        expense_id INT NOT NULL,
        grocery_item_id INT DEFAULT NULL,
        item_name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL DEFAULT 'Other Items',
        quantity VARCHAR(50) NOT NULL DEFAULT '1',
        unit VARCHAR(50) DEFAULT '',
        unit_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        total_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_expense_items_cat (category),
        INDEX idx_expense_items_expense (expense_id),
        CONSTRAINT fk_expense_items_parent
          FOREIGN KEY (expense_id) REFERENCES grocery_expenses(id)
          ON DELETE CASCADE,
        CONSTRAINT fk_expense_items_grocery_item
          FOREIGN KEY (grocery_item_id) REFERENCES grocery_list_items(id)
          ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);
    console.log('✓ grocery_expense_items table created/verified.');

    // 3. Verify created tables
    const [budgetCols] = await conn.query('DESCRIBE food_budgets');
    console.log('food_budgets columns:', budgetCols.map((c) => c.Field).join(', '));

    const [expenseCols] = await conn.query('DESCRIBE grocery_expenses');
    console.log('grocery_expenses columns:', expenseCols.map((c) => c.Field).join(', '));

    const [expenseItemCols] = await conn.query('DESCRIBE grocery_expense_items');
    console.log('grocery_expense_items columns:', expenseItemCols.map((c) => c.Field).join(', '));

    console.log('\nAll Day 7 tables and columns are active and verified in MySQL!');
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  } finally {
    conn.release();
    process.exit(0);
  }
}

runMigration();
