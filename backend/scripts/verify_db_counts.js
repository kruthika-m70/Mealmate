const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function testCounts() {
  const [totalRows] = await pool.query('SELECT count(*) as count FROM recipes');
  const [byCat] = await pool.query('SELECT category, count(*) as count FROM recipes GROUP BY category ORDER BY category');
  console.log(`Total recipes in DB: ${totalRows[0].count}`);
  byCat.forEach(c => console.log(`  ${c.category}: ${c.count}`));

  const [nullOrEmpty] = await pool.query('SELECT count(*) as count FROM recipes WHERE category = "Lunch" AND (image_url IS NULL OR image_url = "")');
  console.log(`Lunch recipes with NULL or empty image_url: ${nullOrEmpty[0].count}`);

  await pool.end();
}

testCounts().catch(console.error);
