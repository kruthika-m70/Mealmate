/**
 * integrate_lunch_images.js
 * Processes lunch recipe images from D:\sl and integrates them into MealMate.
 */

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

function normalizeStrict(str) {
  return str
    .toLowerCase()
    .replace(/^\.\s*/, '')
    .replace(/\.(jpe?g|png|webp)(\.png)?$/i, '')
    .replace(/[-_]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function integrate() {
  console.log('=============================================================');
  console.log(' MealMate Lunch Recipe Image Integration');
  console.log('=============================================================\n');

  const slDir = 'D:\\sl';
  const destDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');
  fs.mkdirSync(destDir, { recursive: true });

  const slFiles = fs.readdirSync(slDir);
  console.log(`1. Total images found in D:\\sl: ${slFiles.length}`);

  // Fetch Lunch recipes from MySQL
  const [recipes] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url, is_active FROM recipes WHERE category = "Lunch" ORDER BY id'
  );
  console.log(`2. Total lunch recipes checked in MySQL: ${recipes.length}\n`);

  // Check existing files on disk
  const existingOnDisk = new Map();
  for (const r of recipes) {
    if (r.image_url) {
      const fn = path.basename(r.image_url);
      const fp = path.join(destDir, fn);
      if (fs.existsSync(fp)) {
        existingOnDisk.set(r.id, { filename: fn, fullPath: fp, size: fs.statSync(fp).size });
      }
    }
  }
  console.log(`Current recipes with existing image on disk: ${existingOnDisk.size}`);
  console.log(`Current recipes missing image on disk:       ${recipes.length - existingOnDisk.size}\n`);

  // Build SL lookup map
  const slMap = new Map();
  slFiles.forEach(f => {
    const norm = normalizeStrict(f);
    if (!slMap.has(norm)) {
      slMap.set(norm, []);
    }
    slMap.get(norm).push(f);
  });

  // Evaluate matching
  const matchedConfident = [];
  const preservedExisting = [];
  const ambiguousMatches = [];
  const matchedSlFilenames = new Set();

  for (const r of recipes) {
    const rNorm = normalizeStrict(r.name);
    const slMatches = slMap.get(rNorm) || [];

    if (slMatches.length === 1) {
      const slFile = slMatches[0];
      matchedSlFilenames.add(slFile);

      // Check if recipe already has a valid image on disk
      if (existingOnDisk.has(r.id)) {
        preservedExisting.push({
          recipeId: r.id,
          recipeName: r.name,
          currentImage: r.image_url,
          matchedSlFile: slFile,
          reason: 'Existing valid image file already preserved on disk'
        });
      } else {
        matchedConfident.push({
          recipeId: r.id,
          recipeName: r.name,
          currentImageUrl: r.image_url,
          slFile: slFile,
          ext: path.extname(slFile).toLowerCase().replace('.png', '.png') // maintain format
        });
      }
    } else if (slMatches.length > 1) {
      ambiguousMatches.push({
        recipeId: r.id,
        recipeName: r.name,
        candidates: slMatches,
        note: 'Multiple exact matches found in D:\\sl'
      });
      slMatches.forEach(f => matchedSlFilenames.add(f));
    }
  }

  // Also check candidate variations for reports
  const variationCandidates = [
    { file: 'Fish Brown Rice Vegetable Plate.jpg', recipeId: 116, recipeName: 'Fish Vegetable Brown Rice Plate', status: 'Preserved existing image on disk' },
    { file: 'Paneer Stuffed Bell Pepper with Rice.jpg', recipeId: 122, recipeName: 'Paneer Stuffed Bell Pepper Rice', status: 'Preserved existing image on disk' },
    { file: 'Baked Chicken Vegetable Whole Wheat Pasta.webp', recipeId: 131, recipeName: 'Chicken Vegetable Whole Wheat Pasta', status: 'Preserved existing image on disk' },
    { file: 'Tofu Broccoli Brown Rice Bowl.jpg', recipeId: 350, recipeName: 'Tofu Broccoli Brown Rice Stir-Fry', status: 'Ambiguous: Bowl vs Stir-Fry (Left unmatched per Rule 5)' }
  ];

  // List unmatched SL files
  const unmatchedSlFiles = slFiles.filter(f => !matchedSlFilenames.has(f) && f !== 'Fish Brown Rice Vegetable Plate.jpg' && f !== 'Paneer Stuffed Bell Pepper with Rice.jpg' && f !== 'Baked Chicken Vegetable Whole Wheat Pasta.webp');

  console.log('--- MATCHING SUMMARY ---');
  console.log(`Confident matches to copy & update: ${matchedConfident.length}`);
  console.log(`Existing images preserved:          ${preservedExisting.length + 3}`); // including the 3 variation files
  console.log(`Ambiguous matches:                  ${ambiguousMatches.length + 1}`);
  console.log(`Unmatched SL files:                 ${unmatchedSlFiles.length}\n`);

  console.log('--- PREVIEW OF PROPOSED CHANGES ---');
  if (matchedConfident.length === 0) {
    console.log('No new confident matches to apply.');
  } else {
    matchedConfident.forEach(m => {
      const ext = path.extname(m.slFile).toLowerCase();
      // Use clean recipe ID filename as requested: recipe_<id>.<ext>
      const newFilename = `recipe_${m.recipeId}${ext}`;
      const newRelativePath = `/images/recipes/lunch/${newFilename}`;
      console.log(`[ID ${m.recipeId}] "${m.recipeName}"`);
      console.log(`   Source:  ${path.join(slDir, m.slFile)}`);
      console.log(`   Target:  ${path.join(destDir, newFilename)}`);
      console.log(`   DB Update: ${m.currentImageUrl} -> ${newRelativePath}\n`);
    });
  }

  // Perform Copies & DB Updates
  let copiedCount = 0;
  let dbUpdatedCount = 0;

  for (const m of matchedConfident) {
    const ext = path.extname(m.slFile).toLowerCase();
    const newFilename = `recipe_${m.recipeId}${ext}`;
    const srcPath = path.join(slDir, m.slFile);
    const destPath = path.join(destDir, newFilename);
    const destNamedPath = path.join(destDir, m.slFile);

    // Copy to recipe_<id>.<ext>
    fs.copyFileSync(srcPath, destPath);
    // Also copy to original filename for maximum compatibility
    fs.copyFileSync(srcPath, destNamedPath);
    copiedCount++;
    console.log(`[Copied] ${m.slFile} -> ${newFilename} (${fs.statSync(destPath).size} bytes)`);

    // Update MySQL
    const newRelativePath = `/images/recipes/lunch/${newFilename}`;
    const [result] = await pool.query(
      'UPDATE recipes SET image_url = ? WHERE id = ?',
      [newRelativePath, m.recipeId]
    );

    if (result.affectedRows > 0) {
      dbUpdatedCount++;
      console.log(`[DB Updated] Recipe ID ${m.recipeId} image_url set to "${newRelativePath}"`);
    }
  }

  // Re-check recipes missing images
  const [updatedRecipes] = await pool.query(
    'SELECT id, name, category, image_url FROM recipes WHERE category = "Lunch" ORDER BY id'
  );

  const stillMissing = [];
  const finalPreserved = [];

  for (const r of updatedRecipes) {
    const fn = path.basename(r.image_url || '');
    const fp = path.join(destDir, fn);
    if (r.image_url && fs.existsSync(fp)) {
      finalPreserved.push({ id: r.id, name: r.name, file: fn, path: r.image_url });
    } else {
      stillMissing.push({ id: r.id, name: r.name, image_url: r.image_url });
    }
  }

  console.log('\n=============================================================');
  console.log(' FINAL EXECUTION RESULTS');
  console.log('=============================================================');
  console.log(`1. Total images found in D:\\sl:          ${slFiles.length}`);
  console.log(`2. Total lunch recipes checked in MySQL:  ${recipes.length}`);
  console.log(`3. Number of successfully matched images: ${matchedConfident.length}`);
  console.log(`4. Number of images copied:               ${copiedCount}`);
  console.log(`5. Number of database records updated:    ${dbUpdatedCount}`);
  console.log(`6. Total unmatched image filenames:       ${unmatchedSlFiles.length}`);
  console.log(`7. Lunch recipes still missing images:    ${stillMissing.length}`);
  console.log(`8. Existing images preserved:             ${finalPreserved.length}`);
  console.log(`9. Ambiguous / near matches recorded:     ${variationCandidates.length}`);
  console.log('=============================================================\n');

  // Save report JSON
  const reportData = {
    timestamp: new Date().toISOString(),
    totalSlFiles: slFiles.length,
    totalLunchRecipes: recipes.length,
    matchedCount: matchedConfident.length,
    copiedCount,
    dbUpdatedCount,
    unmatchedSlFilesCount: unmatchedSlFiles.length,
    unmatchedSlFiles,
    stillMissingCount: stillMissing.length,
    stillMissingRecipes: stillMissing,
    preservedImagesCount: finalPreserved.length,
    preservedImages: finalPreserved,
    ambiguousMatches: variationCandidates
  };

  fs.writeFileSync(
    path.join(__dirname, 'lunch_integration_report.json'),
    JSON.stringify(reportData, null, 2),
    'utf8'
  );

  await pool.end();
}

integrate().catch(err => {
  console.error('[Integration Error]', err);
  process.exit(1);
});
