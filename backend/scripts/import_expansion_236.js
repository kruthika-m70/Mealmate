/**
 * import_expansion_236.js
 * Imports 236 unique, complete recipes into MealMate database within a safe MySQL transaction.
 * Target: Expand recipe database from 264 to exactly 500 active recipes.
 */

const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { pool } = require('../config/db');

// Load datasets
const b59 = require('./data_breakfast_59.js');
const l59 = require('./data_lunch_59.js');
const d59 = require('./data_dinner_59.js');
const s59 = require('./data_snacks_59.js');

const all236 = [...b59, ...l59, ...d59, ...s59];

async function importRecipes() {
  console.log('====================================================');
  console.log('MealMate 236 Recipes Database Expansion Import');
  console.log('====================================================\n');

  console.log(`Datasets to import:`);
  console.log(`  Breakfast: ${b59.length}`);
  console.log(`  Lunch:     ${l59.length}`);
  console.log(`  Dinner:    ${d59.length}`);
  console.log(`  Snacks:    ${s59.length}`);
  console.log(`  Total:     ${all236.length}\n`);

  if (all236.length !== 236) {
    console.error(`ERROR: Dataset does not contain exactly 236 recipes (found: ${all236.length}). Aborting.`);
    process.exit(1);
  }

  const connection = await pool.getConnection();

  try {
    // 1. Initial State Check
    const [initialRecipeRows] = await connection.query(
      'SELECT COUNT(*) as count FROM recipes WHERE is_active = 1'
    );
    const initialCount = initialRecipeRows[0].count;
    console.log(`Initial active recipe count in MySQL: ${initialCount}`);

    // Load existing ingredient cache
    const [existingIngRows] = await connection.query('SELECT id, name FROM ingredients');
    const ingredientMap = new Map();
    existingIngRows.forEach(ing => {
      ingredientMap.set(ing.name.toLowerCase().trim(), ing.id);
    });
    console.log(`Loaded ${ingredientMap.size} existing ingredients into memory cache.\n`);

    // Start Transaction
    await connection.beginTransaction();
    console.log('--- Database Transaction Started ---');

    let recipesInserted = 0;
    let recipesSkipped = 0;
    let newIngredientsCreated = 0;
    let linksCreated = 0;

    for (let i = 0; i < all236.length; i++) {
      const r = all236[i];

      // Check if recipe already exists (idempotent guard)
      const [existingRecipe] = await connection.query(
        'SELECT id FROM recipes WHERE name = ?',
        [r.name]
      );

      let recipeId;

      if (existingRecipe.length > 0) {
        recipeId = existingRecipe[0].id;
        recipesSkipped++;
        // console.log(`[SKIP] Recipe already exists (ID: ${recipeId}): "${r.name}"`);
      } else {
        const recipeValues = [
          r.name,
          r.description,
          r.category,
          r.dietary_type,
          r.image_url,
          r.preparation_time,
          r.cooking_time,
          r.servings,
          r.calories,
          r.protein,
          r.carbohydrates,
          r.fiber,
          r.fat,
          JSON.stringify(r.instructions),
          JSON.stringify(r.cooking_tips),
          r.allergen_verification_status || 'Unverified',
          JSON.stringify(r.restriction_tags || []),
          1, // is_active
          r.saturated_fat || 0,
          r.sugar || 0,
          r.sodium || 0,
          r.calcium || 0,
          r.iron || 0,
          r.potassium || 0,
          r.vitamin_a || 0,
          r.vitamin_c || 0,
        ];

        const [insertRes] = await connection.query(
          `INSERT INTO recipes (
            name, description, category, dietary_type, image_url,
            preparation_time, cooking_time, servings, calories, protein,
            carbohydrates, fiber, fat, instructions, cooking_tips,
            allergen_verification_status, restriction_tags, is_active,
            saturated_fat, sugar, sodium, calcium, iron, potassium, vitamin_a, vitamin_c
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          recipeValues
        );

        recipeId = insertRes.insertId;
        recipesInserted++;
      }

      // Link Ingredients
      for (const ing of r.ingredients) {
        const normIngName = ing.name.toLowerCase().trim();
        let ingId = ingredientMap.get(normIngName);

        if (!ingId) {
          // Insert new ingredient
          const [ingInsert] = await connection.query(
            'INSERT INTO ingredients (name, allergen_tags, restriction_tags) VALUES (?, ?, ?)',
            [ing.name.trim(), '[]', '[]']
          );
          ingId = ingInsert.insertId;
          ingredientMap.set(normIngName, ingId);
          newIngredientsCreated++;
        }

        // Link in recipe_ingredients if not already linked
        const [existingLink] = await connection.query(
          'SELECT id FROM recipe_ingredients WHERE recipe_id = ? AND ingredient_id = ?',
          [recipeId, ingId]
        );

        if (existingLink.length === 0) {
          await connection.query(
            'INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES (?, ?, ?, ?)',
            [recipeId, ingId, String(ing.quantity || '1'), String(ing.unit || 'unit')]
          );
          linksCreated++;
        }
      }

      if ((i + 1) % 50 === 0 || i + 1 === all236.length) {
        console.log(`Processed ${i + 1} / ${all236.length} recipes...`);
      }
    }

    // Commit Transaction
    await connection.commit();
    console.log('\n--- Database Transaction Committed Successfully ---');

    console.log(`\nImport Summary:`);
    console.log(`  New recipes inserted:        ${recipesInserted}`);
    console.log(`  Recipes skipped (existed):   ${recipesSkipped}`);
    console.log(`  New ingredients registered:  ${newIngredientsCreated}`);
    console.log(`  Recipe ingredients linked:   ${linksCreated}\n`);

    // 2. Post-Import Verification Queries
    console.log('====================================================');
    console.log('POST-IMPORT VERIFICATION QUERIES');
    console.log('====================================================\n');

    // Total Count
    const [finalTotalRows] = await connection.query(
      'SELECT COUNT(*) as total FROM recipes WHERE is_active = 1'
    );
    const finalTotal = finalTotalRows[0].total;
    console.log(`1. Total Active Recipes: ${finalTotal} (Target: 500)`);

    // Category Distribution
    const [catRows] = await connection.query(
      'SELECT category, COUNT(*) as count FROM recipes WHERE is_active = 1 GROUP BY category ORDER BY category'
    );
    console.log('\n2. Category Breakdown:');
    catRows.forEach(r => console.log(`   - ${r.category}: ${r.count}`));

    // Dietary Distribution
    const [dietRows] = await connection.query(
      'SELECT dietary_type, COUNT(*) as count FROM recipes WHERE is_active = 1 GROUP BY dietary_type ORDER BY count DESC'
    );
    console.log('\n3. Dietary Type Breakdown:');
    dietRows.forEach(r => console.log(`   - ${r.dietary_type}: ${r.count}`));

    // Check Duplicates
    const [dupRows] = await connection.query(
      'SELECT LOWER(TRIM(name)) as norm_name, COUNT(*) as count FROM recipes WHERE is_active = 1 GROUP BY LOWER(TRIM(name)) HAVING COUNT(*) > 1'
    );
    console.log(`\n4. Duplicate Recipe Names Check: ${dupRows.length} duplicates found.`);
    if (dupRows.length > 0) {
      console.error('ERROR: Duplicate recipes exist:', dupRows);
    }

    // Check Recipes with Zero Ingredients
    const [orphanRows] = await connection.query(
      `SELECT r.id, r.name FROM recipes r
       LEFT JOIN recipe_ingredients ri ON r.id = ri.recipe_id
       WHERE ri.id IS NULL AND r.is_active = 1`
    );
    console.log(`5. Recipes Without Ingredients Check: ${orphanRows.length} orphaned recipes found.`);
    if (orphanRows.length > 0) {
      console.error('ERROR: Found recipes without ingredients:', orphanRows);
    }

    // Total Ingredients and Links
    const [totalIngRows] = await connection.query('SELECT COUNT(*) as count FROM ingredients');
    const [totalLinkRows] = await connection.query('SELECT COUNT(*) as count FROM recipe_ingredients');
    console.log(`\n6. Total Unique Ingredients in DB: ${totalIngRows[0].count}`);
    console.log(`7. Total Recipe Ingredient Links in DB: ${totalLinkRows[0].count}`);

    console.log('\n====================================================');
    if (finalTotal === 500 && dupRows.length === 0 && orphanRows.length === 0) {
      console.log('SUCCESS: Recipe database expansion to 500 recipes complete and verified!');
    } else {
      console.log('WARNING: Review post-import statistics above.');
    }
    console.log('====================================================\n');

  } catch (err) {
    await connection.rollback();
    console.error('[Rollback] Error during recipe import. Transaction rolled back:', err);
    process.exit(1);
  } finally {
    connection.release();
    await pool.end();
  }
}

importRecipes();
