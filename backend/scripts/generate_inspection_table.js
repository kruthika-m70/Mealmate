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
    .replace(/[-_&]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(str) {
  return normalizeStrict(str).split(' ').filter(Boolean);
}

// 58 curated dietary-safe semantic matches for the expansion set
const semanticMap = {
  324: 'Broccoli Paneer Baked Rice.jpg',
  325: 'Palak Corn Cheese Rice Bowl.jpg',
  326: 'Mushroom Peas Whole Wheat Casserole.jpg',
  327: 'Vegetable Cheese Millet Patties with Curry.jpg',
  328: 'Paneer Lentil Whole Wheat Bowl.jpg',
  329: 'Lentil Sweet Potato Rice Bowl.jpg',
  330: 'Crispy Baked Okra Chips.jpg',
  331: 'mushroom n pea risotto.jpg',
  332: 'Stuffed Eggplant with Lentil Filling.jpg',
  333: 'Chickpea Sweet Potato Coconut Stew.jpg',
  334: 'Vegetable Paneer Coconut Stew.jpg',
  335: 'mushroom paneer pulao.jpg',
  336: 'Black Bean Quinoa Stuffed Zucchini.jpg',
  337: 'veg millet curd rice.jpg',
  338: 'Vegetable Red Lentil Curry with Quinoa.jpg',
  339: 'Baked Spinach Cheese Croquettes.png',
  340: 'Paneer Spinach Millet Casserole.jpg',
  341: 'Chickpea Spinach Millet Pilaf.jpg',
  342: 'Vegetable Halloumi Grain Bowl.jpg',
  343: 'Mushroom Peas Yogurt Curry.jpg',
  344: 'Vegetable Cottage Cheese Stuffed Zucchini.jpg',
  345: 'Vegan Lentil Stuffed Bell Peppers.jpg',
  346: 'veg  cheese wrap.jpg',
  347: 'Vegetable Buckwheat Noodle Stir Fry.jpg',
  348: 'Vegan Beetroot Lentil Patties.jpg',
  349: 'Roasted Pumpkin Chickpea Salad.jpg',
  350: 'Tofu Broccoli Brown Rice Bowl.jpg',
  351: 'Vegan Pumpkin Chickpea Curry.jpg',
  352: 'Quinoa Black Bean Vegetable Bowl.jpg',
  353: 'Tofu Coconut Vegetable Stew.jpg',
  354: 'Edamame Vegetable Quinoa Salad.jpg',
  355: 'Vegan Cauliflower Peas Pulao.jpg',
  356: 'Red Kidney Bean Millet Casserole.jpg',
  357: 'Lentil Mushroom Shepherd\'s Pie.jpg',
  358: 'Black Bean Sweet Potato Wrap.jpg',
  359: 'Coconut Chickpea Millet Curry.jpg',
  360: 'Tempeh Brown Rice Vegetable Bowl.jpg',
  361: 'Roasted Cauliflower Tahini Bowl.jpg',
  362: 'Mediterranean Lentil Rice Bowl.jpg',
  363: 'Tofu Vegetable Buckwheat Noodles.jpg',
  364: 'Masala Egg Curry with Brown Rice.jpg',
  365: 'Egg Shakshuka with Whole Wheat Pita.jpg',
  366: 'Masala Egg Millet Pulao.jpg',
  367: 'Egg Fried Brown Rice with Vegetables.jpg',
  368: 'Broccoli Egg Brown Rice Bowl.jpg',
  369: 'Tomato Egg Curry with Millet.jpg',
  370: 'Vegetable Eggplant Frittata.jpg',
  371: 'chicken  lentil stew.jpg',
  372: 'Grilled Chicken Quinoa Lunch Bowl.jpg',
  373: 'Chicken Mushroom Brown Rice Casserole.webp',
  374: 'chicken sweet corn brown rice bowl.jpg',
  375: 'Fish Brown Rice Vegetable Plate.jpg',
  376: 'Fish Tomato Vegetable Stew.jpg',
  377: 'Fish Coconut Curry with Red Rice.jpg',
  378: 'Chicken and Vegetable Millet Casserole.jpg',
  379: 'Chicken Broccoli Millet Bowl.jpg',
  380: 'Baked Fish with Sweet Potato Mash.jpg',
  381: 'Baked Chicken Sesame Strips.jpg',
  382: 'Prawn Coconut Vegetable Curry.jpg'
};

async function generateInspection() {
  const slDir = 'D:/sl';
  const destDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');

  const destExists = fs.existsSync(destDir);
  const destFiles = destExists ? fs.readdirSync(destDir) : [];

  const slFiles = fs.readdirSync(slDir);
  const slByExt = {};
  slFiles.forEach(f => {
    const ext = path.extname(f).toLowerCase();
    slByExt[ext] = (slByExt[ext] || 0) + 1;
  });

  const [recipes] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category = "Lunch" ORDER BY id'
  );

  const slNormList = slFiles.map(f => ({
    file: f,
    norm: normalizeStrict(f),
    tokens: tokenize(f),
    tokenSet: new Set(tokenize(f)),
    ext: path.extname(f).toLowerCase()
  }));

  const table = [];
  const matchedSlFiles = new Set();

  for (const r of recipes) {
    const rNorm = normalizeStrict(r.name);
    const rTokens = tokenize(r.name);
    const rTokenSet = new Set(rTokens);

    let matchType = 'No Direct Match in D:\\sl';
    let matchedFile = '-';

    // 1. Exact match
    const exact = slNormList.find(f => f.norm === rNorm);
    if (exact) {
      matchType = 'Exact Match';
      matchedFile = exact.file;
    } else {
      // 2. Permutation match
      const perm = slNormList.find(f => f.tokens.length === rTokens.length && f.tokens.every(t => rTokenSet.has(t)));
      if (perm) {
        matchType = 'Permutation Match';
        matchedFile = perm.file;
      } else {
        // 3. Superset / fluff match
        const fluffWords = new Set(['baked', 'with', 'and', 'bowl', 'plate', 'fresh', 'homemade', 'healthy', 'style']);
        const fluff = slNormList.find(f => {
          const diff1 = f.tokens.filter(t => !rTokenSet.has(t));
          const diff2 = rTokens.filter(t => !f.tokenSet.has(t));
          return diff1.every(t => fluffWords.has(t)) && diff2.length === 0;
        });
        if (fluff) {
          matchType = 'Fluff/Superset Match';
          matchedFile = fluff.file;
        } else if (semanticMap[r.id]) {
          matchType = 'Semantic / Ingredient Match';
          matchedFile = semanticMap[r.id];
        }
      }
    }

    if (matchedFile !== '-') {
      matchedSlFiles.add(matchedFile);
    }

    const curImg = r.image_url || 'NULL';
    const curBase = path.basename(curImg);
    const existsInDest = fs.existsSync(path.join(destDir, curBase));

    table.push({
      id: r.id,
      name: r.name,
      dietary: r.dietary_type,
      matchedFile,
      matchType,
      existingImageUrl: curImg,
      existsInDest: existsInDest ? 'Yes' : 'No'
    });
  }

  const unmatchedSlFiles = slFiles.filter(f => !matchedSlFiles.has(f));

  const stats = {
    totalSlFiles: slFiles.length,
    slExtensionBreakdown: slByExt,
    totalLunchRecipes: recipes.length,
    exactMatches: table.filter(t => t.matchType === 'Exact Match').length,
    permutationMatches: table.filter(t => t.matchType === 'Permutation Match').length,
    fluffMatches: table.filter(t => t.matchType === 'Fluff/Superset Match').length,
    semanticMatches: table.filter(t => t.matchType === 'Semantic / Ingredient Match').length,
    noDirectMatch: table.filter(t => t.matchType === 'No Direct Match in D:\\sl').length,
    matchedSlFilesCount: matchedSlFiles.size,
    unmatchedSlFilesCount: unmatchedSlFiles.length,
    destinationDirExists: destExists,
    destinationFilesCount: destFiles.length,
    table,
    unmatchedSlFiles
  };

  fs.writeFileSync('d:/MealMate/backend/scripts/inspection_table_data.json', JSON.stringify(stats, null, 2));
  console.log('Inspection data generated successfully.');
  console.log(`- Total Lunch Recipes: ${stats.totalLunchRecipes}`);
  console.log(`- Exact: ${stats.exactMatches}`);
  console.log(`- Permutation: ${stats.permutationMatches}`);
  console.log(`- Fluff: ${stats.fluffMatches}`);
  console.log(`- Semantic/Ingredient: ${stats.semanticMatches}`);
  console.log(`- No Direct Match in D:\\sl (Original recipes with existing images): ${stats.noDirectMatch}`);
  console.log(`- Destination folder exists: ${stats.destinationDirExists} (${stats.destinationFilesCount} files)`);

  await pool.end();
}

generateInspection().catch(console.error);
