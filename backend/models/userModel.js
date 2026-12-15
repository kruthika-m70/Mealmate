/**
 * User Model
 * Encapsulates parameterized SQL queries for the 'users' table in MySQL.
 */
const { pool } = require('../config/db');

/**
 * Finds a user by email address (case-insensitive search).
 * Used during login and duplicate email registration check.
 * 
 * @param {string} email
 * @returns {Promise<object|null>} Returns user object or null if not found
 */
const findByEmail = async (email) => {
  const query = `
    SELECT 
      user_id,
      full_name,
      email,
      role,
      google_id,
      auth_provider,
      avatar_url,
      password,
      created_at
    FROM users 
    WHERE LOWER(email) = LOWER(?)
    LIMIT 1;
  `;
  const [rows] = await pool.execute(query, [email.trim()]);
  return rows.length > 0 ? rows[0] : null;
};

/**
 * Finds a user by Google ID.
 * 
 * @param {string} googleId
 * @returns {Promise<object|null>}
 */
const findByGoogleId = async (googleId) => {
  const query = `
    SELECT 
      user_id,
      full_name,
      email,
      role,
      google_id,
      auth_provider,
      avatar_url,
      password,
      created_at
    FROM users 
    WHERE google_id = ?
    LIMIT 1;
  `;
  const [rows] = await pool.execute(query, [googleId]);
  return rows.length > 0 ? rows[0] : null;
};

/**
 * Finds a user by primary key user_id.
 * Excludes the password column for safety.
 * Used by authMiddleware to populate req.user for protected routes.
 * 
 * @param {number|string} userId
 * @returns {Promise<object|null>} Returns safe user object (no password) or null
 */
const findById = async (userId) => {
  const query = `
    SELECT 
      user_id,
      full_name,
      email,
      role,
      google_id,
      auth_provider,
      avatar_url,
      created_at
    FROM users 
    WHERE user_id = ?
    LIMIT 1;
  `;
  const [rows] = await pool.execute(query, [userId]);
  return rows.length > 0 ? rows[0] : null;
};

/**
 * Inserts a new user into the database with a pre-hashed password.
 * 
 * @param {object} userData
 * @param {string} userData.fullName
 * @param {string} userData.email
 * @param {string} userData.password (bcrypt hash)
 * @returns {Promise<number>} Returns the newly generated insertId (user_id)
 */
const createUser = async ({ fullName, email, password, role = 'user' }) => {
  const query = `
    INSERT INTO users (full_name, email, role, password, auth_provider)
    VALUES (?, ?, ?, ?, 'local');
  `;
  const [result] = await pool.execute(query, [
    fullName.trim(),
    email.trim().toLowerCase(),
    role,
    password,
  ]);
  return result.insertId;
};

/**
 * Creates a new user registered via Google Identity Services using a database transaction.
 * Also initializes an initial empty user_profiles record for the user.
 * 
 * @param {object} data
 * @param {string} data.fullName
 * @param {string} data.email
 * @param {string} data.googleId
 * @param {string|null} [data.avatarUrl]
 * @param {string} [data.role='user']
 * @returns {Promise<number>} Returns new user_id
 */
const createGoogleUser = async ({ fullName, email, googleId, avatarUrl = null, role = 'user' }) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const insertUserQuery = `
      INSERT INTO users (full_name, email, role, google_id, auth_provider, avatar_url, password)
      VALUES (?, ?, ?, ?, 'google', ?, NULL);
    `;
    const [userResult] = await connection.execute(insertUserQuery, [
      fullName.trim(),
      email.trim().toLowerCase(),
      role,
      googleId,
      avatarUrl,
    ]);
    const newUserId = userResult.insertId;

    // Initialize blank user profile
    const insertProfileQuery = `
      INSERT INTO user_profiles (user_id, dietary_preference, planner_type)
      VALUES (?, 'Vegetarian', 'normal');
    `;
    await connection.execute(insertProfileQuery, [newUserId]);

    await connection.commit();
    return newUserId;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

/**
 * Links a verified Google identity to an existing local user account in a transaction.
 * 
 * @param {number} userId
 * @param {string} googleId
 * @param {string|null} [avatarUrl]
 * @returns {Promise<boolean>}
 */
const linkGoogleAccount = async (userId, googleId, avatarUrl = null) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const query = `
      UPDATE users 
      SET google_id = ?, avatar_url = COALESCE(?, avatar_url)
      WHERE user_id = ?;
    `;
    const [result] = await connection.execute(query, [googleId, avatarUrl, userId]);

    await connection.commit();
    return result.affectedRows > 0;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

/**
 * Get paginated users for admin management with comprehensive profile & activity stats.
 */
const getAllUsers = async ({ page = 1, limit = 10, search = '' }) => {
  const offset = (page - 1) * limit;
  let query = `
    SELECT 
      u.user_id,
      u.full_name,
      u.email,
      u.role,
      u.created_at,
      COUNT(DISTINCT a.log_id) as total_activities,
      up.age,
      up.gender,
      up.height_cm,
      up.current_weight_kg,
      up.target_weight_kg,
      up.fitness_goal,
      up.dietary_preference,
      up.health_goal,
      up.activity_level,
      up.planner_type,
      up.food_allergies,
      up.food_restrictions,
      up.preferred_cuisines,
      up.food_dislikes,
      up.preferred_breakfast,
      up.preferred_lunch,
      up.preferred_dinner,
      up.preferred_snacks,
      (SELECT COUNT(*) FROM meal_plans mp WHERE mp.user_id = u.user_id) as total_meal_plans,
      (SELECT COUNT(*) FROM grocery_lists gl WHERE gl.user_id = u.user_id) as total_grocery_lists,
      (SELECT COUNT(*) FROM user_favorites uf WHERE uf.user_id = u.user_id) as total_favorites
    FROM users u
    LEFT JOIN audit_logs a ON u.user_id = a.user_id
    LEFT JOIN user_profiles up ON u.user_id = up.user_id
  `;
  const params = [];

  if (search && search.trim()) {
    query += ` WHERE LOWER(u.full_name) LIKE LOWER(?) 
                  OR LOWER(u.email) LIKE LOWER(?) 
                  OR LOWER(up.dietary_preference) LIKE LOWER(?)
                  OR LOWER(up.fitness_goal) LIKE LOWER(?)
                  OR LOWER(up.health_goal) LIKE LOWER(?)`;
    const term = `%${search.trim()}%`;
    params.push(term, term, term, term, term);
  }

  query += ` GROUP BY u.user_id ORDER BY u.created_at DESC LIMIT ? OFFSET ?`;
  params.push(limit, offset);

  const [rows] = await pool.query(query, params);
  return rows;
};

const countUsers = async (search = '') => {
  let query = `
    SELECT COUNT(DISTINCT u.user_id) as total 
    FROM users u
    LEFT JOIN user_profiles up ON u.user_id = up.user_id
  `;
  const params = [];
  if (search && search.trim()) {
    query += ` WHERE LOWER(u.full_name) LIKE LOWER(?) 
                  OR LOWER(u.email) LIKE LOWER(?) 
                  OR LOWER(up.dietary_preference) LIKE LOWER(?)
                  OR LOWER(up.fitness_goal) LIKE LOWER(?)
                  OR LOWER(up.health_goal) LIKE LOWER(?)`;
    const term = `%${search.trim()}%`;
    params.push(term, term, term, term, term);
  }
  const [rows] = await pool.query(query, params);
  return rows[0]?.total || 0;
};

const updateUserRole = async (userId, role) => {
  const query = `UPDATE users SET role = ? WHERE user_id = ?`;
  const [result] = await pool.execute(query, [role, userId]);
  return result.affectedRows > 0;
};

module.exports = {
  findByEmail,
  findByGoogleId,
  findById,
  createUser,
  createGoogleUser,
  linkGoogleAccount,
  getAllUsers,
  countUsers,
  updateUserRole,
};

