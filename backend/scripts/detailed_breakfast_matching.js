const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

function norm(s) {
  return s.toLowerCase()
    .replace(/^\.\s*/, '')
    .replace(/\.(jpe?g|png|webp)(\.png)?$/i, '')
    .replace(/[-_&]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function runDetailedMatching() {
  const sourceDir = 'D:/breakfast';
  const sourceFiles = fs.readdirSync(sourceDir).map(f => {
    const full = path.join(sourceDir, f);
    return {
      filename: f,
      fullPath: full,
      ext: path.extname(f).toLowerCase(),
      size: fs.statSync(full).size,
      norm: norm(f)
    };
  });

  const [recipes] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category = "Breakfast" ORDER BY id'
  );

  const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');
  const destDir = path.join(pubRoot, 'images', 'recipes', 'breakfast');

  // Map of potential strong candidates evaluated for ingredient & dish equivalence:
  // We must be very strict:
  // 51: "Quinoa Vegetable Breakfast Bowl" <-> "Vegetable Quinoa Breakfast Bowl.jpeg" (Permutation of exact dish name)
  // 285: "Chia Coconut Pudding with Mango" <-> "Coconut Mango Millet Pudding.jpeg" (Both are mango coconut breakfast pudding)
  // 316: "Grilled Chicken Breakfast Sausage with Eggs" <-> "Egg and Chicken Sausage Breakfast Bowl.jpeg" (Chicken sausage with eggs breakfast dish)
  // All other items have dish/ingredient discrepancies:
  // e.g. "Buckwheat Vegetable Pancakes" vs "Peanut Butter Buckwheat Pancakes" (Savory vs Sweet!) -> Uncertain - skip
  // e.g. "Zucchini Tomato Toast" vs "Tomato Basil Egg Toast" (Vegan vs Contains Egg!) -> Uncertain - skip
  // e.g. "Avocado Flaxseed Toast" vs "Tuna Avocado Breakfast Toast" (Vegan vs Tuna/Fish!) -> Uncertain - skip
  // e.g. "Spinach Moong Dal Pancakes" vs "Carrot Spinach Egg Pancakes" (Vegan vs Contains Egg!) -> Uncertain - skip
  // e.g. "Amaranth Almond Porridge" vs "Millet Almond Breakfast Porridge" (Amaranth vs Millet) -> Uncertain - skip
  // e.g. "Masala Chicken Omelette" vs "Chicken Spinach Breakfast Omelette" (Masala vs Spinach) -> Uncertain - skip

  const strongCandidateMap = {
    51: { file: 'Vegetable Quinoa Breakfast Bowl.jpeg', reason: 'Exact word permutation of dish identity' },
    285: { file: 'Coconut Mango Millet Pudding.jpeg', reason: 'Mango & Coconut breakfast pudding equivalence' },
    316: { file: 'Egg and Chicken Sausage Breakfast Bowl.jpeg', reason: 'Chicken sausage and eggs breakfast dish equivalence' }
  };

  const results = [];
  const assignedFiles = new Set();

  for (const r of recipes) {
    const rNorm = norm(r.name);
    // Check if recipe has an existing valid image on disk
    let existingValid = false;
    if (r.image_url) {
      const p = path.join(pubRoot, r.image_url.replace(/^\//, ''));
      existingValid = fs.existsSync(p) && fs.statSync(p).size > 0;
    }

    let matchStatus = 'No image found';
    let sourceImage = null;
    let proposedDest = null;
    let action = 'None';

    // 1. Check exact match
    const exact = sourceFiles.find(s => s.norm === rNorm);
    if (exact) {
      matchStatus = 'Exact match';
      sourceImage = exact.filename;
      assignedFiles.add(exact.filename);
    } else if (strongCandidateMap[r.id]) {
      matchStatus = 'Strong match';
      sourceImage = strongCandidateMap[r.id].file;
      assignedFiles.add(sourceImage);
    } else {
      // Check if there are partial word overlaps to classify as "Uncertain – skip" vs "No image found"
      const rTokens = rNorm.split(' ').filter(t => t.length > 2);
      const overlapping = sourceFiles.filter(s => {
        const sTokens = s.norm.split(' ');
        const overlap = rTokens.filter(t => sTokens.includes(t));
        return overlap.length >= 1;
      });

      if (overlapping.length > 0) {
        matchStatus = 'Uncertain – skip';
        sourceImage = overlapping[0].filename; // representative candidate for transparency
      } else {
        matchStatus = 'No image found';
        sourceImage = null;
      }
    }

    if (existingValid) {
      if (matchStatus === 'Exact match' || matchStatus === 'Strong match') {
        action = 'Skip (Existing valid image preserved)';
      } else {
        action = 'Existing image valid (Preserved)';
      }
    } else {
      if (matchStatus === 'Exact match' || matchStatus === 'Strong match') {
        const ext = path.extname(sourceImage).toLowerCase();
        proposedDest = `recipe_${r.id}${ext}`;
        action = 'Proposed for copy after approval';
      } else {
        action = 'No copy (Unmatched or uncertain)';
      }
    }

    results.push({
      id: r.id,
      name: r.name,
      dietary_type: r.dietary_type,
      current_image_url: r.image_url || 'NULL',
      existingValid,
      sourceImage: sourceImage || '-',
      matchStatus,
      proposedDestFile: proposedDest || '-',
      proposedDestPath: proposedDest ? path.join(destDir, proposedDest) : '-',
      action
    });
  }

  const unassignedFiles = sourceFiles.filter(s => !assignedFiles.has(s.filename));

  const stats = {
    totalRecipes: recipes.length,
    recipesWithExistingValidImage: recipes.filter(r => {
      if (!r.image_url) return false;
      const p = path.join(pubRoot, r.image_url.replace(/^\//, ''));
      return fs.existsSync(p) && fs.statSync(p).size > 0;
    }).length,
    totalSourceImages: sourceFiles.length,
    exactMatches: results.filter(r => r.matchStatus === 'Exact match').length,
    strongMatches: results.filter(r => r.matchStatus === 'Strong match').length,
    uncertainMatches: results.filter(r => r.matchStatus === 'Uncertain – skip').length,
    noImageFound: results.filter(r => r.matchStatus === 'No image found').length,
    proposedForCopy: results.filter(r => r.action === 'Proposed for copy after approval').length,
    skippedExistingValid: results.filter(r => r.action.startsWith('Skip (Existing')).length,
    unassignedSourceFiles: unassignedFiles.map(s => s.filename),
    results
  };

  fs.writeFileSync('D:/MealMate/backend/scripts/breakfast_dry_run_data.json', JSON.stringify(stats, null, 2));
  console.log('Detailed matching analysis completed and saved.');
  console.log(JSON.stringify({
    totalRecipes: stats.totalRecipes,
    existingValid: stats.recipesWithExistingValidImage,
    sourceImages: stats.totalSourceImages,
    exactMatches: stats.exactMatches,
    strongMatches: stats.strongMatches,
    uncertainMatches: stats.uncertainMatches,
    noImageFound: stats.noImageFound,
    proposedForCopy: stats.proposedForCopy,
    skippedExistingValid: stats.skippedExistingValid,
    unassignedSourceFilesCount: stats.unassignedSourceFiles.length
  }, null, 2));

  await pool.end();
}

runDetailedMatching().catch(console.error);
