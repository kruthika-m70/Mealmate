const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { pool } = require('./config/db');

const SOURCE_DIR = 'C:\\Users\\KRUTHIKA M\\OneDrive\\文档';
const DEST_DIR = path.join(__dirname, '..', 'frontend', 'public', 'images', 'recipes', 'snacks');

function getSourceFiles() {
  return fs.readdirSync(SOURCE_DIR)
    .filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f))
    .map(name => ({
      name,
      path: path.join(SOURCE_DIR, name),
      size: fs.statSync(path.join(SOURCE_DIR, name)).size,
    }));
}

function getDestFiles() {
  if (!fs.existsSync(DEST_DIR)) return [];
  return fs.readdirSync(DEST_DIR)
    .filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f))
    .map(name => ({
      name,
      path: path.join(DEST_DIR, name),
      size: fs.statSync(path.join(DEST_DIR, name)).size,
    }));
}

function normalize(str) {
  return str
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]/g, '');
}

// Token-based similarity / smart matching
function getTokens(str) {
  return str
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

async function analyze() {
  const sourceFiles = getSourceFiles();
  const destFiles = getDestFiles();

  const [recipes] = await pool.query(
    `SELECT id, name, category, image_url
     FROM recipes
     WHERE category = 'Snacks' AND is_active = 1
     ORDER BY id ASC`
  );

  console.log(`\n=============================================================`);
  console.log(` 54 SNACKS RECIPES vs AVAILABLE SOURCE & DESTINATION IMAGES`);
  console.log(`=============================================================\n`);

  const report = [];

  for (const r of recipes) {
    const rNorm = normalize(r.name);
    const rTokens = getTokens(r.name);

    // Exact normalized match in source
    const exactSource = sourceFiles.find(f => normalize(f.name) === rNorm);

    // Exact normalized match in dest
    const exactDest = destFiles.find(f => normalize(f.name) === rNorm);

    // Fuzzy / token matches
    const fuzzySource = sourceFiles.filter(f => {
      const fTokens = getTokens(f.name);
      const common = fTokens.filter(t => rTokens.includes(t));
      return common.length >= 2 || (rTokens.length === 2 && common.length >= 1);
    });

    report.push({
      recipe: r,
      exactSource,
      exactDest,
      fuzzySource: fuzzySource.map(f => f.name),
    });
  }

  report.forEach(item => {
    const { recipe, exactSource, exactDest, fuzzySource } = item;
    let matchType = 'NONE';
    let matchedFile = null;

    if (exactSource) {
      matchType = 'EXACT SOURCE';
      matchedFile = exactSource.name;
    } else if (exactDest) {
      matchType = 'EXACT DEST';
      matchedFile = exactDest.name;
    } else if (fuzzySource.length > 0) {
      matchType = 'FUZZY CANDIDATES';
      matchedFile = fuzzySource.join(', ');
    }

    console.log(`ID ${recipe.id.toString().padEnd(3)} | "${recipe.name.padEnd(32)}" | [${matchType}] -> ${matchedFile || 'No match'}`);
  });

  await pool.end();
}

analyze().catch(err => {
  console.error(err);
  process.exit(1);
});
