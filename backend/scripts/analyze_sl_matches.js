const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

function clean(s) {
  return s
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
  return new Set(clean(s).split(' ').filter(w => w.length > 2 && !stopWords.has(w)));
}

async function analyze() {
  const [lunchRecipes] = await pool.query('SELECT id, name, category, image_url FROM recipes WHERE category = "Lunch" ORDER BY id');
  const [allRecipes] = await pool.query('SELECT id, name, category, image_url FROM recipes ORDER BY id');

  const slFiles = fs.readdirSync('D:/sl');
  console.log(`Total files in D:/sl: ${slFiles.length}`);
  console.log(`Total Lunch recipes: ${lunchRecipes.length}`);
  console.log(`Total recipes in DB: ${allRecipes.length}\n`);

  // Analyze against Lunch recipes first
  const lunchMatches = [];
  for (const f of slFiles) {
    const fClean = clean(f);
    const fWords = getWords(f);

    for (const r of lunchRecipes) {
      const rClean = clean(r.name);
      const rWords = getWords(r.name);

      if (fClean === rClean) {
        lunchMatches.push({
          file: f,
          score: 1.0,
          type: 'exact',
          recipeId: r.id,
          recipeName: r.name,
          currentImg: r.image_url
        });
        break;
      }

      // Check subset match (words identical when rearranged)
      const fSorted = [...fWords].sort().join(' ');
      const rSorted = [...rWords].sort().join(' ');
      if (fSorted === rSorted && fSorted.length > 0) {
        lunchMatches.push({
          file: f,
          score: 0.95,
          type: 'words_exact_reordered',
          recipeId: r.id,
          recipeName: r.name,
          currentImg: r.image_url
        });
        break;
      }

      // Jaccard similarity
      const intersection = [...fWords].filter(w => rWords.has(w)).length;
      const union = new Set([...fWords, ...rWords]).size;
      const jaccard = union > 0 ? intersection / union : 0;

      if (jaccard >= 0.55) {
        lunchMatches.push({
          file: f,
          score: parseFloat(jaccard.toFixed(2)),
          type: 'high_similarity',
          recipeId: r.id,
          recipeName: r.name,
          currentImg: r.image_url
        });
      }
    }
  }

  lunchMatches.sort((a, b) => b.score - a.score);
  console.log(`=== LUNCH MATCHES FOUND: ${lunchMatches.length} ===`);
  console.log(JSON.stringify(lunchMatches, null, 2));

  fs.writeFileSync(
    path.join(__dirname, 'lunch_matches_analysis.json'),
    JSON.stringify(lunchMatches, null, 2)
  );

  await pool.end();
}

analyze().catch(err => {
  console.error(err);
  process.exit(1);
});
