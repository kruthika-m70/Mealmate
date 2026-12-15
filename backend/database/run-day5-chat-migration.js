/**
 * run-day5-chat-migration.js
 * Executes SQL migration to create cooking_chat_messages table for Day 5 Cooking Assistant.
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

  console.log('[Day 5 Assistant Migration] Connected to MySQL database:', process.env.DB_NAME);

  const sqlFile = path.join(__dirname, 'migration_day5_chat_messages.sql');
  const sql = fs.readFileSync(sqlFile, 'utf8');

  try {
    await conn.query(sql);
    console.log('[Day 5 Assistant Migration] ✅ cooking_chat_messages table created or verified.');

    const [tables] = await conn.query(
      `SELECT TABLE_NAME FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'cooking_chat_messages'`,
      [process.env.DB_NAME || 'mealmate']
    );
    console.log('[Day 5 Assistant Migration] Confirmed table:', tables.map((t) => t.TABLE_NAME));
  } catch (err) {
    console.error('[Day 5 Assistant Migration] ❌ Error executing migration:', err.message);
    process.exit(1);
  } finally {
    await conn.end();
  }
})();
