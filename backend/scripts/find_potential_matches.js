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

async function findPotentialMatches() {
  const [lunchRecipes] = await pool.query('SELECT id, name, category, image_url FROM recipes WHERE category = "Lunch" ORDER BY id');
  const slFiles = fs.readdirSync('D:/sl');

  console.log(`Analyzing all ${slFiles.length} files against 128 lunch recipes...`);

  const results = [];

  for (const f of slFiles) {
    const cf = clean(f);
    const fWords = cf.split(' ').filter(w => w.length > 2);

    for (const r of lunchRecipes) {
      const cr = clean(r.name);
      const rWords = cr.split(' ').filter(w => w.length > 2);

      // Check Levenshtein distance
      const distance = levenshtein(cf, cr);
      const maxLen = Math.max(cf.length, cr.length);
      const similarity = 1 - distance / maxLen;

      if (similarity > 0.75 || cf === cr) {
        results.push({
          file: f,
          recipeId: r.id,
          recipeName: r.name,
          similarity: similarity.toFixed(3),
          currentImg: r.image_url
        });
      }
    }
  }

  console.log('Results with similarity > 0.75:');
  console.log(JSON.stringify(results, null, 2));

  await pool.end();
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, () => new Array(n + 1));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] : 1 + Math.min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1]);
    }
  }
  return d[m][n];
}

findPotentialMatches().catch(err => {
  console.error(err);
  process.exit(1);
});
