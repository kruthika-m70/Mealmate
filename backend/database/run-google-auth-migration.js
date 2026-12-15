/**
 * run-google-auth-migration.js
 * Safely adds google_id, auth_provider, and avatar_url to the users table
 * and ensures password can be NULL for Google-authenticated users.
 * Fully idempotent and non-destructive.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { pool } = require('../config/db');

async function runGoogleAuthMigration() {
  console.log('--- Starting MealMate Google Auth Migration ---');
  let connection;
  try {
    connection = await pool.getConnection();

    // 1. Inspect existing columns in users table
    const [cols] = await connection.query(`
      SELECT COLUMN_NAME, IS_NULLABLE, COLUMN_TYPE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'
    `);
    const colMap = new Map(cols.map(c => [c.COLUMN_NAME, c]));

    // 2. Allow NULL for password
    const pwdCol = colMap.get('password');
    if (pwdCol && pwdCol.IS_NULLABLE === 'NO') {
      console.log('Modifying password column to allow NULL...');
      await connection.query('ALTER TABLE users MODIFY password VARCHAR(255) NULL');
      console.log('✓ Password column is now nullable.');
    } else {
      console.log('✓ Password column is already nullable.');
    }

    // 3. Add google_id column if missing
    if (!colMap.has('google_id')) {
      console.log('Adding google_id column...');
      await connection.query(`
        ALTER TABLE users 
        ADD COLUMN google_id VARCHAR(255) NULL AFTER email,
        ADD UNIQUE INDEX idx_users_google_id (google_id)
      `);
      console.log('✓ google_id column and unique index added.');
    } else {
      console.log('✓ google_id column already exists.');
    }

    // 4. Add auth_provider column if missing
    if (!colMap.has('auth_provider')) {
      console.log('Adding auth_provider column...');
      await connection.query(`
        ALTER TABLE users 
        ADD COLUMN auth_provider ENUM('local', 'google') NOT NULL DEFAULT 'local' AFTER role
      `);
      console.log('✓ auth_provider column added.');
    } else {
      console.log('✓ auth_provider column already exists.');
    }

    // 5. Add avatar_url column if missing
    if (!colMap.has('avatar_url')) {
      console.log('Adding avatar_url column...');
      await connection.query(`
        ALTER TABLE users 
        ADD COLUMN avatar_url VARCHAR(500) NULL AFTER auth_provider
      `);
      console.log('✓ avatar_url column added.');
    } else {
      console.log('✓ avatar_url column already exists.');
    }

    console.log('--- Google Auth Migration Completed Successfully ---');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    if (connection) connection.release();
    await pool.end();
  }
}

runGoogleAuthMigration();
