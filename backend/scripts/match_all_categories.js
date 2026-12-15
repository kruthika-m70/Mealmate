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

function tokenize(str) {
  return normalizeStrict(str).split(' ').filter(Boolean);
}

async function matchAllCategories() {
  const [recipes] = await pool.query(
    'SELECT id, name, category, image_url, dietary_type FROM recipes ORDER BY id'
  );

  const slFiles = fs.readdirSync('D:/sl');
  console.log(`Matching all ${slFiles.length} files in D:/sl against ALL ${recipes.length} recipes in MySQL...\n`);

  const categoryMatches = {
    Breakfast: [],
    Lunch: [],
    Dinner: [],
    Snacks: []
  };

  const unmatchedFiles = [];

  for (const file of slFiles) {
    const fNorm = normalizeStrict(file);
    const fTokens = tokenize(file);
    const fTokenSet = new Set(fTokens);

    let match = null;

    // 1. Exact match
    for (const r of recipes) {
      if (normalizeStrict(r.name) === fNorm) {
        match = { recipe: r, type: 'EXACT' };
        break;
      }
    }

    // 2. Word permutation
    if (!match) {
      for (const r of recipes) {
        const rTokens = tokenize(r.name);
        const rTokenSet = new Set(rTokens);
        if (fTokens.length === rTokens.length && fTokens.every(t => rTokenSet.has(t))) {
          match = { recipe: r, type: 'PERMUTATION' };
          break;
        }
      }
    }

    // 3. Fluff words superset
    if (!match) {
      const fluffWords = new Set(['baked', 'with', 'and', 'bowl', 'plate', 'fresh', 'homemade', 'healthy', 'style']);
      for (const r of recipes) {
        const rTokens = tokenize(r.name);
        const rTokenSet = new Set(rTokens);
        const diff1 = fTokens.filter(t => !rTokenSet.has(t));
        const diff2 = rTokens.filter(t => !fTokenSet.has(t));
        if (diff1.every(t => fluffWords.has(t)) && diff2.length === 0) {
          match = { recipe: r, type: 'SUPERSET_FLUFF' };
          break;
        }
      }
    }

    if (match) {
      categoryMatches[match.recipe.category].push({
        file,
        recipeId: match.recipe.id,
        recipeName: match.recipe.name,
        category: match.recipe.category,
        type: match.type
      });
    } else {
      unmatchedFiles.push(file);
    }
  }

  console.log('=== MATCHES ACROSS ALL CATEGORIES ===');
  for (const [cat, list] of Object.entries(categoryMatches)) {
    console.log(`${cat}: ${list.length} matches`);
    list.forEach(m => console.log(`   [${m.type}] "${m.file}" -> [${m.recipeId}] ${m.recipeName}`));
  }

  console.log(`\nUnmatched files: ${unmatchedFiles.length}`);

  await pool.end();
}

matchAllCategories().catch(err => {
  console.error(err);
  process.exit(1);
});
