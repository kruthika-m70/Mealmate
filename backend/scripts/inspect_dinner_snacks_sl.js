const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function inspect() {
  const slDir = 'D:/sl';
  const slFiles = fs.readdirSync(slDir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  console.log(`=== D:/sl INVENTORY ===`);
  console.log(`Total image files in D:/sl: ${slFiles.length}`);

  const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');
  const dinnerDir = path.join(pubRoot, 'images', 'recipes', 'dinner');
  const snacksDir = path.join(pubRoot, 'images', 'recipes', 'snacks');
  const lunchDir = path.join(pubRoot, 'images', 'recipes', 'lunch');

  console.log(`Dinner dir exists: ${fs.existsSync(dinnerDir)} (files: ${fs.existsSync(dinnerDir) ? fs.readdirSync(dinnerDir).length : 0})`);
  console.log(`Snacks dir exists: ${fs.existsSync(snacksDir)} (files: ${fs.existsSync(snacksDir) ? fs.readdirSync(snacksDir).length : 0})`);
  console.log(`Lunch dir exists: ${fs.existsSync(lunchDir)} (files: ${fs.existsSync(lunchDir) ? fs.readdirSync(lunchDir).length : 0})`);

  // Query MySQL for Dinner, Snacks, Lunch, Breakfast
  const [recipes] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url, description FROM recipes ORDER BY id'
  );

  const byCat = { Breakfast: [], Lunch: [], Dinner: [], Snacks: [] };
  recipes.forEach(r => {
    if (byCat[r.category]) byCat[r.category].push(r);
  });

  console.log(`\n=== DATABASE RECIPES ===`);
  for (const [cat, list] of Object.entries(byCat)) {
    let validDisk = 0;
    let missingDisk = 0;
    const missing = [];
    list.forEach(r => {
      let ok = false;
      if (r.image_url) {
        const p = path.join(pubRoot, r.image_url.replace(/^\//, ''));
        if (fs.existsSync(p) && fs.statSync(p).size > 0) {
          ok = true;
        }
      }
      if (ok) validDisk++;
      else {
        missingDisk++;
        missing.push({ id: r.id, name: r.name, image_url: r.image_url, dietary_type: r.dietary_type });
      }
    });
    console.log(`${cat}: total ${list.length} | valid on disk: ${validDisk} | missing on disk: ${missingDisk}`);
  }

  // Save missing Dinner and Snacks recipes to file for matching
  const missingDinner = byCat.Dinner.filter(r => {
    if (!r.image_url) return true;
    const p = path.join(pubRoot, r.image_url.replace(/^\//, ''));
    return !fs.existsSync(p) || fs.statSync(p).size === 0;
  });

  const missingSnacks = byCat.Snacks.filter(r => {
    if (!r.image_url) return true;
    const p = path.join(pubRoot, r.image_url.replace(/^\//, ''));
    return !fs.existsSync(p) || fs.statSync(p).size === 0;
  });

  fs.writeFileSync('D:/MealMate/backend/scripts/missing_dinner.json', JSON.stringify(missingDinner, null, 2));
  fs.writeFileSync('D:/MealMate/backend/scripts/missing_snacks.json', JSON.stringify(missingSnacks, null, 2));
  fs.writeFileSync('D:/MealMate/backend/scripts/all_dinner.json', JSON.stringify(byCat.Dinner, null, 2));
  fs.writeFileSync('D:/MealMate/backend/scripts/all_snacks.json', JSON.stringify(byCat.Snacks, null, 2));

  console.log(`\nMissing Dinner recipes: ${missingDinner.length}`);
  console.log(`Missing Snacks recipes: ${missingSnacks.length}`);

  await pool.end();
}

inspect().catch(console.error);
