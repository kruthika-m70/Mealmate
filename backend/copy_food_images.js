
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pool } = require('./config/db');

const SOURCE_ROOT = 'D:\\food';
const DEST_ROOT = path.join(
  __dirname,
  '..',
  'frontend',
  'public',
  'images',
  'recipes'
);

function normalize(value) {
  return value
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]/g, '');
}

function getHash(filePath) {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(filePath))
    .digest('hex');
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

async function main() {
  const imageFiles = getImageFiles(SOURCE_ROOT);

  const [recipes] = await pool.query(
    `SELECT id, name, category
     FROM recipes
     WHERE is_active = 1
     AND category IN ('Breakfast', 'Lunch')
     ORDER BY category, name`
  );

  const updates = [];
  const missing = [];
  const conflicts = [];

  for (const recipe of recipes) {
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

    if (hashes.size !== 1) {
      conflicts.push(recipe);
      continue;
    }

    const source = candidates[0];
    const categoryFolder = recipe.category.toLowerCase();
    const destinationFolder = path.join(DEST_ROOT, categoryFolder);
    const destination = path.join(destinationFolder, source.name);

    updates.push({
      recipe,
      source,
      destination,
      imageUrl: `/images/recipes/${categoryFolder}/${source.name}`
    });
  }

  console.log('Recipes ready:', updates.length);
  console.log('Missing images:', missing.length);
  console.log('Conflicting images:', conflicts.length);

  if (updates.length !== 132 || missing.length !== 3 || conflicts.length !== 0) {
    throw new Error(
      'Expected 132 matched images, 3 missing images and 0 conflicts. No database updates performed.'
    );
  }

  // Validate destination files before copying anything.
  for (const item of updates) {
    if (fs.existsSync(item.destination)) {
      if (getHash(item.destination) !== getHash(item.source.path)) {
        throw new Error(
          `Destination already contains a different image: ${item.destination}`
        );
      }
    }
  }

  // Copy verified images into the frontend public folders.
  for (const item of updates) {
    fs.mkdirSync(path.dirname(item.destination), { recursive: true });

    if (!fs.existsSync(item.destination)) {
      fs.copyFileSync(item.source.path, item.destination);
    }
  }

  console.log('\nAll 132 images copied or already present.');

  // Update only the 132 matched recipes.
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    for (const item of updates) {
      await connection.query(
        'UPDATE recipes SET image_url = ? WHERE id = ?',
        [item.imageUrl, item.recipe.id]
      );
    }

    await connection.commit();
    console.log('Successfully updated 132 recipe image paths.');
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  console.log('\nMissing recipes left unchanged:');
  missing.forEach(recipe => {
    console.log(`${recipe.id}. ${recipe.name}`);
  });
}

main()
  .catch(error => {
    console.error('\nImage processing failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
