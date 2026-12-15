const path = require('path');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function bootstrapAdmin() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@mealmate.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'AdminMealMate@2026';
  const adminName = process.env.ADMIN_NAME || 'MealMate Administrator';

  console.log(`Bootstrapping Admin Account: ${adminEmail}`);

  const [existing] = await pool.query('SELECT * FROM users WHERE email = ?', [adminEmail]);

  if (existing.length === 0) {
    console.log('Admin account does not exist. Creating new admin user...');
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(adminPassword, saltRounds);

    const [res] = await pool.query(
      'INSERT INTO users (full_name, email, role, password) VALUES (?, ?, "admin", ?)',
      [adminName, adminEmail, hashedPassword]
    );
    console.log(`Admin account created successfully with User ID: ${res.insertId}`);
  } else {
    console.log(`Admin account exists (ID: ${existing[0].user_id}). Ensuring role is 'admin'...`);
    await pool.query('UPDATE users SET role = "admin" WHERE user_id = ?', [existing[0].user_id]);
    console.log('Role verified as admin.');
  }
}

if (require.main === module) {
  bootstrapAdmin()
    .then(() => pool.end())
    .catch(err => {
      console.error('Error bootstrapping admin:', err);
      process.exit(1);
    });
}

module.exports = { bootstrapAdmin };
