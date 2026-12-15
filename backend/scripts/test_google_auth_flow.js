/**
 * test_google_auth_flow.js
 * Verification script to test Google Auth schema, models, services, and security boundaries.
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { pool } = require('../config/db');
const userModel = require('../models/userModel');
const googleAuthService = require('../services/googleAuthService');

async function runTests() {
  console.log('====================================================');
  console.log('🧪 MEALMATE GOOGLE AUTH & DATABASE VERIFICATION TEST');
  console.log('====================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, description) {
    totalTests++;
    if (condition) {
      console.log(`✅ [PASS] Test ${totalTests}: ${description}`);
      passedTests++;
    } else {
      console.error(`❌ [FAIL] Test ${totalTests}: ${description}`);
    }
  }

  try {
    // 1. Database Connection & Schema Verification
    const [columns] = await pool.query(`
      SELECT COLUMN_NAME, IS_NULLABLE, DATA_TYPE, COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'
    `);
    
    const colMap = {};
    columns.forEach(c => colMap[c.COLUMN_NAME] = c);

    assert(colMap['google_id'] !== undefined, "Column 'google_id' exists in 'users' table");
    assert(colMap['auth_provider'] !== undefined, "Column 'auth_provider' exists in 'users' table");
    assert(colMap['avatar_url'] !== undefined, "Column 'avatar_url' exists in 'users' table");
    assert(colMap['password'] && colMap['password'].IS_NULLABLE === 'YES', "Column 'password' allows NULL for Google-registered users");

    // 2. Indexes Verification
    const [indexes] = await pool.query(`SHOW INDEX FROM users WHERE Key_name = 'idx_users_google_id'`);
    assert(indexes.length > 0 && indexes[0].Non_unique === 0, "Unique index 'idx_users_google_id' is active");

    // 3. Verify Existing Local Users are Preserved
    const [localUsers] = await pool.query(`SELECT user_id, email, role, auth_provider FROM users LIMIT 5`);
    assert(localUsers.length > 0, `Users found in database (count: ${localUsers.length})`);
    const allHaveProvider = localUsers.every(u => u.auth_provider === 'local' || u.auth_provider === 'google');
    assert(allHaveProvider, "All existing users have a valid auth_provider");

    // 4. Verify userModel Exports
    assert(typeof userModel.findByGoogleId === 'function', "userModel.findByGoogleId is implemented");
    assert(typeof userModel.createGoogleUser === 'function', "userModel.createGoogleUser is implemented");
    assert(typeof userModel.linkGoogleAccount === 'function', "userModel.linkGoogleAccount is implemented");

    // 5. Test googleAuthService with Invalid Token Rejection
    let rejectedAsExpected = false;
    try {
      await googleAuthService.verifyIdToken('invalid_mock_token_12345');
    } catch (err) {
      rejectedAsExpected = true;
    }
    assert(rejectedAsExpected, "googleAuthService securely rejects forged or invalid ID tokens");

    // 6. Test findByGoogleId Query (returns null for non-existent Google ID)
    const nonExistentGoogleUser = await userModel.findByGoogleId('mock_google_id_99999999');
    assert(nonExistentGoogleUser === null, "findByGoogleId correctly returns null for unknown google_id");

    console.log(`\n====================================================`);
    console.log(`Test Suite Completed: ${passedTests} of ${totalTests} assertions passed.`);
    console.log('====================================================\n');

    process.exit(passedTests === totalTests ? 0 : 1);
  } catch (err) {
    console.error('Fatal error during test run:', err);
    process.exit(1);
  }
}

runTests();
