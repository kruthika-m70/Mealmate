const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

function norm(s) {
  return s.toLowerCase()
    .replace(/^\.\s*/, '')
    .replace(/\.(jpe?g|png|webp)(\.png)?$/i, '')
    .replace(/[-_&]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function match57() {
  const [recipes] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url, description FROM recipes WHERE category = "Breakfast" AND id >= 265 AND id NOT IN (285, 316) ORDER BY id'
  );

  const allFiles = fs.readdirSync('D:/breakfast');
  const usedFiles = new Set(['Coconut Mango Millet Pudding.jpeg', 'Egg and Chicken Sausage Breakfast Bowl.jpeg']);
  const files = allFiles.filter(f => !usedFiles.has(f));

  console.log(`Missing recipes: ${recipes.length}`);
  console.log(`Available files in D:/breakfast: ${files.length}`);

  // Fetch recipe ingredients
  for (const r of recipes) {
    const [ings] = await pool.query(
      'SELECT i.name FROM recipe_ingredients ri JOIN ingredients i ON ri.ingredient_id = i.id WHERE ri.recipe_id = ?',
      [r.id]
    );
    r.ingredients = ings.map(x => x.name);
  }

  // Pre-classify files
  const classifiedFiles = files.map(f => {
    let dietary = 'Vegan';
    if (/chicken|turkey|salmon|fish|prawn|tuna|ham|sausage/i.test(f)) {
      dietary = 'Non-Vegetarian';
    } else if (/egg|frittata|omelette|shakshuka/i.test(f)) {
      dietary = 'Eggetarian';
    } else if (/cheese|paneer|curd|yogurt|milk|ricotta/i.test(f)) {
      dietary = 'Vegetarian';
    }
    return { file: f, dietary, norm: norm(f), ext: path.extname(f).toLowerCase() };
  });

  // Print classified files
  console.log('\n--- Classified Available Files (57) ---');
  ['Non-Vegetarian', 'Eggetarian', 'Vegetarian', 'Vegan'].forEach(d => {
    const list = classifiedFiles.filter(f => f.dietary === d);
    console.log(`\n[${d}] (${list.length} files):`);
    list.forEach(f => console.log(`  - ${f.file}`));
  });

  console.log('\n--- Missing Recipes (57) ---');
  ['Non-Vegetarian', 'Eggetarian', 'Vegetarian', 'Vegan'].forEach(d => {
    const list = recipes.filter(r => r.dietary_type === d);
    console.log(`\n[${d}] (${list.length} recipes):`);
    list.forEach(r => console.log(`  [${r.id}] ${r.name} (${r.ingredients.slice(0, 3).join(', ')})`));
  });

  await pool.end();
}

match57().catch(console.error);
