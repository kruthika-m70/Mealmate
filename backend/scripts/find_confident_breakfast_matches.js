const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

function norm(s) {
  return s.toLowerCase()
    .replace(/^\.\s*/, '')
    .replace(/\.(jpe?g|png|webp)(\.png)?$/i, '')
    .replace(/[-_&]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function findConfidentMatches() {
  const [recipes] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category = "Breakfast" ORDER BY id'
  );

  const files = fs.readdirSync('D:/breakfast');
  const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');
  const destDir = path.join(pubRoot, 'images', 'recipes', 'breakfast');

  // Classify each file by dietary type
  const classifiedFiles = files.map(f => {
    let dietary = 'Vegan';
    if (/chicken|turkey|salmon|fish|prawn|tuna|ham|sausage/i.test(f)) {
      dietary = 'Non-Vegetarian';
    } else if (/egg|frittata|omelette|shakshuka/i.test(f)) {
      dietary = 'Eggetarian';
    } else if (/cheese|paneer|curd|yogurt|milk|ricotta/i.test(f)) {
      dietary = 'Vegetarian';
    }
    return { file: f, dietary, norm: norm(f), ext: path.extname(f).toLowerCase() };
  });

  // Evaluate candidate pairings
  // Let's check which recipes already have working images on disk
  const existingValidIds = new Set();
  for (const r of recipes) {
    if (r.image_url) {
      const p = path.join(pubRoot, r.image_url.replace(/^\//, ''));
      if (fs.existsSync(p) && fs.statSync(p).size > 0) {
        existingValidIds.add(r.id);
      }
    }
  }

  console.log(`Recipes with existing valid images: ${existingValidIds.size}`);

  // Let's score all possible pairs where dietary types are compatible
  // Compatibility:
  // Recipe Vegan -> File Vegan only
  // Recipe Vegetarian -> File Vegetarian or Vegan
  // Recipe Eggetarian -> File Eggetarian only (or Vegetarian egg dish)
  // Recipe Non-Veg -> File Non-Veg only
  const pairs = [];

  for (const r of recipes) {
    const rNorm = norm(r.name);
    const rTokens = rNorm.split(' ').filter(t => t.length > 2);

    for (const f of classifiedFiles) {
      // Dietary check
      let dietMatch = false;
      if (r.dietary_type === 'Vegan' && f.dietary === 'Vegan') dietMatch = true;
      else if (r.dietary_type === 'Vegetarian' && (f.dietary === 'Vegetarian' || f.dietary === 'Vegan')) dietMatch = true;
      else if (r.dietary_type === 'Eggetarian' && f.dietary === 'Eggetarian') dietMatch = true;
      else if (r.dietary_type === 'Non-Vegetarian' && f.dietary === 'Non-Vegetarian') dietMatch = true;

      if (!dietMatch) continue;

      // Score matching tokens
      const fTokens = f.norm.split(' ').filter(t => t.length > 2);
      const overlap = rTokens.filter(t => fTokens.includes(t));

      // Culinary dish type equivalents
      let dishEquiv = 0;
      if (/pudding/i.test(rNorm) && /pudding/i.test(f.norm)) dishEquiv += 3;
      if (/porridge/i.test(rNorm) && /porridge/i.test(f.norm)) dishEquiv += 3;
      if (/pancake/i.test(rNorm) && /pancake/i.test(f.norm)) dishEquiv += 3;
      if (/waffle/i.test(rNorm) && /pancake/i.test(f.norm)) dishEquiv += 1;
      if (/cheela/i.test(rNorm) && /crepe/i.test(f.norm)) dishEquiv += 3;
      if (/omelette/i.test(rNorm) && /omelette/i.test(f.norm)) dishEquiv += 3;
      if (/frittata/i.test(rNorm) && /frittata/i.test(f.norm)) dishEquiv += 3;
      if (/scramble/i.test(rNorm) && /scramble/i.test(f.norm)) dishEquiv += 3;
      if (/toast/i.test(rNorm) && /toast/i.test(f.norm)) dishEquiv += 3;
      if (/wrap/i.test(rNorm) && /wrap|burrito/i.test(f.norm)) dishEquiv += 3;
      if (/muffin/i.test(rNorm) && /muffin/i.test(f.norm)) dishEquiv += 3;
      if (/bowl/i.test(rNorm) && /bowl/i.test(f.norm)) dishEquiv += 2;
      if (/paratha/i.test(rNorm) && /paratha/i.test(f.norm)) dishEquiv += 3;
      if (/sausage/i.test(rNorm) && /sausage/i.test(f.norm)) dishEquiv += 3;

      const score = (overlap.length * 2) + dishEquiv;

      if (score >= 3) {
        pairs.push({
          recipeId: r.id,
          recipeName: r.name,
          dietary: r.dietary_type,
          hasExistingImage: existingValidIds.has(r.id),
          existingImageUrl: r.image_url,
          file: f.file,
          fileDietary: f.dietary,
          score,
          overlap,
          dishEquiv
        });
      }
    }
  }

  pairs.sort((a, b) => b.score - a.score);
  fs.writeFileSync('D:/MealMate/backend/scripts/scored_breakfast_pairs.json', JSON.stringify(pairs, null, 2));

  console.log(`Found ${pairs.length} compatible pairs with score >= 3.`);
  console.log('Top 25 scored pairs:');
  pairs.slice(0, 25).forEach(p => {
    console.log(`[${p.recipeId}] ${p.recipeName} (${p.dietary}) <===> ${p.file} (score: ${p.score}, overlap: ${p.overlap.join(',')}, existing: ${p.hasExistingImage})`);
  });

  await pool.end();
}

findConfidentMatches().catch(console.error);
