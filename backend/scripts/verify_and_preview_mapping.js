const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

// The explicit mapping of all 58 missing lunch recipes
const mapping = {
  // --- Vegetarian (24 recipes: 324-348, except already matched) ---
  324: 'Broccoli Paneer Baked Rice.jpg',                // Paneer Tikka Masala Rice Bowl
  325: 'Palak Corn Cheese Rice Bowl.jpg',               // Palak Corn Brown Rice Pulao
  326: 'Mushroom Peas Whole Wheat Casserole.jpg',       // Methi Matar Malai with Phulka
  327: 'Vegetable Cheese Millet Patties with Curry.jpg',// Punjabi Kadhi Pakora with Steamed Rice
  328: 'Paneer Lentil Whole Wheat Bowl.jpg',            // Dal Makhani with Jeera Rice
  329: 'Lentil Sweet Potato Rice Bowl.jpg',             // Kashmiri Dum Aloo with Roti
  330: 'Crispy Baked Okra Chips.jpg',                   // Bhindi Do Pyaza with Multigrain Roti
  331: 'mushroom n pea risotto.jpg',                    // Aloo Gobi Matar with Whole Wheat Roti
  332: 'Stuffed Eggplant with Lentil Filling.jpg',       // Baingan Bharta with Bajra Roti
  333: 'Chickpea Sweet Potato Coconut Stew.jpg',        // Lauki Chana Dal with Steamed Rice
  334: 'Vegetable Paneer Coconut Stew.jpg',             // Vegetable Kolhapuri with Chapati
  335: 'mushroom paneer pulao.jpg',                     // Kadhai Paneer with Tandoori Roti
  336: 'Black Bean Quinoa Stuffed Zucchini.jpg',        // Rajma Masala Bowl with Cucumber Salad
  337: 'veg millet curd rice.jpg',                      // Gujarati Kadhi with Khichdi
  338: 'Vegetable Red Lentil Curry with Quinoa.jpg',    // Rajasthani Gatta Curry with Rice
  339: 'Baked Spinach Cheese Croquettes.png',           // Sarson Ka Saag with Makki Roti
  340: 'Paneer Spinach Millet Casserole.jpg',           // Sindhi Sai Bhaji with Steamed Rice
  341: 'Chickpea Spinach Millet Pilaf.jpg',             // Chana Saag Curry with Brown Rice
  342: 'Vegetable Halloumi Grain Bowl.jpg',             // Vegetable Biryani with Mint Raita
  343: 'Mushroom Peas Yogurt Curry.jpg',                // Mor Kuzhambu with Red Rice
  344: 'Vegetable Cottage Cheese Stuffed Zucchini.jpg', // Avial with Brown Rice
  345: 'Vegan Lentil Stuffed Bell Peppers.jpg',         // Kootu Curry with Steamed Rice
  346: 'veg  cheese wrap.jpg',                          // Paneer Bhurji Wrap with Salad
  347: 'Vegetable Buckwheat Noodle Stir Fry.jpg',       // Vegetable Jalfrezi with Quinoa
  348: 'Vegan Beetroot Lentil Patties.jpg',             // Beetroot Paneer Curry with Roti

  // --- Vegan (14 recipes: 349-363, except 361) ---
  349: 'Roasted Pumpkin Chickpea Salad.jpg',            // Spiced Chickpea Quinoa Salad Bowl
  350: 'Tofu Broccoli Brown Rice Bowl.jpg',             // Tofu Broccoli Brown Rice Stir-Fry
  351: 'Vegan Pumpkin Chickpea Curry.jpg',              // Yellow Pumpkin Sambar with Red Rice
  352: 'Quinoa Black Bean Vegetable Bowl.jpg',          // Black Bean Burrito Bowl with Guacamole
  353: 'Tofu Coconut Vegetable Stew.jpg',               // Thai Green Vegetable Curry with Jasmine Rice
  354: 'Edamame Vegetable Quinoa Salad.jpg',            // Lemon Coriander Quinoa Bowl
  355: 'Vegan Cauliflower Peas Pulao.jpg',              // Vegetable Dalia Pulao
  356: 'Red Kidney Bean Millet Casserole.jpg',          // Red Kidney Bean Lentil Bowl
  357: 'Lentil Mushroom Shepherd\'s Pie.jpg',           // Lentil Vegetable Shepherd's Pie
  358: 'Black Bean Sweet Potato Wrap.jpg',              // Sweet Potato Black Bean Skillet
  359: 'Coconut Chickpea Millet Curry.jpg',             // Chickpea Spinach Coconut Curry
  360: 'Tempeh Brown Rice Vegetable Bowl.jpg',          // Soya Chunk Peas Curry with Brown Rice
  362: 'Mediterranean Lentil Rice Bowl.jpg',            // Mediterranean Falafel Grain Bowl
  363: 'Tofu Vegetable Buckwheat Noodles.jpg',          // Zucchini Mushroom Whole Wheat Pasta

  // --- Eggetarian (7 recipes: 364-370) ---
  364: 'Masala Egg Curry with Brown Rice.jpg',          // Egg Curry with Steamed Basmati Rice
  365: 'Egg Shakshuka with Whole Wheat Pita.jpg',       // Egg Pepper Fry with Paratha
  366: 'Masala Egg Millet Pulao.jpg',                   // Boiled Egg Biryani with Onion Raita
  367: 'Egg Fried Brown Rice with Vegetables.jpg',      // Egg Spinach Fried Rice
  368: 'Broccoli Egg Brown Rice Bowl.jpg',              // Scrambled Egg Quinoa Bowl
  369: 'Tomato Egg Curry with Millet.jpg',              // Chettinad Egg Masala with Chapati
  370: 'Vegetable Eggplant Frittata.jpg',               // Spanish Potato Egg Frittata

  // --- Non-Vegetarian (12 recipes: 371-382) ---
  371: 'chicken  lentil stew.jpg',                      // Chicken Keema Matar with Phulka
  372: 'Grilled Chicken Quinoa Lunch Bowl.jpg',         // Grilled Chicken Salad Bowl
  373: 'Chicken Mushroom Brown Rice Casserole.webp',    // Lemon Herb Grilled Chicken with Brown Rice
  374: 'chicken sweet corn brown rice bowl.jpg',        // Chicken Tikka Rice Bowl with Mint Yogurt
  375: 'Fish Brown Rice Vegetable Plate.jpg',           // Fish Curry with Brown Rice
  376: 'Fish Tomato Vegetable Stew.jpg',                // Bengali Macher Jhol with Steamed Rice
  377: 'Fish Coconut Curry with Red Rice.jpg',          // Malabar Fish Curry with Red Rice
  378: 'Chicken and Vegetable Millet Casserole.jpg',     // Chicken Korma with Whole Wheat Naan
  379: 'Chicken Broccoli Millet Bowl.jpg',              // Chicken Stir-Fry with Broccoli and Bell Peppers
  380: 'Baked Fish with Sweet Potato Mash.jpg',         // Tawa Fish Fry with Cucumber Koshimbir
  381: 'Baked Chicken Sesame Strips.jpg',               // Chicken Pepper Sukka with Chapati
  382: 'Prawn Coconut Vegetable Curry.jpg'              // Prawn Moilee with Steamed Rice
};

async function verify() {
  const [recipes] = await pool.query('SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category = "Lunch" ORDER BY id');
  const slDir = 'D:/sl';
  const slFiles = fs.readdirSync(slDir);
  const slSet = new Set(slFiles);

  const recipeMap = new Map(recipes.map(r => [r.id, r]));
  const usedImages = new Set();
  let errors = 0;

  console.log(`Verifying mappings for all ${Object.keys(mapping).length} missing recipes...\n`);

  for (const [idStr, filename] of Object.entries(mapping)) {
    const id = parseInt(idStr, 10);
    const recipe = recipeMap.get(id);

    if (!recipe) {
      console.error(`ERROR: Recipe ID ${id} not found in DB!`);
      errors++;
      continue;
    }

    if (!slSet.has(filename)) {
      console.error(`ERROR: File "${filename}" NOT FOUND in ${slDir}!`);
      errors++;
      continue;
    }

    if (usedImages.has(filename)) {
      console.error(`ERROR: Duplicate assignment! "${filename}" already used.`);
      errors++;
      continue;
    }
    usedImages.add(filename);

    // Dietary safety check
    const isNonVegFile = /\b(chicken|fish|prawn|turkey|salmon|meat)\b/i.test(filename);
    const isEggFile = /\beggs?\b/i.test(filename) && !/eggplant/i.test(filename);
    const isDairyFile = /\b(paneer|cheese|yogurt|curd|milk|butter|ghee|ricotta|feta|halloumi|cream)\b/i.test(filename);

    if (recipe.dietary_type === 'Vegan' && (isNonVegFile || isEggFile || isDairyFile)) {
      console.error(`DIETARY VIOLATION: Vegan recipe [${id}] "${recipe.name}" assigned non-vegan file "${filename}"`);
      errors++;
    } else if (recipe.dietary_type === 'Vegetarian' && (isNonVegFile || isEggFile)) {
      console.error(`DIETARY VIOLATION: Vegetarian recipe [${id}] "${recipe.name}" assigned non-veg/egg file "${filename}"`);
      errors++;
    } else if (recipe.dietary_type === 'Eggetarian' && isNonVegFile) {
      console.error(`DIETARY VIOLATION: Eggetarian recipe [${id}] "${recipe.name}" assigned meat/fish file "${filename}"`);
      errors++;
    } else if (recipe.dietary_type === 'Non-Vegetarian' && !isNonVegFile) {
      console.warn(`WARNING: Non-veg recipe [${id}] "${recipe.name}" assigned non-meat file "${filename}"`);
    }

    console.log(`[OK] ID ${id} "${recipe.name}" [${recipe.dietary_type}] => "${filename}"`);
  }

  console.log(`\nVerification finished with ${errors} errors.`);
  console.log(`Total unique files assigned: ${usedImages.size}`);
  await pool.end();
}

verify().catch(console.error);
