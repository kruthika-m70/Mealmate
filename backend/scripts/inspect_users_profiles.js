const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { pool } = require('../config/db');

async function run() {
  const [tables] = await pool.query('SHOW TABLES');
  console.log('Tables:', tables.map(t => Object.values(t)[0]));
  
  const [userCols] = await pool.query('DESCRIBE users');
  console.log('users cols:', userCols.map(c => c.Field));

  const [profilesCols] = await pool.query('DESCRIBE profiles').catch(() => [[]]);
  if (profilesCols.length) {
    console.log('profiles cols:', profilesCols.map(c => c.Field));
    const [sample] = await pool.query('SELECT * FROM profiles LIMIT 3');
    console.log('profiles sample:', sample);
  }

  const [userProfilesCols] = await pool.query('DESCRIBE user_profiles').catch(() => [[]]);
  if (userProfilesCols.length) {
    console.log('user_profiles cols:', userProfilesCols.map(c => c.Field));
    const [sample] = await pool.query('SELECT * FROM user_profiles LIMIT 3');
    console.log('user_profiles sample:', sample);
  }

  const [usersSample] = await pool.query('SELECT user_id, full_name, email, role, created_at FROM users LIMIT 5');
  console.log('sample users:', usersSample);

  await pool.end();
}
run();
