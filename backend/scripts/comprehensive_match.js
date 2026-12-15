/**
 * Full comprehensive scan:
 * 1. Read all 235 D:/sl files
 * 2. Read all 128 Lunch recipes from MySQL
 * 3. For the 66 original recipes (IDs 7-147) still on old name-based paths,
 *    try to find exact/permutation/fluff matches in D:/sl
 * 4. For already-processed expansion (IDs 324-382) with recipe_ID paths, skip
 * 5. Report all matches, ambiguous, unmatched
 */
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

function norm(s) {
  return s
    .toLowerCase()
    .replace(/^\.\s*/, '')
    .replace(/\.(jpe?g|png|webp)(\.png)?$/i, '')
    .replace(/[-_&]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\d+$/, '')          // strip trailing numbers
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(s) { return norm(s).split(' ').filter(Boolean); }

async function run() {
  const slDir = 'D:/sl';
  const slFiles = fs.readdirSync(slDir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  const slList = slFiles.map(f => ({
    file: f,
    n: norm(f),
    tokens: new Set(tokenize(f)),
    ext: path.extname(f).toLowerCase()
  }));

  const [recipes] = await pool.query(
    'SELECT id, name, dietary_type, image_url FROM recipes WHERE category = "Lunch" ORDER BY id'
  );

  const destDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');
  const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');

  // Separate: already on recipe_ID path vs old name-based path
  const alreadyStandardised = [];
  const needsCheck = [];

  for (const r of recipes) {
    const recipeIdPattern = /^\/images\/recipes\/lunch\/recipe_\d+\.(jpe?g|png|webp)$/i;
    if (r.image_url && recipeIdPattern.test(r.image_url)) {
      // Already standardised - verify disk
      const diskPath = path.join(pubRoot, r.image_url.replace(/^\//, ''));
      alreadyStandardised.push({ ...r, diskOk: fs.existsSync(diskPath) && fs.statSync(diskPath).size > 0 });
    } else {
      // Old name-based path - check disk and try to find sl match
      const diskPath = r.image_url ? path.join(pubRoot, r.image_url.replace(/^\//, '')) : null;
      const diskOk = diskPath && fs.existsSync(diskPath) && fs.statSync(diskPath).size > 0;
      needsCheck.push({ ...r, diskOk });
    }
  }

  console.log('Already standardised (recipe_ID paths):', alreadyStandardised.length);
  console.log('  - disk OK:', alreadyStandardised.filter(r => r.diskOk).length);
  console.log('Old name-based paths:', needsCheck.length);
  console.log('  - disk OK:', needsCheck.filter(r => r.diskOk).length);
  console.log('  - disk MISSING:', needsCheck.filter(r => !r.diskOk).length);

  // Try to find D:/sl matches for old-path recipes
  const fluffWords = new Set(['baked','with','and','bowl','plate','fresh','homemade','healthy','style','grilled','steamed']);
  const matchResults = [];
  const usedSlFiles = new Set();

  for (const r of needsCheck) {
    const rNorm = norm(r.name);
    const rTokens = tokenize(r.name);
    const rTokenSet = new Set(rTokens);

    let bestFile = null, matchType = 'No Match in D:/sl';

    // 1. Exact
    const exact = slList.find(f => f.n === rNorm);
    if (exact) { bestFile = exact; matchType = 'Exact'; }

    // 2. Permutation
    if (!bestFile) {
      const perm = slList.find(f => {
        const ft = Array.from(f.tokens);
        return ft.length === rTokens.length && ft.every(t => rTokenSet.has(t));
      });
      if (perm) { bestFile = perm; matchType = 'Permutation'; }
    }

    // 3. Superset fluff
    if (!bestFile) {
      const fluff = slList.find(f => {
        const ft = Array.from(f.tokens);
        const extra = ft.filter(t => !rTokenSet.has(t));
        const missing = rTokens.filter(t => !f.tokens.has(t));
        return extra.every(t => fluffWords.has(t)) && missing.length === 0;
      });
      if (fluff) { bestFile = fluff; matchType = 'Fluff/Superset'; }
    }

    if (bestFile && !usedSlFiles.has(bestFile.file)) {
      usedSlFiles.add(bestFile.file);
      matchResults.push({
        id: r.id, name: r.name, dietary: r.dietary_type,
        currentUrl: r.image_url, diskOk: r.diskOk,
        slFile: bestFile.file, matchType,
        newDestFile: `recipe_${r.id}${bestFile.ext}`,
        newUrl: `/images/recipes/lunch/recipe_${r.id}${bestFile.ext}`
      });
    } else {
      matchResults.push({
        id: r.id, name: r.name, dietary: r.dietary_type,
        currentUrl: r.image_url, diskOk: r.diskOk,
        slFile: null, matchType: bestFile ? 'Already used by another recipe' : 'No Match in D:/sl',
        newDestFile: null, newUrl: null
      });
    }
  }

  const withSlMatch = matchResults.filter(r => r.slFile);
  const withoutSlMatch = matchResults.filter(r => !r.slFile);
  console.log('\nOld-path recipes with D:/sl match:', withSlMatch.length);
  console.log('Old-path recipes without D:/sl match:', withoutSlMatch.length);
  console.log('\nD:/sl matches found:');
  withSlMatch.forEach(r => console.log(`  [${r.id}] "${r.name}" <== "${r.slFile}" (${r.matchType})`));

  // Find truly unmatched sl files (not used by any expansion recipe either)
  const expansionUsed = new Set([
    'Broccoli Paneer Baked Rice.jpg','Palak Corn Cheese Rice Bowl.jpg','Mushroom Peas Whole Wheat Casserole.jpg',
    'Vegetable Cheese Millet Patties with Curry.jpg','Paneer Lentil Whole Wheat Bowl.jpg','Lentil Sweet Potato Rice Bowl.jpg',
    'Crispy Baked Okra Chips.jpg','mushroom n pea risotto.jpg','Stuffed Eggplant with Lentil Filling.jpg',
    'Chickpea Sweet Potato Coconut Stew.jpg','Vegetable Paneer Coconut Stew.jpg','mushroom paneer pulao.jpg',
    'Black Bean Quinoa Stuffed Zucchini.jpg','veg millet curd rice.jpg','Vegetable Red Lentil Curry with Quinoa.jpg',
    'Baked Spinach Cheese Croquettes.png','Paneer Spinach Millet Casserole.jpg','Chickpea Spinach Millet Pilaf.jpg',
    'Vegetable Halloumi Grain Bowl.jpg','Mushroom Peas Yogurt Curry.jpg','Vegetable Cottage Cheese Stuffed Zucchini.jpg',
    'Vegan Lentil Stuffed Bell Peppers.jpg','veg  cheese wrap.jpg','Vegetable Buckwheat Noodle Stir Fry.jpg',
    'Vegan Beetroot Lentil Patties.jpg','Roasted Pumpkin Chickpea Salad.jpg','Tofu Broccoli Brown Rice Bowl.jpg',
    'Vegan Pumpkin Chickpea Curry.jpg','Quinoa Black Bean Vegetable Bowl.jpg','Tofu Coconut Vegetable Stew.jpg',
    'Edamame Vegetable Quinoa Salad.jpg','Vegan Cauliflower Peas Pulao.jpg','Red Kidney Bean Millet Casserole.jpg',
    "Lentil Mushroom Shepherd's Pie.jpg",'Black Bean Sweet Potato Wrap.jpg','Coconut Chickpea Millet Curry.jpg',
    'Tempeh Brown Rice Vegetable Bowl.jpg','Roasted Cauliflower Tahini Bowl.jpg','Mediterranean Lentil Rice Bowl.jpg',
    'Tofu Vegetable Buckwheat Noodles.jpg','Masala Egg Curry with Brown Rice.jpg','Egg Shakshuka with Whole Wheat Pita.jpg',
    'Masala Egg Millet Pulao.jpg','Egg Fried Brown Rice with Vegetables.jpg','Broccoli Egg Brown Rice Bowl.jpg',
    'Tomato Egg Curry with Millet.jpg','Vegetable Eggplant Frittata.jpg','chicken  lentil stew.jpg',
    'Grilled Chicken Quinoa Lunch Bowl.jpg','Chicken Mushroom Brown Rice Casserole.webp','chicken sweet corn brown rice bowl.jpg',
    'Fish Brown Rice Vegetable Plate.jpg','Fish Tomato Vegetable Stew.jpg','Fish Coconut Curry with Red Rice.jpg',
    'Chicken and Vegetable Millet Casserole.jpg','Chicken Broccoli Millet Bowl.jpg','Baked Fish with Sweet Potato Mash.jpg',
    'Baked Chicken Sesame Strips.jpg','Prawn Coconut Vegetable Curry.jpg',
    // IDs 116, 122, 131
    'Fish Brown Rice Vegetable Plate.jpg','Paneer Stuffed Bell Pepper with Rice.jpg','Baked Chicken Vegetable Whole Wheat Pasta.webp'
  ]);

  const allUsed = new Set([...expansionUsed, ...usedSlFiles]);
  const unmatchedSl = slFiles.filter(f => !allUsed.has(f));
  console.log('\nUnmatched D:/sl files (not assigned to any lunch recipe):', unmatchedSl.length);
  console.log('Sample unmatched:', unmatchedSl.slice(0,10));

  fs.writeFileSync(path.join(__dirname, 'comprehensive_match_report.json'), JSON.stringify({
    alreadyStandardised,
    needsCheck: matchResults,
    withSlMatch,
    withoutSlMatch,
    unmatchedSl
  }, null, 2));

  await pool.end();
}
run().catch(console.error);
