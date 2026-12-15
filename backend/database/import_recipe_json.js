
/**
 * MealMate - Safe JSON Recipe Importer
 *
 * Imports breakfast, lunch, dinner and snacks JSON files.
 * Preserves existing recipes, favorites and ingredients.
 * Safe to run again: existing recipe names are skipped.
 */

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

dotenv.config({ path: path.join(__dirname, '../.env') });

const DATA_DIR = path.join(__dirname, '../data/recipes');

const DATASETS = [
  { category: 'Breakfast', file: 'breakfast_recipes.json' },
  { category: 'Lunch', file: 'lunch_recipes.json' },
  { category: 'Dinner', file: 'dinner_recipes.json' },
  { category: 'Snacks', file: 'snacks_recipes.json' }
];

const VALID_DIET_TYPES = [
  'Vegetarian',
  'Non-Vegetarian',
  'Vegan',
  'Eggetarian'
];

const OPTIONAL_COLUMNS = [
  'cooking_time',
  'cooking_tips',
  'saturated_fat',
  'sugar',
  'sodium',
  'calcium',
  'iron',
  'potassium',
  'vitamin_a',
  'vitamin_c'
];

function readJsonFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const data = JSON.parse(content);

  if (!Array.isArray(data)) {
    throw new Error(`${path.basename(filePath)} must contain an array`);
  }

  return data.flat(Infinity);
}

function normalizeTags(value) {
  if (!Array.isArray(value)) return [];

  return [...new Set(
    value
      .filter(tag => typeof tag === 'string' && tag.trim())
      .map(tag => tag.trim())
  )];
}

function parseDatabaseJson(value) {
  if (Array.isArray(value)) return value;
  if (!value) return [];

  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

function validateRecipe(recipe, category) {
  if (!recipe || typeof recipe !== 'object') {
    throw new Error('Invalid recipe object');
  }

  if (!recipe.name || typeof recipe.name !== 'string') {
    throw new Error('Missing recipe name');
  }

  if (recipe.category !== category) {
    throw new Error(`Incorrect category for ${recipe.name}`);
  }

  if (!VALID_DIET_TYPES.includes(recipe.dietary_type)) {
    throw new Error(`Invalid dietary type: ${recipe.name}`);
  }

  const requiredStrings = [
    'description',
    'image_url'
  ];

  for (const field of requiredStrings) {
    if (typeof recipe[field] !== 'string' || !recipe[field].trim()) {
      throw new Error(`${recipe.name}: missing ${field}`);
    }
  }

  const requiredNumbers = [
    'preparation_time',
    'servings',
    'calories',
    'protein',
    'carbohydrates',
    'fiber',
    'fat'
  ];

  for (const field of requiredNumbers) {
    if (
      recipe[field] === null ||
      recipe[field] === undefined ||
      !Number.isFinite(Number(recipe[field]))
    ) {
      throw new Error(`${recipe.name}: invalid ${field}`);
    }
  }

  if (!Array.isArray(recipe.instructions) || !recipe.instructions.length) {
    throw new Error(`${recipe.name}: instructions must be a non-empty array`);
  }

  if (!Array.isArray(recipe.ingredients) || !recipe.ingredients.length) {
    throw new Error(`${recipe.name}: ingredients must be a non-empty array`);
  }

  for (const ingredient of recipe.ingredients) {
    if (
      !ingredient ||
      typeof ingredient.name !== 'string' ||
      !ingredient.name.trim() ||
      ingredient.quantity === undefined ||
      ingredient.unit === undefined
    ) {
      throw new Error(`${recipe.name}: invalid ingredient entry`);
    }
  }
}

function uniqueTags(existing, incoming) {
  return [...new Set([
    ...normalizeTags(parseDatabaseJson(existing)),
    ...normalizeTags(incoming)
  ])];
}

async function getIngredientId(connection, ingredient) {
  const name = ingredient.name.trim();

  const incomingAllergens = normalizeTags(
    ingredient.allergen_tags || ingredient.allergens
  );

  const incomingRestrictions = normalizeTags(
    ingredient.restriction_tags || ingredient.restrictions
  );

  const [rows] = await connection.execute(
    `SELECT id, allergen_tags, restriction_tags
     FROM ingredients
     WHERE name = ?
     LIMIT 1`,
    [name]
  );

  if (rows.length > 0) {
    const existing = rows[0];

    const allergens = uniqueTags(
      existing.allergen_tags,
      incomingAllergens
    );

    const restrictions = uniqueTags(
      existing.restriction_tags,
      incomingRestrictions
    );

    await connection.execute(
      `UPDATE ingredients
       SET allergen_tags = ?, restriction_tags = ?
       WHERE id = ?`,
      [
        JSON.stringify(allergens),
        JSON.stringify(restrictions),
        existing.id
      ]
    );

    return existing.id;
  }

  const [result] = await connection.execute(
    `INSERT INTO ingredients
      (name, allergen_tags, restriction_tags)
     VALUES (?, ?, ?)`,
    [
      name,
      JSON.stringify(incomingAllergens),
      JSON.stringify(incomingRestrictions)
    ]
  );

  return result.insertId;
}

async function importRecipe(
  connection,
  recipe,
  availableColumns
) {
  const [existing] = await connection.execute(
    `SELECT id
     FROM recipes
     WHERE name = ? AND category = ?
     LIMIT 1`,
    [recipe.name.trim(), recipe.category]
  );

  if (existing.length > 0) {
    return 'skipped';
  }

  const recipeData = {
    name: recipe.name.trim(),
    description: recipe.description,
    category: recipe.category,
    dietary_type: recipe.dietary_type,
    image_url: recipe.image_url,
    preparation_time: Number(recipe.preparation_time),
    servings: Number(recipe.servings),
    calories: Number(recipe.calories),
    protein: Number(recipe.protein),
    carbohydrates: Number(recipe.carbohydrates),
    fiber: Number(recipe.fiber),
    fat: Number(recipe.fat),
    instructions: JSON.stringify(recipe.instructions),

    // Generated recipes are not independently allergen-verified.
    allergen_verification_status: 'Unverified',

    restriction_tags: JSON.stringify(
      normalizeTags(recipe.restriction_tags)
    )
  };

  for (const field of OPTIONAL_COLUMNS) {
    if (
      availableColumns.has(field) &&
      recipe[field] !== undefined &&
      recipe[field] !== null
    ) {
      recipeData[field] =
        field === 'cooking_tips'
          ? JSON.stringify(recipe[field])
          : Number(recipe[field]);
    }
  }

  const columns = Object.keys(recipeData).filter(
    field => availableColumns.has(field)
  );

  const values = columns.map(field => recipeData[field]);

  const placeholders = columns.map(() => '?').join(', ');

  const [result] = await connection.execute(
    `INSERT INTO recipes (${columns.join(', ')})
     VALUES (${placeholders})`,
    values
  );

  const recipeId = result.insertId;
  const linkedIngredients = new Set();

  for (const ingredient of recipe.ingredients) {
    const ingredientId = await getIngredientId(
      connection,
      ingredient
    );

    // Prevent duplicate links within the same recipe.
    if (linkedIngredients.has(ingredientId)) {
      continue;
    }

    linkedIngredients.add(ingredientId);

    await connection.execute(
      `INSERT INTO recipe_ingredients
        (recipe_id, ingredient_id, quantity, unit)
       VALUES (?, ?, ?, ?)`,
      [
        recipeId,
        ingredientId,
        String(ingredient.quantity),
        String(ingredient.unit)
      ]
    );
  }

  return 'imported';
}

async function main() {
  let connection;

  try {
    console.log('\n======================================');
    console.log(' MealMate - JSON Recipe Importer');
    console.log('======================================\n');

    // Read and validate every dataset before database changes.
    const datasets = [];

    for (const dataset of DATASETS) {
      const filePath = path.join(DATA_DIR, dataset.file);
      const recipes = readJsonFile(filePath);

      for (const recipe of recipes) {
        validateRecipe(recipe, dataset.category);
      }

      datasets.push({
        category: dataset.category,
        recipes
      });

      console.log(
        `${dataset.category}: ${recipes.length} recipes validated`
      );
    }

    // Prevent duplicate names across all JSON datasets.
    const seenNames = new Set();

    for (const dataset of datasets) {
      for (const recipe of dataset.recipes) {
        const key = recipe.name.trim().toLowerCase();

        if (seenNames.has(key)) {
          throw new Error(
            `Duplicate recipe name across datasets: ${recipe.name}`
          );
        }

        seenNames.add(key);
      }
    }

    const totalRecipes = datasets.reduce(
      (sum, dataset) => sum + dataset.recipes.length,
      0
    );

    console.log(`\nTotal JSON recipes: ${totalRecipes}`);
    console.log('All datasets passed validation.');

    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'mealmate',
      port: Number(process.env.DB_PORT || 3306)
    });

    // Discover actual database columns.
    const [columns] = await connection.query(
      'SHOW COLUMNS FROM recipes'
    );

    const availableColumns = new Set(
      columns.map(column => column.Field)
    );

    const requiredColumns = [
      'name',
      'description',
      'category',
      'dietary_type',
      'image_url',
      'preparation_time',
      'servings',
      'calories',
      'protein',
      'carbohydrates',
      'fiber',
      'fat',
      'instructions',
      'allergen_verification_status',
      'restriction_tags'
    ];

    const missingColumns = requiredColumns.filter(
      field => !availableColumns.has(field)
    );

    if (missingColumns.length) {
      throw new Error(
        `Missing required recipes columns: ${missingColumns.join(', ')}`
      );
    }

    const results = {};

    for (const dataset of datasets) {
      results[dataset.category] = {
        imported: 0,
        skipped: 0
      };
    }

    await connection.beginTransaction();

    try {
      for (const dataset of datasets) {
        console.log(`\nImporting ${dataset.category}...`);

        for (const recipe of dataset.recipes) {
          const status = await importRecipe(
            connection,
            recipe,
            availableColumns
          );

          results[dataset.category][status]++;

          console.log(
            `${status === 'imported' ? 'Imported' : 'Skipped'}: ${recipe.name}`
          );
        }
      }

      await connection.commit();

    } catch (error) {
      await connection.rollback();
      throw error;
    }

    console.log('\n======================================');
    console.log(' IMPORT SUMMARY');
    console.log('======================================');

    for (const [category, result] of Object.entries(results)) {
      console.log(
        `${category}: Imported ${result.imported}, Skipped ${result.skipped}`
      );
    }

    const totalImported = Object.values(results).reduce(
      (sum, result) => sum + result.imported,
      0
    );

    const totalSkipped = Object.values(results).reduce(
      (sum, result) => sum + result.skipped,
      0
    );

    console.log('--------------------------------------');
    console.log('Total imported:', totalImported);
    console.log('Total skipped:', totalSkipped);
    console.log('Total processed:', totalImported + totalSkipped);
    console.log('\nRecipe import completed successfully.');

  } catch (error) {
    console.error('\nRECIPE IMPORT FAILED');
    console.error(error.message);
    process.exitCode = 1;

  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

main();
