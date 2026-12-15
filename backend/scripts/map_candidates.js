const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

function clean(s) {
  return s.toLowerCase()
    .replace(/^\.\s*/, '')
    .replace(/\.(jpe?g|png|webp)(\.png)?$/i, '')
    .replace(/[-_&]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function mapCandidates() {
  const [recipes] = await pool.query('SELECT id, name, category, dietary_type, description, image_url FROM recipes WHERE category = "Lunch" ORDER BY id');
  const lunchDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');
  const slFiles = fs.readdirSync('D:/sl');

  const missing = [];
  for (const r of recipes) {
    const fn = path.basename(r.image_url || '');
    const fp = path.join(lunchDir, fn);
    if (!r.image_url || !fs.existsSync(fp)) {
      missing.push(r);
    }
  }

  // Pre-classify sl files
  const slClassified = slFiles.map(f => {
    const c = clean(f);
    let dietary = 'Unknown';
    if (/chicken|turkey|salmon|fish|prawn|prwan|tuna|meatball|meat/i.test(c)) {
      dietary = 'Non-Vegetarian';
    } else if (/egg/i.test(c)) {
      dietary = 'Eggetarian';
    } else if (/paneer|cheese|yogurt|curd|milk|butter|ghee|ricotta|feta|halloumi|cream/i.test(c)) {
      dietary = 'Vegetarian';
    } else {
      dietary = 'Vegan';
    }
    return { file: f, clean: c, dietary };
  });

  const report = missing.map(r => {
    const rClean = clean(r.name);
    const rWords = rClean.split(' ').filter(w => w.length > 2);
    const descWords = clean(r.description || '').split(' ').filter(w => w.length > 3);

    // Filter by strict dietary compatibility
    let candidates = slClassified;
    if (r.dietary_type === 'Vegan') {
      candidates = candidates.filter(s => s.dietary === 'Vegan');
    } else if (r.dietary_type === 'Vegetarian') {
      candidates = candidates.filter(s => s.dietary === 'Vegetarian' || s.dietary === 'Vegan');
    } else if (r.dietary_type === 'Eggetarian') {
      candidates = candidates.filter(s => s.dietary === 'Eggetarian');
    } else if (r.dietary_type === 'Non-Vegetarian') {
      candidates = candidates.filter(s => s.dietary === 'Non-Vegetarian');
    }

    const scored = candidates.map(s => {
      let score = 0;
      const sWords = s.clean.split(' ');
      rWords.forEach(w => {
        if (sWords.includes(w)) score += 5;
        else if (s.clean.includes(w)) score += 2;
      });
      descWords.forEach(w => {
        if (sWords.includes(w)) score += 2;
        else if (s.clean.includes(w)) score += 1;
      });

      // Hindi / Indian culinary synonyms
      if (/bhindi/i.test(rClean) && /okra/i.test(s.clean)) score += 10;
      if (/baingan/i.test(rClean) && /eggplant/i.test(s.clean)) score += 10;
      if (/kadhi/i.test(rClean) && /curd|yogurt/i.test(s.clean)) score += 5;
      if (/mor\s*kuzhambu/i.test(rClean) && /curd|yogurt/i.test(s.clean)) score += 8;
      if (/avial/i.test(rClean) && /coconut.*stew|vegetable.*stew/i.test(s.clean)) score += 8;
      if (/kootu/i.test(rClean) && /chickpea.*curry|lentil/i.test(s.clean)) score += 6;
      if (/macher\s*jhol/i.test(rClean) && /fish.*stew/i.test(s.clean)) score += 10;
      if (/moilee/i.test(rClean) && /prawn.*curry/i.test(s.clean)) score += 10;
      if (/saag/i.test(rClean) && /spinach/i.test(s.clean)) score += 8;
      if (/palak/i.test(rClean) && /spinach/i.test(s.clean)) score += 8;
      if (/methi/i.test(rClean) && /peas|curry/i.test(s.clean)) score += 4;
      if (/dalia/i.test(rClean) && /pulao|millet|quinoa/i.test(s.clean)) score += 6;
      if (/rajma/i.test(rClean) && /kidney\s*bean/i.test(s.clean)) score += 10;
      if (/chana/i.test(rClean) && /chickpea/i.test(s.clean)) score += 8;
      if (/lauki/i.test(rClean) && /lentil|stew/i.test(s.clean)) score += 5;
      if (/frittata/i.test(rClean) && /frittata/i.test(s.clean)) score += 10;
      if (/sukka/i.test(rClean) && /chicken/i.test(s.clean)) score += 4;
      if (/korma/i.test(rClean) && /chicken/i.test(s.clean)) score += 4;
      if (/keema/i.test(rClean) && /chicken/i.test(s.clean)) score += 4;
      if (/bhurji/i.test(rClean) && /wrap|paneer/i.test(s.clean)) score += 6;

      return { file: s.file, score, dietary: s.dietary };
    });

    scored.sort((a, b) => b.score - a.score);
    return {
      id: r.id,
      name: r.name,
      dietary: r.dietary_type,
      topCandidates: scored.slice(0, 5)
    };
  });

  fs.writeFileSync('d:/MealMate/backend/scripts/candidates_report.json', JSON.stringify(report, null, 2));
  console.log('Report saved to candidates_report.json with', report.length, 'missing recipes');
  await pool.end();
}

mapCandidates().catch(console.error);
