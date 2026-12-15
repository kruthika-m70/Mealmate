const fs = require('fs');
const path = require('path');
const { pool } = require('./config/db');

function normalize(value) {
  return value
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]/g, '');
}

function getImageFiles(folder) {
  let results = [];
  if (!fs.existsSync(folder)) return results;
  for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
    const fullPath = path.join(folder, item.name);
    if (item.isDirectory()) {
      results = results.concat(getImageFiles(fullPath));
    } else if (/\.(jpg|jpeg|png|webp)$/i.test(item.name)) {
      results.push({ name: item.name, path: fullPath });
    }
  }
  return results;
}

async function checkSnacks() {
  try {
    const [snacks] = await pool.query(
      `SELECT id, name, category, image_url
       FROM recipes
       WHERE category = 'Snacks' AND is_active = 1`
    );

    console.log(`Total active snack recipes: ${snacks.length}`);

    const foodImages = getImageFiles('D:\\food');
    const dinnerImages = getImageFiles('D:\\dinner\\dinner');
    const allSources = [...foodImages, ...dinnerImages];
    console.log(`Total source images in D:\\food and D:\\dinner\\dinner: ${allSources.length}`);

    let matched = 0;
    for (const recipe of snacks) {
      const candidates = allSources.filter(f => normalize(f.name) === normalize(recipe.name));
      if (candidates.length > 0) {
        matched++;
        console.log(`[MATCH FOUND] ID ${recipe.id}: ${recipe.name} -> ${candidates[0].path}`);
      }
    }
    console.log(`Total Snacks matched in source folders: ${matched} / ${snacks.length}`);

    // Also check what's currently in frontend/public/images/recipes/snacks
    const snackFolder = path.join(__dirname, '..', 'frontend', 'public', 'images', 'recipes', 'snacks');
    if (fs.existsSync(snackFolder)) {
      console.log('Files in frontend/public/images/recipes/snacks:', fs.readdirSync(snackFolder));
    }

    // Check existing image_urls in Snacks
    console.log('\nCurrent Snack image_urls in DB sample:');
    snacks.slice(0, 10).forEach(s => console.log(`${s.id}: ${s.name} => ${s.image_url}`));

  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

checkSnacks();
