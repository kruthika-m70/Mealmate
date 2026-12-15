/**
 * Audit Service
 * Central activity logger for MealMate.
 * Records security-sensitive and operational user & admin events into MySQL.
 * Never stores passwords, tokens, or sensitive health secrets.
 */
'use strict';

const { pool } = require('../config/db');

/**
 * Log an application activity.
 *
 * @param {object} params
 * @param {number|null} [params.userId]
 * @param {string|null} [params.userEmail]
 * @param {string} [params.userRole='user']
 * @param {string} params.actionType - e.g., 'LOGIN', 'CREATE', 'UPDATE', 'DELETE', 'STATUS_CHANGE'
 * @param {string} params.moduleName - e.g., 'Auth', 'Profile', 'Recipe', 'MealPlanner', 'Grocery', 'Budget', 'Nutrition', 'Health', 'Admin'
 * @param {string} params.description - Human-readable summary of the action
 * @param {string|number|null} [params.recordId] - ID of affected record
 * @param {object|null} [params.metadata] - Extra non-sensitive metadata
 */
const logActivity = async ({
  userId = null,
  userEmail = null,
  userRole = 'user',
  actionType = 'INFO',
  moduleName = null,
  module = null,
  description = '',
  recordId = null,
  metadata = null,
} = {}) => {
  try {
    const finalModule = moduleName || module || 'General';
    const metaString = metadata ? JSON.stringify(metadata) : null;
    const query = `
      INSERT INTO audit_logs 
        (user_id, user_email, user_role, action_type, module_name, description, record_id, metadata)
      VALUES 
        (?, ?, ?, ?, ?, ?, ?, ?);
    `;
    await pool.execute(query, [
      userId ?? null,
      userEmail ?? null,
      userRole ?? 'user',
      actionType ?? 'INFO',
      finalModule ?? 'General',
      (description || '').slice(0, 500),
      recordId ? String(recordId) : null,
      metaString,
    ]);
  } catch (error) {
    // Non-blocking logger: log error to console but don't break user request flow
    console.error('[AuditService Error]:', error.message);
  }
};

module.exports = {
  logActivity,
};
