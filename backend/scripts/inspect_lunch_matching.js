const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

function normalizeName(str) {
  return str
    .toLowerCase()
    .replace(/^\.\s*/, '') // remove leading dot/space
    .replace(/\.(jpe?g|png|webp)(\.png)?$/i, '') // remove extensions (including double .jpg.png)
    .replace(/[_-]/g, ' ') // replace underscores and hyphens with space
    .replace(/[^a-z0-9 ]/g, '') // remove punctuation
    .replace(/\s+/g, ' ') // collapse multiple spaces
    .trim();
}

async function run() {
  const [recipes] = await pool.query(
    'SELECT id, name, category, image_url, is_active FROM recipes WHERE category = "Lunch" ORDER BY id'
  );

  const slDir = 'D:\\sl';
  const slFiles = fs.readdirSync(slDir);

  const lunchDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');
  const existingLunchFiles = fs.readdirSync(lunchDir);

  console.log(`=== LUNCH IMAGE MATCHING INSPECTION ===`);
  console.log(`Total Lunch recipes in DB: ${recipes.length}`);
  console.log(`Total files in D:\\sl: ${slFiles.length}`);
  console.log(`Total existing files in frontend lunch directory: ${existingLunchFiles.length}\n`);

  // Check how many recipes currently have existing files
  const recipeStatus = recipes.map(r => {
    let hasWorkingImage = false;
    let existingDiskFile = null;
    if (r.image_url) {
      const filename = path.basename(r.image_url);
      const fullPath = path.join(lunchDir, filename);
      if (fs.existsSync(fullPath)) {
        hasWorkingImage = true;
        existingDiskFile = filename;
      }
    }
    return {
      ...r,
      hasWorkingImage,
      existingDiskFile,
      normalizedName: normalizeName(r.name)
    };
  });

  const recipesWithWorkingImage = recipeStatus.filter(r => r.hasWorkingImage);
  const recipesMissingImage = recipeStatus.filter(r => !r.hasWorkingImage);

  console.log(`Recipes with working image: ${recipesWithWorkingImage.length}`);
  console.log(`Recipes missing image: ${recipesMissingImage.length}\n`);

  // Map SL files
  const slMap = slFiles.map(file => {
    return {
      originalName: file,
      normalizedName: normalizeName(file),
      ext: path.extname(file).toLowerCase()
    };
  });

  // Try matching all lunch recipes against sl files
  const matches = [];
  const unmatchedRecipes = [];
  const matchedSlFiles = new Set();

  for (const r of recipeStatus) {
    // Find all files in D:\sl matching this recipe's normalized name
    const exactMatches = slMap.filter(f => f.normalizedName === r.normalizedName);

    if (exactMatches.length === 1) {
      matches.push({
        recipe: r,
        matchedFile: exactMatches[0],
        matchType: 'exact',
        candidates: exactMatches
      });
      matchedSlFiles.add(exactMatches[0].originalName);
    } else if (exactMatches.length > 1) {
      matches.push({
        recipe: r,
        matchedFile: exactMatches[0], // first/best
        matchType: 'multiple_exact',
        candidates: exactMatches
      });
      exactMatches.forEach(f => matchedSlFiles.add(f.originalName));
    } else {
      // Check partial/fuzzy match cautiously
      const partialMatches = slMap.filter(f => {
        return f.normalizedName.includes(r.normalizedName) || r.normalizedName.includes(f.normalizedName);
      });
      unmatchedRecipes.push({
        recipe: r,
        potentialCandidates: partialMatches
      });
    }
  }

  const unmatchedSlFiles = slFiles.filter(f => !matchedSlFiles.has(f));

  console.log(`--- MATCHING RESULTS ---`);
  console.log(`Total recipes matched with SL files: ${matches.length}`);
  console.log(`  - Of which have working image currently: ${matches.filter(m => m.recipe.hasWorkingImage).length}`);
  console.log(`  - Of which are currently missing image: ${matches.filter(m => !m.recipe.hasWorkingImage).length}`);
  console.log(`Total recipes unmatched with SL files: ${unmatchedRecipes.length}`);
  console.log(`Total unmatched SL files: ${unmatchedSlFiles.length}\n`);

  console.log(`--- MATCHED RECIPES SAMPLE (First 15) ---`);
  matches.slice(0, 15).forEach(m => {
    console.log(`[ID ${m.recipe.id}] "${m.recipe.name}" <---> "${m.matchedFile.originalName}" (Working img? ${m.recipe.hasWorkingImage})`);
  });

  console.log(`\n--- UNMATCHED RECIPES (Sample) ---`);
  unmatchedRecipes.slice(0, 15).forEach(u => {
    console.log(`[ID ${u.recipe.id}] "${u.recipe.name}" (Has working: ${u.recipe.hasWorkingImage}) | Candidates: ${u.potentialCandidates.map(c => c.originalName).join(', ') || 'NONE'}`);
  });

  console.log(`\n--- UNMATCHED SL FILES (First 20) ---`);
  unmatchedSlFiles.slice(0, 20).forEach(f => {
    console.log(`  "${f}"`);
  });

  await pool.end();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
