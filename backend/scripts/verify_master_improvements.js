/**
 * verify_master_improvements.js
 * End-to-end verification script for MealMate Master Project Improvement
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { pool } = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { logActivity } = require('../services/auditService');

async function verifyAll() {
  console.log('====================================================');
  console.log('MEALMATE MASTER PROJECT IMPROVEMENT VERIFICATION');
  console.log('====================================================\n');

  let passes = 0;
  let failures = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ${message}`);
      passes++;
    } else {
      console.error(`[FAIL] ${message}`);
      failures++;
    }
  }

  try {
    // 1. Verify Recipes Table Integrity (All 500 recipes preserved)
    const [recipeCount] = await pool.query('SELECT COUNT(*) as total FROM recipes');
    assert(recipeCount[0].total === 500, `Recipes count preserved: ${recipeCount[0].total} / 500`);

    const [categoryBreakdown] = await pool.query(`
      SELECT category, COUNT(*) as count 
      FROM recipes 
      GROUP BY category
    `);
    console.log('   Recipe Breakdown by Category:');
    categoryBreakdown.forEach(c => console.log(`   - ${c.category}: ${c.count}`));

    // 2. Verify Users Table & Admin Account
    const [columns] = await pool.query(`
      SELECT COLUMN_NAME, COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'role'
    `);
    assert(columns.length > 0, `Users table has 'role' column: ${columns[0]?.COLUMN_TYPE}`);

    const [adminUser] = await pool.query("SELECT user_id, full_name, email, role, password FROM users WHERE email = 'admin@mealmate.com'");
    assert(adminUser.length > 0, 'Admin account exists: admin@mealmate.com');
    assert(adminUser[0]?.role === 'admin', `Admin account has role='admin' (found: ${adminUser[0]?.role})`);

    const isMatch = await bcrypt.compare('AdminMealMate@2026', adminUser[0].password);
    assert(isMatch, 'Admin password hash verification succeeds');

    // 3. Verify Audit Logs Table
    const [auditTable] = await pool.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'audit_logs'
    `);
    assert(auditTable.length > 0, 'Table audit_logs exists in database');

    // 4. Test Audit Logging System
    await logActivity({
      userId: adminUser[0].user_id,
      userEmail: adminUser[0].email,
      userRole: adminUser[0].role,
      actionType: 'SYSTEM_TEST',
      module: 'Verification',
      description: 'Master project improvement end-to-end verification run',
      ipAddress: '127.0.0.1',
    });

    const [latestLog] = await pool.query("SELECT * FROM audit_logs WHERE action_type = 'SYSTEM_TEST' ORDER BY log_id DESC LIMIT 1");
    assert(latestLog.length > 0, 'Audit logging successfully recorded SYSTEM_TEST event');

    // 5. JWT Generation & Role Payload Verification
    const token = jwt.sign(
      { id: adminUser[0].user_id, email: adminUser[0].email, role: adminUser[0].role },
      process.env.JWT_SECRET || 'your_super_secret_jwt_key_here',
      { expiresIn: '1h' }
    );
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_super_secret_jwt_key_here');
    assert(decoded.role === 'admin', `JWT token correctly preserves role: '${decoded.role}'`);

    console.log('\n====================================================');
    console.log(`VERIFICATION SUMMARY: ${passes} Passed, ${failures} Failed`);
    console.log('====================================================');
  } catch (err) {
    console.error('Verification error:', err);
  } finally {
    await pool.end();
  }
}

verifyAll();
