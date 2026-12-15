const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function runMigration() {
  console.log('=== RUNNING ADMIN & AUDIT LOG MIGRATION ===');
  
  // 1. Check if role column exists in users
  const [cols] = await pool.query('SHOW COLUMNS FROM users LIKE "role"');
  if (cols.length === 0) {
    console.log('Adding "role" column to users table...');
    await pool.query("ALTER TABLE users ADD COLUMN role ENUM('user', 'admin') DEFAULT 'user' AFTER email");
    console.log('Role column added successfully.');
  } else {
    console.log('Role column already exists in users table.');
  }

  // 2. Create audit_logs table
  console.log('Creating or verifying audit_logs table...');
  await pool.query(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      log_id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NULL,
      user_email VARCHAR(150) NULL,
      user_role VARCHAR(20) DEFAULT 'user',
      action_type VARCHAR(50) NOT NULL,
      module_name VARCHAR(50) NOT NULL,
      description VARCHAR(500) NOT NULL,
      record_id VARCHAR(50) NULL,
      metadata JSON NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_audit_user_id (user_id),
      INDEX idx_audit_module (module_name),
      INDEX idx_audit_action (action_type),
      INDEX idx_audit_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);
  console.log('audit_logs table verified.');

  console.log('Migration completed successfully.');
  await pool.end();
}

runMigration().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
