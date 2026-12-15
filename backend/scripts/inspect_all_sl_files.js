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

async function inspectAllSlFiles() {
  const [lunchRecipes] = await pool.query('SELECT id, name, category, image_url, description FROM recipes WHERE category = "Lunch" ORDER BY id');
  const slFiles = fs.readdirSync('D:/sl');

  console.log(`Analyzing each of the ${slFiles.length} files in D:/sl against 128 Lunch recipes...\n`);

  const rows = [];

  for (const file of slFiles) {
    const fNorm = normalizeStrict(file);
    const fWords = fNorm.split(' ').filter(w => w.length > 2);

    // Look for any lunch recipe that has overlap
    let candidates = [];
    for (const r of lunchRecipes) {
      const rNorm = normalizeStrict(r.name);
      const rWords = rNorm.split(' ').filter(w => w.length > 2);

      if (fNorm === rNorm) {
        candidates.push({ recipe: r, type: 'EXACT', score: 1.0 });
        continue;
      }

      // Check word set equality
      const fSorted = [...fWords].sort().join(' ');
      const rSorted = [...rWords].sort().join(' ');
      if (fSorted === rSorted) {
        candidates.push({ recipe: r, type: 'WORD_PERMUTATION', score: 0.95 });
        continue;
      }

      // Check overlap
      const shared = fWords.filter(w => rWords.includes(w));
      const union = new Set([...fWords, ...rWords]);
      const jaccard = shared.length / union.size;

      if (jaccard >= 0.5) {
        candidates.push({ recipe: r, type: 'SIMILAR', score: parseFloat(jaccard.toFixed(2)), shared });
      }
    }

    if (candidates.length > 0) {
      rows.push({
        file,
        candidates
      });
    }
  }

  console.log(`Files with any Lunch candidate (score >= 0.5): ${rows.length}\n`);
  rows.forEach(r => {
    console.log(`FILE: "${r.file}"`);
    r.candidates.forEach(c => {
      console.log(`   -> [ID ${c.recipe.id}] "${c.recipe.name}" (${c.type}, score: ${c.score}${c.shared ? ', shared: ' + c.shared.join(', ') : ''}) [Current img: ${c.recipe.image_url}]`);
    });
  });

  await pool.end();
}

inspectAllSlFiles().catch(err => {
  console.error(err);
  process.exit(1);
});
