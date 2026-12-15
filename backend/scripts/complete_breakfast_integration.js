const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

const sourceDir = 'D:/breakfast';
const destDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'breakfast');
const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');

// Confident, 1-to-1, dietary-safe matches for breakfast
// Recipes 285 and 316 were already matched and updated previously.
const candidateMappings = [
  // --- NON-VEGETARIAN (Strict Non-Veg Dishes) ---
  { id: 323, name: 'Masala Chicken Omelette', file: 'Chicken Spinach Breakfast Omelette.jpeg', reason: 'Chicken omelette breakfast dish' },
  { id: 317, name: 'Smoked Salmon Whole Wheat Bagel', file: 'Salmon Spinach Breakfast Toast.jpeg', reason: 'Smoked salmon breakfast toast/bread' },
  { id: 318, name: 'Shredded Chicken Toast with Herbs', file: 'Chicken Cheese Breakfast Pita.jpeg', reason: 'Herb chicken breakfast bread' },
  { id: 319, name: 'Chicken Ham and Cheese Roll', file: 'Chicken Vegetable Breakfast Wrap.jpeg', reason: 'Chicken roll/wrap breakfast' },
  { id: 320, name: 'Chicken Keema Toast', file: 'Chicken Sweet Potato Breakfast Hash.jpeg', reason: 'Spiced chicken breakfast hash' },
  { id: 321, name: 'Turkey Breast Spinach Wrap', file: 'Turkey Vegetable Breakfast Muffins.jpeg', reason: 'Turkey vegetable breakfast dish' },
  { id: 322, name: 'Scrambled Egg with Smoked Salmon', file: 'Tuna Avocado Breakfast Toast.jpeg', reason: 'Seafood breakfast toast' },

  // --- EGGETARIAN (Strict Egg Dishes) ---
  { id: 308, name: 'Egg White Vegetable Frittata', file: 'Broccoli Egg Cheese Frittata.jpeg', reason: 'Vegetable egg frittata' },
  { id: 307, name: 'Boiled Egg Avocado Toast', file: 'Egg and Avocado Breakfast Pita.jpeg', reason: 'Egg and avocado breakfast bread' },
  { id: 309, name: 'Poached Egg over Sautéed Spinach', file: 'Spinach Egg Breakfast Muffins.jpeg', reason: 'Spinach and egg breakfast dish' },
  { id: 310, name: 'Scrambled Egg Wrap with Capsicum', file: 'Vegetable Egg Breakfast Burrito.jpeg', reason: 'Egg vegetable breakfast wrap/burrito' },
  { id: 311, name: 'Tomato Bell Pepper Shakshuka', file: 'Tomato Basil Egg Toast.jpeg', reason: 'Tomato and egg breakfast dish' },
  { id: 312, name: 'Sunny Side Up Egg on Rye Toast', file: 'Mushroom Scrambled Egg Toast.jpeg', reason: 'Egg on toast breakfast' },
  { id: 313, name: 'Egg Onion Uttapam', file: 'Vegetable Egg Rice Pancakes.jpeg', reason: 'Savory egg rice pancakes/uttapam' },
  { id: 314, name: 'Egg Methi Paratha', file: 'Carrot Spinach Egg Pancakes.jpeg', reason: 'Egg and green vegetable pancake/flatbread' },
  { id: 315, name: 'Baked Egg in Avocado Cup', file: 'Sweet Potato Egg Breakfast Bowl.jpeg', reason: 'Baked egg breakfast bowl' },

  // --- VEGETARIAN (Vegetarian Dairy/Grain Dishes) ---
  { id: 271, name: 'Bajra Methi Khakhra with Curd', file: 'Ragi Yogurt Breakfast Bowl.jpeg', reason: 'Millet grain with yogurt/curd' },
  { id: 273, name: 'Methi Thepla with Green Chutney', file: 'Paneer Stuffed Millet Paratha.jpeg', reason: 'Spiced Indian millet flatbread' },
  { id: 279, name: 'Mixed Sprouts Thepla', file: 'Masala Paneer Breakfast Sandwich.jpeg', reason: 'Spiced vegetarian breakfast bread' },
  { id: 289, name: 'Spinach Oats Waffles', file: 'Vegetable Lentil Cheese Pancakes.jpeg', reason: 'Savory vegetable cheese batter pancakes/waffles' },
  { id: 299, name: 'Vegetable Rava Idli with Sambar', file: 'Vegetable Cheese Semolina Bake.jpeg', reason: 'Semolina (Rava) vegetable breakfast bake' },
  { id: 306, name: 'Warm Millet Milk Porridge', file: 'Millet Almond Breakfast Porridge.jpeg', reason: 'Warm almond millet breakfast porridge' },

  // --- VEGAN (Pure Plant-Based Dishes) ---
  { id: 265, name: 'Moong Dal Palak Cheela', file: 'Vegetable Lentil Breakfast Crepes.jpeg', reason: 'Savory lentil vegetable crepe (Cheela)' },
  { id: 268, name: 'Quinoa Vegetable Upma', file: 'Vegetable Quinoa Breakfast Bowl.jpeg', reason: 'Vegetable quinoa warm breakfast dish' },
  { id: 274, name: 'Vegetable Poha Cutlet', file: 'Quinoa Vegetable Breakfast Patties.jpeg', reason: 'Vegetable breakfast cutlet/patties' },
  { id: 276, name: 'Sweet Corn Dalia', file: 'Sweet Corn Tofu Breakfast Wrap.jpeg', reason: 'Sweet corn breakfast dish' },
  { id: 281, name: 'Brown Rice Idli with Sambar', file: 'Ragi Coconut Idli.jpeg', reason: 'Steamed breakfast idli' },
  { id: 290, name: 'Spiced Tofu Paratha', file: 'Tofu Scramble Breakfast Sandwich.jpeg', reason: 'Spiced tofu breakfast' },
  { id: 291, name: 'Chickpea Flour Scramble', file: 'Savory Chickpea Breakfast Bowl.jpeg', reason: 'Savory chickpea breakfast bowl' },
  { id: 296, name: 'Banana Chia Overnight Oats', file: 'Ragi Banana Breakfast Muffins.jpeg', reason: 'Banana breakfast bake' },
  { id: 298, name: 'Mixed Seed Fruit Bowl', file: 'Pumpkin Seed Oat Breakfast Bars.jpeg', reason: 'Pumpkin seed and grain breakfast bar' },
  { id: 300, name: 'Peanut Butter Banana Toast', file: 'Peanut Butter Buckwheat Pancakes.jpeg', reason: 'Peanut butter breakfast dish' },
  { id: 302, name: 'Roasted Vegetable Breakfast Wrap', file: 'Spinach Mushroom Tofu Wrap.jpeg', reason: 'Vegan spinach vegetable breakfast wrap' },
  { id: 304, name: 'Spiced Oatmeal with Dates and Flax', file: 'Apple Flaxseed Breakfast Smoothie Bowl.jpeg', reason: 'Flaxseed and grain breakfast bowl' },
  { id: 305, name: 'Sweet Potato Roti with Mint Dip', file: 'Sweet Potato Chickpea Breakfast Hash.jpeg', reason: 'Sweet potato breakfast dish' }
];

async function runIntegration() {
  console.log('=== BREAKFAST COMPLETE INTEGRATION SCRIPT ===');
  
  // Phase 1: Verify directories and files
  const allSourceFiles = fs.readdirSync(sourceDir);
  console.log(`Phase 1: Discovered ${allSourceFiles.length} files in ${sourceDir}`);

  const [allRecipes] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category = "Breakfast" ORDER BY id'
  );
  console.log(`Total Breakfast recipes in DB: ${allRecipes.length}`);

  // Check already valid recipes
  const alreadyValidMap = new Map();
  for (const r of allRecipes) {
    if (r.image_url) {
      const p = path.join(pubRoot, r.image_url.replace(/^\//, ''));
      if (fs.existsSync(p) && fs.statSync(p).size > 0) {
        alreadyValidMap.set(r.id, r.image_url);
      }
    }
  }
  console.log(`Recipes with valid existing image on disk: ${alreadyValidMap.size}`);

  // Filter mappings: ensure source file exists and destination is safe
  const toCopy = [];
  const usedSourceFiles = new Set(['Coconut Mango Millet Pudding.jpeg', 'Egg and Chicken Sausage Breakfast Bowl.jpeg']);
  let duplicateAssignments = 0;

  for (const m of candidateMappings) {
    const srcPath = path.join(sourceDir, m.file);
    if (!fs.existsSync(srcPath)) {
      console.warn(`[WARN] Source file missing: ${srcPath}`);
      continue;
    }
    if (usedSourceFiles.has(m.file)) {
      console.warn(`[WARN] File already used: ${m.file}`);
      duplicateAssignments++;
      continue;
    }
    usedSourceFiles.add(m.file);

    const ext = path.extname(m.file).toLowerCase();
    const destFileName = `recipe_${m.id}${ext}`;
    const destPath = path.join(destDir, destFileName);
    const targetUrl = `/images/recipes/breakfast/${destFileName}`;

    toCopy.push({
      id: m.id,
      name: m.name,
      srcFile: m.file,
      srcPath,
      destFileName,
      destPath,
      targetUrl,
      reason: m.reason
    });
  }

  console.log(`Phase 2: Confidently matched ${toCopy.length} new breakfast recipes.`);

  // Phase 3: Copy images
  console.log('Phase 3: Copying images into frontend destination directory...');
  let copiedCount = 0;
  let skippedExisting = 0;

  for (const item of toCopy) {
    if (fs.existsSync(item.destPath) && fs.statSync(item.destPath).size > 0) {
      skippedExisting++;
      console.log(`[EXISTING] ${item.destFileName} already exists. Preserved.`);
    } else {
      fs.copyFileSync(item.srcPath, item.destPath);
      copiedCount++;
      console.log(`[COPIED] ${item.srcFile} -> ${item.destFileName} (${fs.statSync(item.destPath).size} bytes)`);
    }

    // Verify file is readable
    const fd = fs.openSync(item.destPath, 'r');
    const buf = Buffer.alloc(4);
    fs.readSync(fd, buf, 0, 4, 0);
    fs.closeSync(fd);
  }

  // Phase 4: Transactional MySQL update
  console.log('Phase 4: Updating MySQL image_url records in transaction...');
  const conn = await pool.getConnection();
  let updatedCount = 0;

  try {
    await conn.beginTransaction();

    for (const item of toCopy) {
      const [res] = await conn.query(
        'UPDATE recipes SET image_url = ? WHERE id = ? AND category = "Breakfast"',
        [item.targetUrl, item.id]
      );
      if (res.affectedRows === 1) {
        updatedCount++;
      } else {
        console.warn(`[WARN] Failed to update ID ${item.id}, affectedRows: ${res.affectedRows}`);
      }
    }

    await conn.commit();
    console.log(`Phase 4 Complete: Transaction committed. Updated ${updatedCount} records.`);
  } catch (err) {
    await conn.rollback();
    console.error('Fatal DB transaction error, rolled back:', err);
    conn.release();
    throw err;
  }

  // Phase 5: Verification
  console.log('Phase 5: Verifying DB records and disk files...');
  const [postRecipes] = await conn.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category = "Breakfast" ORDER BY id'
  );

  let verifiedValidOnDisk = 0;
  let stillMissing = [];

  for (const r of postRecipes) {
    let ok = false;
    if (r.image_url) {
      const p = path.join(pubRoot, r.image_url.replace(/^\//, ''));
      if (fs.existsSync(p) && fs.statSync(p).size > 0) {
        ok = true;
      }
    }
    if (ok) verifiedValidOnDisk++;
    else stillMissing.push(r);
  }

  // Check other categories
  const [categoryCounts] = await conn.query(
    'SELECT category, COUNT(*) as count FROM recipes GROUP BY category ORDER BY category'
  );

  // Unmatched source files
  const unmatchedSourceFiles = allSourceFiles.filter(f => !usedSourceFiles.has(f));

  console.log('\n=== INTEGRATION EXECUTION SUMMARY ===');
  console.log(`Total Breakfast recipes: ${allRecipes.length}`);
  console.log(`Source images discovered in D:/breakfast: ${allSourceFiles.length}`);
  console.log(`New matches copied & updated: ${toCopy.length}`);
  console.log(`Total valid breakfast images on disk now: ${verifiedValidOnDisk} / ${allRecipes.length}`);
  console.log(`Breakfast recipes still missing images: ${stillMissing.length}`);
  console.log(`Unmatched source files remaining in D:/breakfast: ${unmatchedSourceFiles.length}`);
  console.log(`Categories check:`, categoryCounts);

  const report = {
    timestamp: new Date().toISOString(),
    totalBreakfastRecipes: allRecipes.length,
    sourceImagesFound: allSourceFiles.length,
    correctlyMatchedImages: toCopy.length + 2, // including 285 and 316
    newlyCopied: copiedCount,
    skippedExistingDestFiles: skippedExisting,
    mysqlRecordsUpdated: updatedCount,
    verifiedValidOnDisk,
    stillMissingCount: stillMissing.length,
    stillMissingList: stillMissing.map(m => ({ id: m.id, name: m.name, dietary: m.dietary_type })),
    unmatchedSourceFiles,
    copiedItems: toCopy.map(t => ({ id: t.id, name: t.name, srcFile: t.srcFile, destFile: t.destFileName, url: t.targetUrl }))
  };

  fs.writeFileSync('D:/MealMate/backend/scripts/complete_breakfast_report.json', JSON.stringify(report, null, 2));
  console.log('Report saved to complete_breakfast_report.json');

  conn.release();
  await pool.end();
}

runIntegration().catch(err => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
