// Profile Model
// Provides parameterized queries for the user_profiles table in MySQL.

const { pool } = require('../config/db');

/**
 * Format profile output object with consistent attributes and aliases.
 */
const formatProfile = (row) => {
  if (!row) return null;
  // Parse JSON columns if they come as strings
  const parseJsonField = (val) => {
    if (!val) return [];
    if (Array.isArray(val) || typeof val === 'object') return val;
    try {
      return JSON.parse(val);
    } catch {
      return [];
    }
  };

  return {
    ...row,
    id: row.profile_id, // alias
    weight_kg: row.current_weight_kg, // alias for backward compatibility
    food_allergies: parseJsonField(row.food_allergies),
    food_restrictions: parseJsonField(row.food_restrictions),
    preferred_cuisines: parseJsonField(row.preferred_cuisines),
  };
};

/**
 * Insert a new profile for a user.
 * @param {object} data - profile fields.
 * @returns {Promise<number>} inserted profile_id
 */
const createProfile = async (data) => {
  const currentWeight = data.current_weight_kg !== undefined ? data.current_weight_kg : data.weight_kg;
  const dietPref = data.dietary_preference || data.diet_preference || null;
  const allergies = data.food_allergies !== undefined ? data.food_allergies : data.allergies;
  const breakfast = data.preferred_breakfast !== undefined ? data.preferred_breakfast : data.breakfast_preference;
  const lunch = data.preferred_lunch !== undefined ? data.preferred_lunch : data.lunch_preference;
  const dinner = data.preferred_dinner !== undefined ? data.preferred_dinner : data.dinner_preference;

  const query = `
    INSERT INTO user_profiles (
      user_id,
      age,
      gender,
      height_cm,
      current_weight_kg,
      target_weight_kg,
      fitness_goal,
      goal_timeline,
      planner_type,
      dietary_preference,
      food_allergies,
      food_restrictions,
      health_goal,
      activity_level,
      preferred_cuisines,
      food_dislikes,
      preferred_snacks,
      preferred_breakfast,
      preferred_lunch,
      preferred_dinner
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`;

  const values = [
    data.userId,
    data.age ? Number(data.age) : null,
    data.gender || null,
    data.height_cm ? parseFloat(data.height_cm) : null,
    currentWeight ? parseFloat(currentWeight) : null,
    data.target_weight_kg ? parseFloat(data.target_weight_kg) : null,
    data.fitness_goal || null,
    data.goal_timeline || null,
    data.planner_type || 'normal',
    dietPref,
    allergies ? JSON.stringify(allergies) : null,
    data.food_restrictions ? JSON.stringify(data.food_restrictions) : null,
    data.health_goal || null,
    data.activity_level || null,
    data.preferred_cuisines ? JSON.stringify(data.preferred_cuisines) : null,
    data.food_dislikes || null,
    data.preferred_snacks || null,
    breakfast || null,
    lunch || null,
    dinner || null,
  ];

  const [result] = await pool.execute(query, values);
  return result.insertId;
};

/**
 * Retrieve a profile by user ID.
 * @param {number} userId
 * @returns {Promise<object|null>}
 */
const getProfileByUserId = async (userId) => {
  const query = `SELECT * FROM user_profiles WHERE user_id = ? LIMIT 1`;
  const [rows] = await pool.execute(query, [userId]);
  return rows.length ? formatProfile(rows[0]) : null;
};

/**
 * Update a profile belonging to a user.
 * @param {number} userId
 * @param {object} data - fields to update.
 * @returns {Promise<object>} updated profile object
 */
const updateProfileByUserId = async (userId, data) => {
  const fields = [];
  const values = [];

  const addField = (colName, val) => {
    fields.push(`${colName} = ?`);
    values.push(val);
  };

  if (data.age !== undefined) addField('age', data.age ? Number(data.age) : null);
  if (data.gender !== undefined) addField('gender', data.gender || null);
  if (data.height_cm !== undefined) addField('height_cm', data.height_cm ? parseFloat(data.height_cm) : null);
  
  if (data.current_weight_kg !== undefined) {
    addField('current_weight_kg', data.current_weight_kg ? parseFloat(data.current_weight_kg) : null);
  } else if (data.weight_kg !== undefined) {
    addField('current_weight_kg', data.weight_kg ? parseFloat(data.weight_kg) : null);
  }

  if (data.target_weight_kg !== undefined) addField('target_weight_kg', data.target_weight_kg ? parseFloat(data.target_weight_kg) : null);
  if (data.fitness_goal !== undefined) addField('fitness_goal', data.fitness_goal || null);
  if (data.goal_timeline !== undefined) addField('goal_timeline', data.goal_timeline || null);
  if (data.planner_type !== undefined) addField('planner_type', data.planner_type || 'normal');

  if (data.dietary_preference !== undefined) {
    addField('dietary_preference', data.dietary_preference || null);
  } else if (data.diet_preference !== undefined) {
    addField('dietary_preference', data.diet_preference || null);
  }

  if (data.food_allergies !== undefined) {
    addField('food_allergies', data.food_allergies ? JSON.stringify(data.food_allergies) : null);
  } else if (data.allergies !== undefined) {
    addField('food_allergies', data.allergies ? JSON.stringify(data.allergies) : null);
  }

  if (data.food_restrictions !== undefined) {
    addField('food_restrictions', data.food_restrictions ? JSON.stringify(data.food_restrictions) : null);
  }

  if (data.health_goal !== undefined) addField('health_goal', data.health_goal || null);
  if (data.activity_level !== undefined) addField('activity_level', data.activity_level || null);

  if (data.preferred_cuisines !== undefined) {
    addField('preferred_cuisines', data.preferred_cuisines ? JSON.stringify(data.preferred_cuisines) : null);
  }

  if (data.food_dislikes !== undefined) addField('food_dislikes', data.food_dislikes || null);
  if (data.preferred_snacks !== undefined) addField('preferred_snacks', data.preferred_snacks || null);

  if (data.preferred_breakfast !== undefined) {
    addField('preferred_breakfast', data.preferred_breakfast || null);
  } else if (data.breakfast_preference !== undefined) {
    addField('preferred_breakfast', data.breakfast_preference || null);
  }

  if (data.preferred_lunch !== undefined) {
    addField('preferred_lunch', data.preferred_lunch || null);
  } else if (data.lunch_preference !== undefined) {
    addField('preferred_lunch', data.lunch_preference || null);
  }

  if (data.preferred_dinner !== undefined) {
    addField('preferred_dinner', data.preferred_dinner || null);
  } else if (data.dinner_preference !== undefined) {
    addField('preferred_dinner', data.dinner_preference || null);
  }

  if (!fields.length) return getProfileByUserId(userId);

  const query = `UPDATE user_profiles SET ${fields.join(', ')} WHERE user_id = ?`;
  values.push(userId);
  await pool.execute(query, values);
  return getProfileByUserId(userId);
};

/**
 * Check whether a profile already exists for a user.
 */
const existsForUser = async (userId) => {
  const profile = await getProfileByUserId(userId);
  return !!profile;
};

module.exports = {
  createProfile,
  getProfileByUserId,
  updateProfileByUserId,
  existsForUser,
};
