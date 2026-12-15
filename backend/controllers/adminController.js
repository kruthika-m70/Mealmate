/**
 * Admin Controller
 * High-level administrative analytics, user management, and audit log exploration.
 */
'use strict';

const { pool } = require('../config/db');
const userModel = require('../models/userModel');
const { logActivity } = require('../services/auditService');

/**
 * @desc    Get dashboard metrics & system overview
 * @route   GET /api/admin/overview
 * @access  Private (Admin only)
 */
const getOverview = async (req, res, next) => {
  try {
    // 1. User stats
    const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) as totalUsers FROM users');
    
    // Active users: users with an audit entry in the last 30 days or active profile
    const [[{ activeUsers }]] = await pool.query(`
      SELECT COUNT(DISTINCT user_id) as activeUsers 
      FROM audit_logs 
      WHERE user_id IS NOT NULL AND created_at >= NOW() - INTERVAL 30 DAY
    `);

    // 2. Recipe metrics
    const [[{ totalRecipes }]] = await pool.query('SELECT COUNT(*) as totalRecipes FROM recipes');
    const [recipesByCategory] = await pool.query(`
      SELECT category, COUNT(*) as count 
      FROM recipes 
      GROUP BY category 
      ORDER BY count DESC
    `);

    // 3. Meal planning & Grocery metrics
    const [[{ totalMealPlans }]] = await pool.query('SELECT COUNT(*) as totalMealPlans FROM meal_plans');
    const [[{ totalGroceryLists }]] = await pool.query('SELECT COUNT(*) as totalGroceryLists FROM grocery_lists');
    const [[groceryStats]] = await pool.query(`
      SELECT 
        COALESCE(SUM(is_purchased = 1), 0) as purchased,
        COALESCE(SUM(is_purchased = 0), 0) as pending
      FROM grocery_list_items
    `);

    // 4. Assistant conversations
    const [[{ totalAssistantConversations }]] = await pool.query('SELECT COUNT(*) as totalAssistantConversations FROM cooking_chat_messages');

    // 5. Budgets & Expenses
    const [[{ totalBudgets }]] = await pool.query('SELECT COUNT(*) as totalBudgets FROM food_budgets');
    const [[{ totalExpenses }]] = await pool.query('SELECT COUNT(*) as totalExpenses FROM grocery_expenses');

    // 6. Nutrition & Health records
    const [[{ totalNutritionRecords }]] = await pool.query('SELECT COUNT(*) as totalNutritionRecords FROM meal_consumption');
    const [[{ totalHealthTips }]] = await pool.query('SELECT COUNT(*) as totalHealthTips FROM health_tips');
    const [[{ totalHealthLogs }]] = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM daily_steps) + 
        (SELECT COUNT(*) FROM water_intake) + 
        (SELECT COUNT(*) FROM weight_history) as totalHealthLogs
    `);

    // 7. Recent activity (last 15 events)
    const [recentActivity] = await pool.query(`
      SELECT * FROM audit_logs 
      ORDER BY created_at DESC 
      LIMIT 15
    `);

    // 8. Recent system & admin changes
    const [recentSystemChanges] = await pool.query(`
      SELECT * FROM audit_logs 
      WHERE user_role = 'admin' OR module_name = 'Admin' OR action_type = 'SYSTEM_CHANGE'
      ORDER BY created_at DESC 
      LIMIT 10
    `);

    return res.status(200).json({
      success: true,
      data: {
        totalUsers: Number(totalUsers || 0),
        activeUsers: Math.max(Number(activeUsers || 0), 1),
        totalRecipes: Number(totalRecipes || 0),
        recipesByCategory,
        totalMealPlans: Number(totalMealPlans || 0),
        totalGroceryLists: Number(totalGroceryLists || 0),
        groceryItems: {
          purchased: Number(groceryStats.purchased || 0),
          pending: Number(groceryStats.pending || 0),
          total: Number(groceryStats.purchased || 0) + Number(groceryStats.pending || 0),
        },
        totalAssistantConversations: Number(totalAssistantConversations || 0),
        totalBudgetRecords: Number(totalBudgets || 0) + Number(totalExpenses || 0),
        totalNutritionRecords: Number(totalNutritionRecords || 0),
        totalHealthTips: Number(totalHealthTips || 0),
        totalHealthLogs: Number(totalHealthLogs || 0),
        recentActivity,
        recentSystemChanges,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search, filter, and paginate audit logs
 * @route   GET /api/admin/audit-logs
 * @access  Private (Admin only)
 */
const getAuditLogs = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(5, parseInt(req.query.limit, 10) || 15));
    const offset = (page - 1) * limit;

    const { module, actionType, user, startDate, endDate, search } = req.query;

    let whereClauses = [];
    let params = [];

    if (module && module !== 'All') {
      whereClauses.push('module_name = ?');
      params.push(module);
    }

    if (actionType && actionType !== 'All') {
      whereClauses.push('action_type = ?');
      params.push(actionType);
    }

    if (user) {
      whereClauses.push('(user_id = ? OR LOWER(user_email) LIKE LOWER(?))');
      params.push(parseInt(user, 10) || 0, `%${user.trim()}%`);
    }

    if (startDate) {
      whereClauses.push('created_at >= ?');
      params.push(`${startDate} 00:00:00`);
    }

    if (endDate) {
      whereClauses.push('created_at <= ?');
      params.push(`${endDate} 23:59:59`);
    }

    if (search && search.trim()) {
      whereClauses.push('(LOWER(description) LIKE LOWER(?) OR LOWER(user_email) LIKE LOWER(?) OR record_id LIKE ?)');
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // Total count for pagination
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total FROM audit_logs ${whereSql}`,
      params
    );

    // Paginated rows
    const query = `
      SELECT * FROM audit_logs 
      ${whereSql}
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `;
    const [logs] = await pool.query(query, [...params, limit, offset]);

    return res.status(200).json({
      success: true,
      data: {
        logs,
        pagination: {
          total: Number(total),
          page,
          limit,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Export activity log report as CSV
 * @route   GET /api/admin/audit-logs/export
 * @access  Private (Admin only)
 */
const exportAuditLogs = async (req, res, next) => {
  try {
    const [logs] = await pool.query(`
      SELECT log_id, user_id, user_email, user_role, action_type, module_name, description, record_id, created_at 
      FROM audit_logs 
      ORDER BY created_at DESC 
      LIMIT 2000
    `);

    // Build CSV content
    const headers = ['Log ID', 'User ID', 'User Email', 'Role', 'Action Type', 'Module', 'Description', 'Record ID', 'Timestamp'];
    const rows = logs.map(l => [
      l.log_id,
      l.user_id || 'N/A',
      `"${(l.user_email || '').replace(/"/g, '""')}"`,
      l.user_role || 'user',
      l.action_type,
      l.module_name,
      `"${(l.description || '').replace(/"/g, '""')}"`,
      l.record_id || 'N/A',
      new Date(l.created_at).toISOString(),
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=mealmate-activity-report-${Date.now()}.csv`);
    return res.status(200).send(csvContent);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user management overview
 * @route   GET /api/admin/users
 * @access  Private (Admin only)
 */
const getUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(5, parseInt(req.query.limit, 10) || 10));
    const search = req.query.search || '';

    const users = await userModel.getAllUsers({ page, limit, search });
    const total = await userModel.countUsers(search);

    return res.status(200).json({
      success: true,
      data: {
        users,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a user's role
 * @route   PATCH /api/admin/users/:userId/role
 * @access  Private (Admin only)
 */
const updateUserRole = async (req, res, next) => {
  try {
    const targetUserId = parseInt(req.params.userId, 10);
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role specified. Must be "user" or "admin".',
      });
    }

    // Safety: prevent admin from demoting themselves
    if (req.user.userId === targetUserId && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'You cannot revoke your own administrator privileges.',
      });
    }

    const updated = await userModel.updateUserRole(targetUserId, role);
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'User not found or role unchanged.',
      });
    }

    await logActivity({
      userId: req.user.userId,
      userEmail: req.user.email,
      userRole: 'admin',
      actionType: 'UPDATE_ROLE',
      moduleName: 'Admin',
      description: `Admin updated User ID ${targetUserId} role to "${role}"`,
      recordId: targetUserId,
    });

    return res.status(200).json({
      success: true,
      message: `User role successfully updated to ${role}.`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOverview,
  getAuditLogs,
  exportAuditLogs,
  getUsers,
  updateUserRole,
};
