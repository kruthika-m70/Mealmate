/**
 * test_admin_api.js
 * Unit/Integration test for adminController endpoints
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const adminController = require('../controllers/adminController');
const { pool } = require('../config/db');

async function testAdmin() {
  console.log('Testing Admin Controller Functions...');

  // 1. Test getOverview
  let overviewResult = null;
  const reqOverview = { user: { role: 'admin' } };
  const resOverview = {
    status: (code) => ({
      json: (data) => {
        overviewResult = { code, data };
        return overviewResult;
      }
    }),
    json: (data) => {
      overviewResult = { code: 200, data };
      return overviewResult;
    }
  };
  await adminController.getOverview(reqOverview, resOverview);
  console.log('Admin Overview Result:', JSON.stringify(overviewResult.data.data, null, 2));

  // 2. Test getAuditLogs
  let logsResult = null;
  const reqLogs = { query: { page: 1, limit: 5 } };
  const resLogs = {
    status: (code) => ({
      json: (data) => {
        logsResult = { code, data };
        return logsResult;
      }
    }),
    json: (data) => {
      logsResult = { code: 200, data };
      return logsResult;
    }
  };
  await adminController.getAuditLogs(reqLogs, resLogs);
  console.log(`Audit Logs Result: ${logsResult.data.data.logs.length} logs found, total: ${logsResult.data.data.pagination.total}`);

  // 3. Test getUsers
  let usersResult = null;
  const reqUsers = { query: { page: 1, limit: 5 } };
  const resUsers = {
    status: (code) => ({
      json: (data) => {
        usersResult = { code, data };
        return usersResult;
      }
    }),
    json: (data) => {
      usersResult = { code: 200, data };
      return usersResult;
    }
  };
  await adminController.getUsers(reqUsers, resUsers);
  console.log(`Users Result: ${usersResult.data.data.users.length} users found, total: ${usersResult.data.data.pagination.total}`);

  await pool.end();
}

testAdmin();
