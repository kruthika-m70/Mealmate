/**
 * run-day6-migration.js
 * Executes SQL migration to create grocery_lists and grocery_list_items tables in MySQL.
 */
'use strict';

const fs = require('fs');
const path = require('path');
require('dotenv').config();
const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mealmate',
    multipleStatements: true,
  });

  console.log('[Day 6 Migration] Connected to MySQL database:', process.env.DB_NAME);

  const sqlFile = path.join(__dirname, 'migration_day6_grocery.sql');
  const sql = fs.readFileSync(sqlFile, 'utf8');

  try {
    await conn.query(sql);
    console.log('[Day 6 Migration] ✅ grocery_lists and grocery_list_items tables created or verified.');

    const [tables] = await conn.query(
      `SELECT TABLE_NAME FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME IN ('grocery_lists', 'grocery_list_items')`,
      [process.env.DB_NAME || 'mealmate']
    );
    console.log('[Day 6 Migration] Confirmed tables:', tables.map((t) => t.TABLE_NAME));
  } catch (err) {
    console.error('[Day 6 Migration] ❌ Error executing migration:', err.message);
    process.exit(1);
  } finally {
    await conn.end();
  }
})();
