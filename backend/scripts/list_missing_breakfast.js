const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function listMissing() {
  const [recipes] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url, description FROM recipes WHERE category = "Breakfast" ORDER BY id'
  );
  const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');

  const missing = [];
  const valid = [];

  for (const r of recipes) {
    let ok = false;
    let p = null;
    if (r.image_url) {
      p = path.join(pubRoot, r.image_url.replace(/^\//, ''));
      if (fs.existsSync(p) && fs.statSync(p).size > 0) {
        ok = true;
      }
    }
    if (ok) valid.push(r);
    else missing.push({ ...r, expectedPath: p });
  }

  console.log(`Total breakfast recipes: ${recipes.length}`);
  console.log(`Valid on disk: ${valid.length}`);
  console.log(`Missing on disk: ${missing.length}`);
  console.log('\nAll missing recipes:');
  missing.forEach(m => console.log(`[${m.id}] ${m.name} [${m.dietary_type}] => ${m.image_url}`));

  await pool.end();
}

listMissing().catch(console.error);
