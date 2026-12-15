const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const { pool } = require('../config/db');

async function promote() {
  await pool.query("UPDATE users SET role = 'admin' WHERE email = 'mkruthika7007@gmail.com'");
  const [rows] = await pool.query("SELECT user_id, full_name, email, role FROM users WHERE role = 'admin'");
  console.log('Current Admins:', rows);
  await pool.end();
}
promote();
