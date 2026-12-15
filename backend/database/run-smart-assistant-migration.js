/**
 * run-smart-assistant-migration.js
 * Safely creates assistant_conversations and assistant_messages tables.
 */
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { pool } = require('../config/db');

async function runSmartAssistantMigration() {
  console.log('--- Starting MealMate Smart Assistant Migration ---');
  let connection;
  try {
    connection = await pool.getConnection();
    const sqlPath = path.join(__dirname, 'migration_smart_assistant.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    const statements = sql
      .split('\n')
      .filter((line) => !line.trim().startsWith('--'))
      .join('\n')
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      await connection.query(stmt);
    }

    console.log('✓ assistant_conversations and assistant_messages tables verified/created.');
    console.log('--- Smart Assistant Migration Completed Successfully ---');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    if (connection) connection.release();
    await pool.end();
  }
}

runSmartAssistantMigration();
