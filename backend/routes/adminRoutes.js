/**
 * Admin Routes
 * Protected endpoints restricted to authenticated users with 'admin' role.
 */
'use strict';

const express = require('express');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');
const {
  getOverview,
  getAuditLogs,
  exportAuditLogs,
  getUsers,
  updateUserRole,
} = require('../controllers/adminController');

const router = express.Router();

// Strict Role-Based Access Control: All admin routes require valid token + admin role
router.use(verifyToken, verifyAdmin);

// Dashboard overview statistics
router.get('/overview', getOverview);

// Searchable & filterable audit logs
router.get('/audit-logs', getAuditLogs);
router.get('/audit-logs/export', exportAuditLogs);

// User management
router.get('/users', getUsers);
router.patch('/users/:userId/role', updateUserRole);

module.exports = router;
