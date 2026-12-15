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

function getWords(s) {
  const stopWords = new Set(['and', 'with', 'the', 'for', 'in', 'of']);
  return new Set(normalizeStrict(s).split(' ').filter(w => w.length > 2 && !stopWords.has(w)));
}

async function checkMissingAgainstSl() {
  const [recipes] = await pool.query('SELECT id, name, category, image_url, description FROM recipes WHERE category = "Lunch" ORDER BY id');
  const lunchDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');
  const slFiles = fs.readdirSync('D:/sl');

  const missingRecipes = [];
  for (const r of recipes) {
    const fn = path.basename(r.image_url || '');
    const p = path.join(lunchDir, fn);
    if (!r.image_url || !fs.existsSync(p)) {
      missingRecipes.push(r);
    }
  }

  console.log(`Missing Lunch Recipes: ${missingRecipes.length}\n`);

  for (const r of missingRecipes) {
    const rWords = getWords(r.name);
    const candidates = [];

    for (const f of slFiles) {
      const fWords = getWords(f);
      const intersection = [...fWords].filter(w => rWords.has(w));
      const union = new Set([...fWords, ...rWords]);
      const score = union.size > 0 ? intersection.length / union.size : 0;

      if (score >= 0.4 || intersection.length >= 3) {
        candidates.push({
          file: f,
          score: score.toFixed(2),
          matchedWords: intersection
        });
      }
    }

    candidates.sort((a, b) => b.score - a.score);

    console.log(`[ID ${r.id}] "${r.name}"`);
    if (candidates.length === 0) {
      console.log(`   -> No candidates found in D:/sl`);
    } else {
      candidates.forEach(c => {
        console.log(`   -> Candidate: "${c.file}" (score: ${c.score}, shared: ${c.matchedWords.join(', ')})`);
      });
    }
  }

  await pool.end();
}

checkMissingAgainstSl().catch(err => {
  console.error(err);
  process.exit(1);
});
