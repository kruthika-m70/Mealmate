const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function main() {
  const [rows] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE name LIKE "%Corn%Spinach%" OR name LIKE "%Spinach%Corn%" OR name LIKE "%Toast%" OR name LIKE "%Sandwich%"'
  );
  console.log('Matching recipes in DB:');
  rows.forEach(r => console.log(`[${r.id}] ${r.name} (${r.category}, ${r.dietary_type}) -> ${r.image_url}`));
  await pool.end();
}

main().catch(console.error);
