const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function analyze() {
  const [recipes] = await pool.query(
    'SELECT r.id, r.name, r.dietary_type, r.description FROM recipes r WHERE r.category = "Breakfast" AND r.id >= 265 ORDER BY r.id'
  );
  const files = fs.readdirSync('D:/breakfast');

  const recipeDetails = [];
  for (const r of recipes) {
    const [ings] = await pool.query(
      'SELECT i.name FROM recipe_ingredients ri JOIN ingredients i ON ri.ingredient_id = i.id WHERE ri.recipe_id = ?',
      [r.id]
    );
    recipeDetails.push({
      id: r.id,
      name: r.name,
      dietary_type: r.dietary_type,
      description: r.description,
      ingredients: ings.map(x => x.name)
    });
  }

  fs.writeFileSync('D:/MealMate/backend/scripts/breakfast_recipes_with_ings.json', JSON.stringify(recipeDetails, null, 2));
  console.log(`Fetched details for ${recipes.length} expansion breakfast recipes.`);
  console.log(`Found ${files.length} files in D:/breakfast.`);

  // Let's print out the dietary distribution of both
  const recipeDiet = {};
  recipeDetails.forEach(r => {
    recipeDiet[r.dietary_type] = (recipeDiet[r.dietary_type] || 0) + 1;
  });
  console.log('Recipe dietary distribution:', recipeDiet);

  // Classify source files by dietary keywords
  const fileDiet = { 'Non-Vegetarian': 0, 'Eggetarian': 0, 'Vegetarian': 0, 'Vegan': 0 };
  const classifiedFiles = files.map(f => {
    let d = 'Vegan';
    if (/chicken|turkey|salmon|fish|prawn|tuna|ham|sausage/i.test(f)) {
      d = 'Non-Vegetarian';
    } else if (/egg|frittata|omelette|shakshuka/i.test(f)) {
      d = 'Eggetarian';
    } else if (/cheese|paneer|curd|yogurt|milk|ricotta/i.test(f)) {
      d = 'Vegetarian';
    }
    fileDiet[d]++;
    return { file: f, dietary: d };
  });

  console.log('File dietary distribution:', fileDiet);
  fs.writeFileSync('D:/MealMate/backend/scripts/breakfast_files_classified.json', JSON.stringify(classifiedFiles, null, 2));

  await pool.end();
}

analyze().catch(console.error);
