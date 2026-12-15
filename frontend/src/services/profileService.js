// Profile Service
// Wraps API calls for user profile management.

import api from './api';

export const createProfile = async (profileData) => {
  const response = await api.post('/profile', profileData);
  return response.data;
};

export const getProfile = async () => {
  const response = await api.get('/profile');
  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await api.put('/profile', profileData);
  return response.data;
};

export default {
  createProfile,
  getProfile,
  updateProfile,
};

