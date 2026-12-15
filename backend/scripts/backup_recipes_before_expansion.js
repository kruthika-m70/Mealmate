/**
 * backup_recipes_before_expansion.js
 * Creates a complete JSON snapshot backup of recipes, ingredients, and recipe_ingredients
 * prior to running the 236-recipe expansion import.
 */

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { pool } = require('../config/db');

async function createBackup() {
  const backupDir = path.join(__dirname, '..', 'database', 'backups');
  fs.mkdirSync(backupDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = path.join(backupDir, `recipes_backup_${timestamp}.json`);

  console.log(`[Backup] Starting pre-expansion database backup...`);

  try {
    const [recipes] = await pool.query('SELECT * FROM recipes');
    const [ingredients] = await pool.query('SELECT * FROM ingredients');
    const [recipeIngredients] = await pool.query('SELECT * FROM recipe_ingredients');

    const backupData = {
      timestamp: new Date().toISOString(),
      counts: {
        recipes: recipes.length,
        ingredients: ingredients.length,
        recipe_ingredients: recipeIngredients.length
      },
      recipes,
      ingredients,
      recipe_ingredients: recipeIngredients
    };

    fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2), 'utf8');

    console.log(`[Backup] Successfully created database backup!`);
    console.log(`  File: ${backupFile}`);
    console.log(`  Recipes backed up:            ${recipes.length}`);
    console.log(`  Ingredients backed up:        ${ingredients.length}`);
    console.log(`  Recipe ingredients backed up: ${recipeIngredients.length}`);

    await pool.end();
  } catch (err) {
    console.error(`[Backup Error] Failed to create backup:`, err);
    process.exit(1);
  }
}

createBackup();
