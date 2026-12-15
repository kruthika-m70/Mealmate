/**
 * Script to generate backend/database/seed_day3_recipes.sql from recipesData
 */
const fs = require('fs');
const path = require('path');
const { recipesData } = require('./seed_day3_recipes');

let sql = `-- ==============================================================
-- MealMate Sample Recipe Seed Data - Day 3
-- 24 Healthy recipes across Breakfast, Lunch, Dinner, Snacks
-- ==============================================================

USE mealmate;

`;

let recipeId = 1;
let ingredientId = 1;
const ingredientMap = new Map();

for (const r of recipesData) {
  const instructionsJson = JSON.stringify(r.instructions).replace(/'/g, "''");
  const restrictionsJson = JSON.stringify(r.restriction_tags || []).replace(/'/g, "''");
  const nameSafe = r.name.replace(/'/g, "''");
  const descSafe = r.description.replace(/'/g, "''");

  sql += `INSERT INTO recipes (id, name, description, category, dietary_type, image_url, preparation_time, servings, calories, protein, carbohydrates, fiber, fat, instructions, allergen_verification_status, restriction_tags) VALUES (${recipeId}, '${nameSafe}', '${descSafe}', '${r.category}', '${r.dietary_type}', '${r.image_url}', ${r.preparation_time}, ${r.servings}, ${r.calories}, ${r.protein}, ${r.carbohydrates}, ${r.fiber}, ${r.fat}, '${instructionsJson}', '${r.allergen_verification_status}', '${restrictionsJson}') ON DUPLICATE KEY UPDATE name=VALUES(name);\n`;

  for (const ing of r.ingredients) {
    if (!ingredientMap.has(ing.name)) {
      ingredientMap.set(ing.name, ingredientId);
      const ingNameSafe = ing.name.replace(/'/g, "''");
      const allergensJson = JSON.stringify(ing.allergens || []).replace(/'/g, "''");
      const restrictionsJson = JSON.stringify(ing.restrictions || []).replace(/'/g, "''");
      sql += `INSERT INTO ingredients (id, name, allergen_tags, restriction_tags) VALUES (${ingredientId}, '${ingNameSafe}', '${allergensJson}', '${restrictionsJson}') ON DUPLICATE KEY UPDATE name=VALUES(name);\n`;
      ingredientId++;
    }

    const currentIngId = ingredientMap.get(ing.name);
    sql += `INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES (${recipeId}, ${currentIngId}, '${ing.quantity}', '${ing.unit}') ON DUPLICATE KEY UPDATE quantity=VALUES(quantity);\n`;
  }
  sql += `\n`;
  recipeId++;
}

fs.writeFileSync(path.join(__dirname, 'seed_day3_recipes.sql'), sql, 'utf8');
console.log('Generated backend/database/seed_day3_recipes.sql successfully!');

