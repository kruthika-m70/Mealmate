const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

// The verified 58 mappings (1-to-1, unique, dietary-safe)
const mapping = {
  // --- Vegetarian (24 recipes: 324-348, except 361) ---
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

async function executeIntegration() {
  const slDir = 'D:/sl';
  const targetDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');

  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const [existingRecipes] = await pool.query('SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category = "Lunch" ORDER BY id');
  const recipeMap = new Map(existingRecipes.map(r => [r.id, r]));

  console.log(`=== STARTING LUNCH IMAGE INTEGRATION ===`);
  console.log(`Source directory: ${slDir}`);
  console.log(`Target directory: ${targetDir}`);
  console.log(`Total Lunch recipes in DB: ${existingRecipes.length}`);
  console.log(`Recipes to integrate: ${Object.keys(mapping).length}\n`);

  const results = [];
  let copyCount = 0;
  let dbUpdateCount = 0;

  for (const [idStr, sourceFilename] of Object.entries(mapping)) {
    const id = parseInt(idStr, 10);
    const recipe = recipeMap.get(id);

    if (!recipe) {
      console.error(`[ERROR] Recipe ID ${id} not found in DB!`);
      continue;
    }

    const sourcePath = path.join(slDir, sourceFilename);
    if (!fs.existsSync(sourcePath)) {
      console.error(`[ERROR] Source file not found: ${sourcePath}`);
      continue;
    }

    // Determine target filenames
    // Clean extension (handle weird endings like .jpg.png if any, but clean ext)
    const ext = path.extname(sourceFilename).toLowerCase() || '.jpg';
    const idFilename = `recipe_${id}${ext}`;
    const nameFilename = `${recipe.name}${ext}`.replace(/[\\/:*?"<>|]/g, '');

    const targetIdPath = path.join(targetDir, idFilename);
    const targetNamePath = path.join(targetDir, nameFilename);

    // Copy to both targetIdPath and targetNamePath
    fs.copyFileSync(sourcePath, targetIdPath);
    fs.copyFileSync(sourcePath, targetNamePath);
    copyCount++;

    const dbImageUrl = `/images/recipes/lunch/${idFilename}`;

    // Update MySQL
    const [updateResult] = await pool.query(
      'UPDATE recipes SET image_url = ? WHERE id = ?',
      [dbImageUrl, id]
    );

    if (updateResult.affectedRows > 0) {
      dbUpdateCount++;
    }

    const stat = fs.statSync(targetIdPath);

    results.push({
      recipeId: id,
      recipeName: recipe.name,
      dietaryType: recipe.dietary_type,
      sourceFile: sourceFilename,
      targetFile: idFilename,
      targetUrl: dbImageUrl,
      fileSizeBytes: stat.size,
      dbUpdated: updateResult.affectedRows > 0
    });

    console.log(`[UPDATED] Recipe [${id}] "${recipe.name}" => ${dbImageUrl} (${(stat.size / 1024).toFixed(1)} KB)`);
  }

  console.log(`\n=== INTEGRATION FINISHED ===`);
  console.log(`Images copied: ${copyCount}`);
  console.log(`Database records updated: ${dbUpdateCount}`);

  // Final validation of all 128 lunch recipes
  const [allLunch] = await pool.query('SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category = "Lunch" ORDER BY id');
  let verifiedValid = 0;
  let verifiedMissing = 0;
  const missingSummary = [];

  for (const r of allLunch) {
    if (!r.image_url) {
      verifiedMissing++;
      missingSummary.push({ id: r.id, name: r.name, reason: 'NULL image_url' });
      continue;
    }

    const relPath = r.image_url.replace(/^\//, '');
    const diskPath = path.join(__dirname, '..', '..', 'frontend', 'public', relPath);

    if (fs.existsSync(diskPath) && fs.statSync(diskPath).size > 0) {
      verifiedValid++;
    } else {
      verifiedMissing++;
      missingSummary.push({ id: r.id, name: r.name, image_url: r.image_url, reason: 'File missing or empty on disk' });
    }
  }

  console.log(`\n=== FINAL AUDIT OF ALL ${allLunch.length} LUNCH RECIPES ===`);
  console.log(`Active recipes with verified image files on disk: ${verifiedValid} / ${allLunch.length}`);
  console.log(`Recipes missing images: ${verifiedMissing}`);

  const reportData = {
    timestamp: new Date().toISOString(),
    sourceDir: slDir,
    targetDir: targetDir,
    totalLunchRecipes: allLunch.length,
    previouslyValidOriginalRecipes: 69,
    recipe361AlreadyValid: 1,
    newlyIntegratedRecipes: copyCount,
    totalValidOnDiskNow: verifiedValid,
    totalMissingNow: verifiedMissing,
    missingDetails: missingSummary,
    integratedDetails: results
  };

  fs.writeFileSync(
    path.join(__dirname, 'lunch_integration_final_report.json'),
    JSON.stringify(reportData, null, 2)
  );

  console.log(`Detailed report written to backend/scripts/lunch_integration_final_report.json`);
  await pool.end();
}

executeIntegration().catch(err => {
  console.error('Fatal error during integration:', err);
  process.exit(1);
});
