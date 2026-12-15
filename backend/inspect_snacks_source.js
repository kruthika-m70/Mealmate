const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pool } = require('./config/db');

const SOURCE_DIR = 'C:\\Users\\KRUTHIKA M\\OneDrive\\文档';
const DEST_DIR = path.join(__dirname, '..', 'frontend', 'public', 'images', 'recipes', 'snacks');

function getHash(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function findImageFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) {
    console.log(`Directory does not exist: ${dir}`);
    return results;
  }
  const items = fs.readdirSync(dir, { withFileTypes: true });
  for (const item of items) {
    const fullPath = path.join(dir, item.name);
    if (item.isDirectory()) {
      results = results.concat(findImageFiles(fullPath));
    } else if (/\.(jpg|jpeg|png|webp)$/i.test(item.name)) {
      results.push({
        name: item.name,
        path: fullPath,
        size: fs.statSync(fullPath).size,
      });
    }
  }
  return results;
}

function normalize(str) {
  return str
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]/g, '');
}

async function inspect() {
  console.log('=============================================================');
  console.log(' STEP 1: INSPECT SOURCE & DESTINATION FOR SNACKS IMAGES');
  console.log('=============================================================\n');

  // 1. Source files
  console.log(`Checking source directory: "${SOURCE_DIR}"`);
  const sourceFiles = findImageFiles(SOURCE_DIR);
  console.log(`Total image files found in source: ${sourceFiles.length}\n`);

  sourceFiles.forEach((f, idx) => {
    console.log(`[${idx + 1}] ${f.name} (${(f.size / 1024).toFixed(1)} KB) -> ${f.path}`);
  });

  // 2. Destination files
  console.log(`\nChecking destination directory: "${DEST_DIR}"`);
  const destFiles = findImageFiles(DEST_DIR);
  console.log(`Total existing image files in destination: ${destFiles.length}\n`);
  destFiles.forEach((f, idx) => {
    console.log(`[${idx + 1}] ${f.name} (${(f.size / 1024).toFixed(1)} KB)`);
  });

  // 3. MySQL Snacks recipes
  console.log('\nChecking MySQL Snacks recipes:');
  const [recipes] = await pool.query(
    `SELECT id, name, category, image_url, is_active
     FROM recipes
     WHERE category = 'Snacks' AND is_active = 1
     ORDER BY id ASC`
  );
  console.log(`Total active Snacks recipes in MySQL: ${recipes.length}\n`);

  recipes.forEach(r => {
    console.log(`ID ${r.id}: "${r.name}" | Current image_url: "${r.image_url}"`);
  });

  // 4. Match analysis
  console.log('\n=============================================================');
  console.log(' MATCHING ANALYSIS');
  console.log('=============================================================');

  const matched = [];
  const unmatched = [];
  const conflicts = [];

  for (const recipe of recipes) {
    const normRecipe = normalize(recipe.name);
    const candidates = sourceFiles.filter(f => normalize(f.name) === normRecipe);

    if (candidates.length === 0) {
      // Check if it already exists in destination
      const destCandidate = destFiles.find(f => normalize(f.name) === normRecipe);
      if (destCandidate) {
        matched.push({
          recipe,
          source: destCandidate,
          isAlreadyInDest: true,
        });
      } else {
        unmatched.push(recipe);
      }
    } else {
      const hashes = new Set(candidates.map(c => getHash(c.path)));
      if (hashes.size === 1) {
        matched.push({
          recipe,
          source: candidates[0],
          allCandidates: candidates,
          isAlreadyInDest: false,
        });
      } else {
        conflicts.push({
          recipe,
          candidates,
        });
      }
    }
  }

  console.log(`\nMatched recipes: ${matched.length} / ${recipes.length}`);
  console.log(`Unmatched recipes: ${unmatched.length}`);
  console.log(`Conflicting recipes: ${conflicts.length}`);

  if (unmatched.length > 0) {
    console.log('\n--- Unmatched Recipes ---');
    unmatched.forEach(r => console.log(`ID ${r.id}: "${r.name}" (normalized: "${normalize(r.name)}")`));
  }

  if (conflicts.length > 0) {
    console.log('\n--- Conflicting Recipes (different hashes) ---');
    conflicts.forEach(c => {
      console.log(`ID ${c.recipe.id}: "${c.recipe.name}" has ${c.candidates.length} differing candidates:`);
      c.candidates.forEach(f => console.log(`   - ${f.path}`));
    });
  }

  await pool.end();
}

inspect().catch(err => {
  console.error('Inspection failed:', err);
  process.exit(1);
});
