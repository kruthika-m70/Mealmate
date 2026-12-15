const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { pool } = require('./config/db');

const SOURCE_DIR = 'C:\\Users\\KRUTHIKA M\\OneDrive\\文档';
const DEST_DIR = path.join(__dirname, '..', 'frontend', 'public', 'images', 'recipes', 'snacks');

// Definitive mapping from Recipe ID to file
// We test both exact normalized match and known naming differences
const MANUAL_MAPPINGS = {
  // ID: filename in source or dest
  19: { file: 'fruit-salad.jpg', location: 'dest', reason: 'Existing working destination image' },
  20: { file: 'Sprout-Salad.jpg', location: 'dest', reason: 'Existing working destination image' },
  21: { file: 'roasted-chana.jpg', location: 'dest', reason: 'Existing working destination image' },
  22: { file: 'mixed-nuts.jpg', location: 'dest', reason: 'Existing working destination image' },
  23: { file: 'yogurt-with-fruit.jpg', location: 'source', reason: 'Matched "Yogurt with Fruits"' },
  24: { file: 'boiled-egg-chart.jpg', location: 'dest', reason: 'Existing working destination image' },
  217: { file: 'apple-peanut-bites.jpg', location: 'source', reason: 'Matched "Apple Peanut Butter Bites"' },
  218: { file: 'cucumber-hummus-sticks.png', location: 'source', reason: 'Matched "Cucumber Hummus Sticks"' },
  219: { file: 'Banana -Oat -Energy-balls.jpg', location: 'source', reason: 'Matched "Banana Oat Energy Balls"' },
  220: { file: 'masala-corn-sweet-corn.jpg', location: 'source', reason: 'Matched "Masala Sweet Corn"' },
  221: { file: 'carrot-cucumber-salad.jpg', location: 'source', reason: 'Matched "Carrot Cucumber Salad"' },
  222: { file: 'roasted-pumpkin-seeds.jpg', location: 'source', reason: 'Matched "Roasted Pumpkin Seeds"' },
  223: { file: 'greek-yogurt-berry-bowl.png', location: 'source', reason: 'Matched "Greek Yogurt Berry Bowl"' },
  224: { file: 'Spiced -Roasted -Makhana.jpg', location: 'source', reason: 'Matched "Spiced Roasted Makhana"' },
  225: { file: 'Boiled -Chana -Chaat.jpg', location: 'source', reason: 'Matched "Boiled Chana Chaat"' },
  226: { file: 'Avocado -Whole -Wheat -Toast.jpg', location: 'source', reason: 'Matched "Avocado Whole Wheat Toast"' },
  227: { file: 'moongdal-salad.jpg', location: 'source', reason: 'Matched "Sprouted Moong Salad"' },
  228: { file: 'Sweet-Potato-Chaat.jpg', location: 'source', reason: 'Matched "Sweet Potato Chaat"' },
  230: { file: 'Baked -Vegetable -Cutlets.jpg', location: 'source', reason: 'Matched "Baked Vegetable Cutlets"' },
  232: { file: 'basen-veg-pancake.png', location: 'source', reason: 'Matched "Besan Vegetable Pancakes"' },
  233: { file: 'Date -Almond -Snack -Balls.jpg', location: 'source', reason: 'Matched "Date Almond Snack Balls"' },
  234: { file: 'tomato-cucumber-bruschetta.png', location: 'source', reason: 'Matched "Tomato Cucumber Bruschetta"' },
  235: { file: 'Steamed -Corn -Peas -Chaat.jpg', location: 'source', reason: 'Matched "Steamed Corn Peas Chaat"' },
  236: { file: 'egg-vegetable-muffins.jpg', location: 'source', reason: 'Matched "Egg Vegetable Muffins"' },
  237: { file: 'Steamed- Vegetable -Dhokla.jpg', location: 'source', reason: 'Matched "Steamed Vegetable Dhokla"' },
  238: { file: 'Ragi-Banana-Pancakes.jpg', location: 'source', reason: 'Matched "Ragi Banana Mini Pancakes"' },
  239: { file: 'cucumber-mint-yoghurt-dip.jpg', location: 'source', reason: 'Matched "Mint Yogurt Cucumber Dip"' },
  240: { file: 'Baked -Cinnamon -Apple.jpg', location: 'source', reason: 'Matched "Baked Cinnamon Apple"' },
  241: { file: 'tofu-vegetable-lettuce-cups.jpg', location: 'source', reason: 'Matched "Tofu Vegetable Lettuce Cups"' },
  242: { file: 'Roasted -Spiced -Chickpeas.jpeg', location: 'source', reason: 'Matched "Roasted Spiced Chickpeas"' },
  244: { file: 'Corn-Spinach-Pancakes.jpg', location: 'source', reason: 'Matched "Spinach Corn Mini Pancakes"' },
  246: { file: 'Baked -Beetroot -Chips.png', location: 'source', reason: 'Matched "Baked Beetroot Chips"' },
  247: { file: 'cucumber-hummus-bites.png', location: 'source', reason: 'Matched "Cucumber Hummus Bites"' },
  248: { file: 'Baked -Sweet -Potato -Wedges.jpg', location: 'source', reason: 'Matched "Baked Sweet Potato Wedges"' },
  249: { file: 'Steamed -Corn -Chaat.jpg', location: 'source', reason: 'Matched "Steamed Corn Chaat"' },
  250: { file: 'Green -Moong -Sprout -Tikki.jpg', location: 'source', reason: 'Matched "Green Moong Sprout Tikki"' },
  251: { file: 'apple-ricecake.png', location: 'source', reason: 'Matched "Apple Cinnamon Rice Cakes"' },
  252: { file: 'carrot-cucumber-yogurt-dip.jpg', location: 'source', reason: 'Matched "Carrot Cucumber Yogurt Dip"' },
  253: { file: 'spicy-masala-makhana.jpg', location: 'source', reason: 'Matched "Roasted Makhana Masala"' },
  255: { file: 'tomato-avocado-toast.jpg', location: 'source', reason: 'Matched "Tomato Avocado Toast Bites"' },
  256: { file: 'Steamed -Vegetable -Rice -Balls.jpg', location: 'source', reason: 'Matched "Steamed Vegetable Rice Balls"' },
  258: { file: 'Baked -Chickpea -Crunch.jpg', location: 'source', reason: 'Matched "Baked Chickpea Crunch"' },
  260: { file: 'Paneer -Cucumber -Skewers.jpg', location: 'source', reason: 'Matched "Paneer Cucumber Skewers"' },
  261: { file: 'Savory-Oats -Vegetable -Cups.jpeg', location: 'source', reason: 'Matched "Savory Oats Vegetable Cups"' },
  262: { file: 'pumpkin-seed-trail-mix.jpg', location: 'source', reason: 'Matched "Roasted Pumpkin Seeds Trail Mix"' },
  263: { file: 'Lentil -Cucumber -Salad -Cups.jpeg', location: 'source', reason: 'Matched "Lentil Cucumber Salad Cups"' },
};

async function verifyMapping() {
  const [recipes] = await pool.query(
    `SELECT id, name, category, image_url
     FROM recipes
     WHERE category = 'Snacks' AND is_active = 1
     ORDER BY id ASC`
  );

  console.log(`Total active Snacks recipes in MySQL: ${recipes.length}`);

  let matchedCount = 0;
  let missingCount = 0;
  const missingList = [];
  const matchedList = [];

  for (const r of recipes) {
    const mapping = MANUAL_MAPPINGS[r.id];
    if (mapping) {
      matchedCount++;
      const srcPath = mapping.location === 'source' ? path.join(SOURCE_DIR, mapping.file) : path.join(DEST_DIR, mapping.file);
      const exists = fs.existsSync(srcPath);
      matchedList.push({
        id: r.id,
        name: r.name,
        file: mapping.file,
        location: mapping.location,
        srcPath,
        exists,
        targetUrl: `/images/recipes/snacks/${mapping.file}`,
      });
    } else {
      missingCount++;
      missingList.push(r);
    }
  }

  console.log(`\nMatched: ${matchedCount}`);
  console.log(`Missing / Unmatched: ${missingCount}\n`);

  console.log('--- Matched Recipes ---');
  matchedList.forEach(m => {
    console.log(`ID ${m.id.toString().padEnd(3)}: "${m.name.padEnd(32)}" -> ${m.file} (File exists: ${m.exists ? 'YES' : 'NO'})`);
  });

  console.log('\n--- Missing / Unmatched Recipes ---');
  missingList.forEach(m => {
    console.log(`ID ${m.id.toString().padEnd(3)}: "${m.name.padEnd(32)}" (current: "${m.image_url}")`);
  });

  // Verify all source files accounted for
  const sourceFiles = fs.readdirSync(SOURCE_DIR).filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f));
  const usedSourceFiles = new Set(matchedList.filter(m => m.location === 'source').map(m => m.file));
  // also check if any source files are duplicates of dest
  const unusedSourceFiles = sourceFiles.filter(f => !usedSourceFiles.has(f));
  console.log(`\nSource files in Documents: ${sourceFiles.length}`);
  console.log(`Used source files: ${usedSourceFiles.size}`);
  console.log(`Unused source files in Documents: ${unusedSourceFiles.length}`);
  unusedSourceFiles.forEach(f => console.log('   - ' + f));

  await pool.end();
}

verifyMapping().catch(err => {
  console.error(err);
  process.exit(1);
});
