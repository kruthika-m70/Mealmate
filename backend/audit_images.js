const fs = require('fs');
const path = require('path');
const { pool } = require('./config/db');

const PUBLIC_ROOT = path.join(__dirname, '..', 'frontend', 'public');

async function audit() {
  try {
    const [recipes] = await pool.query(
      `SELECT id, name, category, image_url, is_active
       FROM recipes
       ORDER BY category, id`
    );

    console.log(`Total recipes in DB: ${recipes.length}`);

    const byCat = {};
    for (const r of recipes) {
      if (!byCat[r.category]) byCat[r.category] = [];
      byCat[r.category].push(r);
    }

    for (const cat of Object.keys(byCat)) {
      console.log(`\n=================== CATEGORY: ${cat} (Total: ${byCat[cat].length}) ===================`);
      let validCount = 0;
      let missingDbPath = 0;
      let missingFile = 0;

      for (const r of byCat[cat]) {
        if (!r.image_url) {
          missingDbPath++;
          console.log(`[NO DB PATH] ID ${r.id}: ${r.name}`);
          continue;
        }

        // image_url is usually /images/recipes/...
        const relPath = r.image_url.startsWith('/') ? r.image_url.slice(1) : r.image_url;
        const fullPath = path.join(PUBLIC_ROOT, relPath.replace(/\//g, path.sep));

        if (fs.existsSync(fullPath)) {
          validCount++;
        } else {
          missingFile++;
          console.log(`[FILE MISSING] ID ${r.id}: "${r.name}" -> DB: "${r.image_url}" (Expected file: "${fullPath}")`);
        }
      }

      console.log(`Summary for ${cat}: Valid Files = ${validCount}, Missing DB Path = ${missingDbPath}, Missing Files = ${missingFile}`);
    }

    // Check Snacks folder in public/images/recipes/snacks
    const folders = ['breakfast', 'lunch', 'dinner', 'snacks'];
    console.log('\n=================== FILES IN PUBLIC FOLDERS ===================');
    for (const f of folders) {
      const folderPath = path.join(PUBLIC_ROOT, 'images', 'recipes', f);
      if (fs.existsSync(folderPath)) {
        const files = fs.readdirSync(folderPath);
        console.log(`Folder "${f}": ${files.length} files found.`);
      } else {
        console.log(`Folder "${f}": DOES NOT EXIST at ${folderPath}`);
      }
    }

  } catch (err) {
    console.error('Audit error:', err);
  } finally {
    await pool.end();
  }
}

audit();
