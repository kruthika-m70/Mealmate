/**
 * Admin Service
 * API client methods for MealMate Admin Dashboard & Activity Auditing.
 */
import api from './api';

export const getAdminOverview = async () => {
  const response = await api.get('/admin/overview');
  return response.data;
};

export const getAuditLogs = async (params = {}) => {
  const response = await api.get('/admin/audit-logs', { params });
  return response.data;
};

export const exportAuditLogs = async () => {
  const response = await api.get('/admin/audit-logs/export', { responseType: 'blob' });
  return response;
};

export const getAdminUsers = async (params = {}) => {
  const response = await api.get('/admin/users', { params });
  return response.data;
};

export const updateUserRole = async (userId, role) => {
  const response = await api.patch(`/admin/users/${userId}/role`, { role });
  return response.data;
};
