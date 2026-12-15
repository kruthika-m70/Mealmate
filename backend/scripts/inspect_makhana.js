const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function main() {
  const [rows] = await pool.query(
    'SELECT id, name, category, image_url FROM recipes WHERE image_url LIKE "%makhana%" OR name LIKE "%makhana%"'
  );
  console.log('Makhana recipes in DB:', rows);
  await pool.end();
}

main().catch(console.error);
