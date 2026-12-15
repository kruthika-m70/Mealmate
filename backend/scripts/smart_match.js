const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

function clean(s) {
  return s.toLowerCase().replace(/^\.\s*/, '').replace(/\.(jpe?g|png|webp)(\.png)?$/i, '').replace(/[-_]/g, ' ').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
}

async function smartMatch() {
  const [recipes] = await pool.query('SELECT id, name, category, dietary_type, image_url, description FROM recipes WHERE category = "Lunch" ORDER BY id');
  const lunchDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');
  const slFiles = fs.readdirSync('D:/sl');

  const missingRecipes = [];
  for (const r of recipes) {
    const fn = path.basename(r.image_url || '');
    const fp = path.join(lunchDir, fn);
    if (!r.image_url || !fs.existsSync(fp)) {
      missingRecipes.push(r);
    }
  }

  console.log(`Total missing lunch recipes: ${missingRecipes.length}`);

  // Build classified SL files
  const slClassified = slFiles.map(f => {
    const c = clean(f);
    let dietary = 'Unknown';
    if (/chicken|turkey|salmon|fish|prawn|tuna|meatball|meat/i.test(c)) {
      dietary = 'Non-Vegetarian';
    } else if (/egg/i.test(c)) {
      dietary = 'Eggetarian';
    } else if (/paneer|cheese|yogurt|curd|milk|butter|ghee|ricotta|feta|halloumi|cream/i.test(c)) {
      dietary = 'Vegetarian';
    } else {
      dietary = 'Vegan'; // plant-based (lentil, chickpea, tofu, veg, quinoa, etc.)
    }

    return { file: f, clean: c, dietary };
  });

  const assignments = [];
  const usedSlFiles = new Set(['Roasted Cauliflower Tahini Bowl.jpg']);

  for (const r of missingRecipes) {
    const rClean = clean(r.name);
    const rWords = rClean.split(' ').filter(w => w.length > 2);

    let candidates = slClassified.filter(s => !usedSlFiles.has(s.file));

    // Filter by compatible dietary type
    if (r.dietary_type === 'Vegan') {
      candidates = candidates.filter(s => s.dietary === 'Vegan');
    } else if (r.dietary_type === 'Vegetarian') {
      candidates = candidates.filter(s => s.dietary === 'Vegetarian' || s.dietary === 'Vegan');
    } else if (r.dietary_type === 'Eggetarian') {
      candidates = candidates.filter(s => s.dietary === 'Eggetarian');
    } else if (r.dietary_type === 'Non-Vegetarian') {
      candidates = candidates.filter(s => s.dietary === 'Non-Vegetarian');
    }

    // Score candidates based on shared key words with recipe name and description
    const scored = candidates.map(s => {
      let score = 0;
      const sWords = s.clean.split(' ');
      rWords.forEach(w => {
        if (sWords.includes(w)) score += 3;
        else if (s.clean.includes(w)) score += 1;
      });
      // check description words
      const descWords = clean(r.description).split(' ').filter(w => w.length > 3);
      descWords.forEach(w => {
        if (sWords.includes(w)) score += 1;
      });

      return { ...s, score };
    });

    scored.sort((a, b) => b.score - a.score);

    if (scored.length > 0 && scored[0].score >= 3) {
      assignments.push({
        recipe: r,
        matchedFile: scored[0].file,
        score: scored[0].score,
        dietaryMatch: `${r.dietary_type} -> ${scored[0].dietary}`
      });
      usedSlFiles.add(scored[0].file);
    } else {
      assignments.push({
        recipe: r,
        matchedFile: null,
        topCandidate: scored[0] ? scored[0].file : 'NONE',
        topScore: scored[0] ? scored[0].score : 0
      });
    }
  }

  const matched = assignments.filter(a => a.matchedFile !== null);
  const unmatched = assignments.filter(a => a.matchedFile === null);

  console.log(`Matched with score >= 3: ${matched.length} / ${missingRecipes.length}`);
  console.log(`Unmatched: ${unmatched.length}\n`);

  console.log('--- SAMPLE MATCHES ---');
  matched.slice(0, 30).forEach(m => {
    console.log(`[${m.recipe.id}] "${m.recipe.name}" (${m.dietaryMatch}) <=== "${m.matchedFile}" (score: ${m.score})`);
  });

  if (unmatched.length > 0) {
    console.log('\n--- UNMATCHED SAMPLES ---');
    unmatched.slice(0, 15).forEach(u => {
      console.log(`[${u.recipe.id}] "${u.recipe.name}" (${u.recipe.dietary_type}) | Top: "${u.topCandidate}" (score: ${u.topScore})`);
    });
  }

  await pool.end();
}

smartMatch().catch(err => {
  console.error(err);
  process.exit(1);
});
