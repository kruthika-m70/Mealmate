/**
 * run-day4-migration.js
 * Reads and executes the Day 4 SQL migration to create meal_plans and meal_plan_items tables.
 */
'use strict';

const fs   = require('fs');
const path = require('path');
require('dotenv').config();

const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host     : process.env.DB_HOST     || 'localhost',
    port     : Number(process.env.DB_PORT) || 3306,
    user     : process.env.DB_USER     || 'root',
    password : process.env.DB_PASSWORD || '',
    database : process.env.DB_NAME     || 'mealmate',
    multipleStatements: true,
  });

  console.log('[Day4 Migration] Connected to MySQL database:', process.env.DB_NAME);

  const sqlFile = path.join(__dirname, 'migration_day4_meal_plans.sql');
  const sql     = fs.readFileSync(sqlFile, 'utf8');

  try {
    await conn.query(sql);
    console.log('[Day4 Migration] ✅  meal_plans and meal_plan_items tables created (or already exist).');

    // Verify
    const [tables] = await conn.query(
      `SELECT TABLE_NAME FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME IN ('meal_plans','meal_plan_items')`,
      [process.env.DB_NAME || 'mealmate']
    );
    console.log('[Day4 Migration] Tables confirmed:', tables.map(t => t.TABLE_NAME));
  } catch (err) {
    console.error('[Day4 Migration] ❌  Error running migration:', err.message);
    process.exit(1);
  } finally {
    await conn.end();
  }
})();

