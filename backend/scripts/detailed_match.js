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

async function detailedMatch() {
  const [recipes] = await pool.query(
    'SELECT id, name, category, image_url, dietary_type FROM recipes WHERE category = "Lunch" ORDER BY id'
  );

  const slFiles = fs.readdirSync('D:/sl');
  const lunchDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');

  console.log(`Total Lunch recipes: ${recipes.length}`);
  console.log(`Total files in D:/sl: ${slFiles.length}\n`);

  const results = [];

  for (const file of slFiles) {
    const fNorm = normalizeStrict(file);
    const fTokens = tokenize(file);
    const fTokenSet = new Set(fTokens);

    let bestMatch = null;
    let matchQuality = 'NONE'; // EXACT, WORD_PERMUTATION, SUPERSET, SUBSET, PARTIAL

    for (const r of recipes) {
      const rNorm = normalizeStrict(r.name);
      const rTokens = tokenize(r.name);
      const rTokenSet = new Set(rTokens);

      if (fNorm === rNorm) {
        bestMatch = r;
        matchQuality = 'EXACT';
        break;
      }

      // Check if words are identical regardless of order
      if (fTokens.length === rTokens.length && fTokens.every(t => rTokenSet.has(t))) {
        bestMatch = r;
        matchQuality = 'WORD_PERMUTATION';
        break;
      }

      // Check if file is a superset with minor fluff words like "baked", "bowl", "with", "fresh"
      const diff1 = fTokens.filter(t => !rTokenSet.has(t));
      const diff2 = rTokens.filter(t => !fTokenSet.has(t));

      // If all recipe tokens are present in file, and the extra file tokens are just cooking methods or prepositions
      const fluffWords = new Set(['baked', 'with', 'and', 'bowl', 'plate', 'fresh', 'homemade', 'healthy', 'style']);
      const onlyFluffExtra = diff1.every(t => fluffWords.has(t)) && diff2.length === 0;
      const onlyFluffMissing = diff2.every(t => fluffWords.has(t)) && diff1.length === 0;

      if (onlyFluffExtra && matchQuality !== 'EXACT' && matchQuality !== 'WORD_PERMUTATION') {
        bestMatch = r;
        matchQuality = 'SUPERSET_FLUFF';
      } else if (onlyFluffMissing && matchQuality === 'NONE') {
        bestMatch = r;
        matchQuality = 'SUBSET_FLUFF';
      }
    }

    results.push({
      file,
      fNorm,
      matchedRecipe: bestMatch ? { id: bestMatch.id, name: bestMatch.name, image_url: bestMatch.image_url, dietary_type: bestMatch.dietary_type } : null,
      matchQuality
    });
  }

  const exacts = results.filter(r => r.matchQuality === 'EXACT');
  const perms = results.filter(r => r.matchQuality === 'WORD_PERMUTATION');
  const supersets = results.filter(r => r.matchQuality === 'SUPERSET_FLUFF');
  const subsets = results.filter(r => r.matchQuality === 'SUBSET_FLUFF');
  const unmatches = results.filter(r => r.matchQuality === 'NONE');

  console.log(`=== CLASSIFICATION SUMMARY ===`);
  console.log(`Exact Matches:               ${exacts.length}`);
  console.log(`Word Permutations:           ${perms.length}`);
  console.log(`Superset with Fluff:         ${supersets.length}`);
  console.log(`Subset with Fluff:           ${subsets.length}`);
  console.log(`Unmatched files:             ${unmatches.length}\n`);

  console.log('--- EXACT MATCHES ---');
  exacts.forEach(e => console.log(`  "${e.file}" -> [${e.matchedRecipe.id}] ${e.matchedRecipe.name}`));

  console.log('\n--- WORD PERMUTATIONS ---');
  perms.forEach(p => console.log(`  "${p.file}" -> [${p.matchedRecipe.id}] ${p.matchedRecipe.name}`));

  console.log('\n--- SUPERSET WITH FLUFF ---');
  supersets.forEach(s => console.log(`  "${s.file}" -> [${s.matchedRecipe.id}] ${s.matchedRecipe.name}`));

  console.log('\n--- SUBSET WITH FLUFF ---');
  subsets.forEach(s => console.log(`  "${s.file}" -> [${s.matchedRecipe.id}] ${s.matchedRecipe.name}`));

  await pool.end();
}

detailedMatch().catch(err => {
  console.error(err);
  process.exit(1);
});
