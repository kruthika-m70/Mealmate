
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pool } = require('./config/db');

const IMAGE_ROOT = 'D:\\food';

function normalize(value) {
  return value
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]/g, '');
}

function getImageFiles(folder) {
  let results = [];

  for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
    const fullPath = path.join(folder, item.name);

    if (item.isDirectory()) {
      results = results.concat(getImageFiles(fullPath));
    } else if (/\.(jpg|jpeg|png|webp)$/i.test(item.name)) {
      results.push({
        name: item.name,
        path: fullPath
      });
    }
  }

  return results;
}

function getHash(filePath) {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(filePath))
    .digest('hex');
}

async function main() {
  const imageFiles = getImageFiles(IMAGE_ROOT);

  console.log(`Total image files found: ${imageFiles.length}`);

  const recipes = await pool.query(
    `SELECT id, name, category
     FROM recipes
     WHERE is_active = 1
     AND category IN ('Breakfast', 'Lunch')
     ORDER BY category, name`
  );

  const rows = recipes[0];

  for (const category of ['Breakfast', 'Lunch']) {
    const categoryRecipes = rows.filter(
      recipe => recipe.category === category
    );

    let matched = [];
    let missing = [];
    let conflicting = [];

    for (const recipe of categoryRecipes) {
      const candidates = imageFiles.filter(
        file => normalize(file.name) === normalize(recipe.name)
      );

      if (candidates.length === 0) {
        missing.push(recipe);
        continue;
      }

      const hashes = new Set(
        candidates.map(file => getHash(file.path))
      );

      if (hashes.size === 1) {
        matched.push({
          recipe,
          image: candidates[0]
        });
      } else {
        conflicting.push({
          recipe,
          files: candidates
        });
      }
    }

    console.log(`\n========== ${category} ==========`);
    console.log(`Total recipes: ${categoryRecipes.length}`);
    console.log(`Matched: ${matched.length}`);
    console.log(`Missing: ${missing.length}`);
    console.log(`Conflicting: ${conflicting.length}`);

    console.log('\n--- MISSING IMAGES ---');
    missing.forEach(recipe =>
      console.log(`${recipe.id}. ${recipe.name}`)
    );

    console.log('\n--- CONFLICTING IMAGES ---');
    conflicting.forEach(item => {
      console.log(`${item.recipe.id}. ${item.recipe.name}`);
      item.files.forEach(file => console.log(`  ${file.path}`));
    });

    console.log('\n--- MATCHED IMAGES ---');
    matched.forEach(item =>
      console.log(`${item.recipe.name} -> ${item.image.path}`)
    );
  }

  await pool.end();
}

main().catch(async error => {
  console.error('Image matching failed:', error);
  await pool.end();
  process.exitCode = 1;
});
