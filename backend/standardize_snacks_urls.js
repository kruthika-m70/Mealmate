require('dotenv').config();
const { pool } = require('./config/db');

async function fix() {
  const [res] = await pool.query(
    `UPDATE recipes
     SET image_url = CONCAT('/images/recipes/snacks/', SUBSTRING_INDEX(image_url, '/', -1))
     WHERE category = 'Snacks' AND image_url NOT LIKE '/images/recipes/snacks/%'`
  );
  console.log('Standardized paths affected:', res.affectedRows);

  const [r] = await pool.query(
    "SELECT COUNT(*) as c FROM recipes WHERE category = 'Snacks' AND image_url LIKE '/images/recipes/snacks/%'"
  );
  console.log('Snacks with /images/recipes/snacks/%:', r[0].c);

  await pool.end();
}

fix().catch(err => {
  console.error(err);
  process.exit(1);
});
