
const fs = require('fs');
const path = require('path');
const { pool } = require('./config/db');

const imageFolder = path.join(
  __dirname,
  '../frontend/public/images/recipes/dinner'
);

function normalize(value) {
  return value
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]/g, '');
}

async function checkImages() {
  try {
    const [recipes] = await pool.query(
      `SELECT id, name, category
       FROM recipes
       WHERE category = 'Dinner' AND is_active = 1
       ORDER BY id`
    );

    const files = fs.readdirSync(imageFolder)
      .filter(file => /\.(jpg|jpeg|png|webp)$/i.test(file));

    const imageMap = new Map(
      files.map(file => [normalize(file), file])
    );

    const matched = [];
    const missing = [];

    for (const recipe of recipes) {
      const image = imageMap.get(normalize(recipe.name));

      if (image) {
        matched.push({ ...recipe, image });
      } else {
        missing.push(recipe);
      }
    }

    console.log('\n========== DINNER IMAGE REPORT ==========');
    console.log('Active dinner recipes:', recipes.length);
    console.log('Images in folder:', files.length);
    console.log('Matched recipes:', matched.length);
    console.log('Recipes without matching images:', missing.length);

    console.log('\n========== MATCHED IMAGES ==========');
    matched.forEach(item => {
      console.log(`${item.id}. ${item.name} -> ${item.image}`);
    });

    console.log('\n========== MISSING IMAGES ==========');
    missing.forEach(item => {
      console.log(`${item.id}. ${item.name}`);
    });

    const matchedFiles = new Set(matched.map(item => item.image));

    console.log('\n========== UNUSED IMAGE FILES ==========');
    files.filter(file => !matchedFiles.has(file))
      .forEach(file => console.log(file));

    console.log('\nVerification only. Database was NOT modified.');
  } catch (error) {
    console.error('ERROR:', error.message);
  } finally {
    await pool.end();
  }
}

checkImages();
