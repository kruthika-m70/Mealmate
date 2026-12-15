/**
 * run-day5-migration.js
 * Executes the Day 5 database migration: adds cooking_time and cooking_tips to recipes table
 * and updates all 24 recipes with authentic cooking tips and times.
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

  console.log('[Day5 Migration] Connected to MySQL database:', process.env.DB_NAME);

  const sqlFile = path.join(__dirname, 'migration_day5_cooking_guide.sql');
  const sql = fs.readFileSync(sqlFile, 'utf8');

  try {
    await conn.query(sql);
    console.log('[Day5 Migration] ✅ cooking_time and cooking_tips columns verified/created.');
    console.log('[Day5 Migration] ✅ Cooking times and tips populated for all 24 recipes.');

    // Verification
    const [cols] = await conn.query(
      `SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'recipes' AND COLUMN_NAME IN ('cooking_time', 'cooking_tips')`,
      [process.env.DB_NAME || 'mealmate']
    );
    console.log('[Day5 Migration] Columns confirmed:', cols);

    const [sample] = await conn.query(
      `SELECT id, name, preparation_time, cooking_time, cooking_tips FROM recipes WHERE id = 1`
    );
    console.log('[Day5 Migration] Sample recipe (Idli):', {
      name: sample[0].name,
      prep: sample[0].preparation_time,
      cook: sample[0].cooking_time,
      tips: sample[0].cooking_tips,
    });
  } catch (err) {
    console.error('[Day5 Migration] ❌ Error executing migration:', err.message);
    process.exit(1);
  } finally {
    await conn.end();
  }
})();

