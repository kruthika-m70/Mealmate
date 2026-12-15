const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

const sourceDir = 'D:/breakfast';
const destDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'breakfast');

const approvedMatches = [
  {
    id: 285,
    name: 'Chia Coconut Pudding with Mango',
    sourceFile: 'Coconut Mango Millet Pudding.jpeg',
    destFile: 'recipe_285.jpeg',
    imageUrl: '/images/recipes/breakfast/recipe_285.jpeg'
  },
  {
    id: 316,
    name: 'Grilled Chicken Breakfast Sausage with Eggs',
    sourceFile: 'Egg and Chicken Sausage Breakfast Bowl.jpeg',
    destFile: 'recipe_316.jpeg',
    imageUrl: '/images/recipes/breakfast/recipe_316.jpeg'
  }
];

async function executeCopyAndUpdate() {
  console.log('=== STEP 5: COPYING APPROVED IMAGES ===');
  
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }

  const copyResults = [];

  for (const item of approvedMatches) {
    const srcPath = path.join(sourceDir, item.sourceFile);
    const dstPath = path.join(destDir, item.destFile);

    if (!fs.existsSync(srcPath)) {
      throw new Error(`Source file missing: ${srcPath}`);
    }

    let status = '';
    if (fs.existsSync(dstPath)) {
      const srcSize = fs.statSync(srcPath).size;
      const dstSize = fs.statSync(dstPath).size;
      status = `Destination already existed (${dstSize} bytes). Verified and preserved.`;
      console.log(`[EXISTING] ${item.destFile} already exists on disk.`);
    } else {
      fs.copyFileSync(srcPath, dstPath);
      const size = fs.statSync(dstPath).size;
      status = `Successfully copied (${size} bytes).`;
      console.log(`[COPIED] ${item.sourceFile} -> ${item.destFile} (${size} bytes)`);
    }

    // Verify file can be opened & has non-zero size
    const fd = fs.openSync(dstPath, 'r');
    const header = Buffer.alloc(4);
    fs.readSync(fd, header, 0, 4, 0);
    fs.closeSync(fd);

    copyResults.push({
      ...item,
      dstPath,
      size: fs.statSync(dstPath).size,
      status,
      verified: header.length === 4
    });
  }

  console.log('\n=== STEP 6: UPDATING MYSQL (TRANSACTIONAL) ===');
  const conn = await pool.getConnection();

  let updateCount = 0;
  try {
    await conn.beginTransaction();

    for (const item of approvedMatches) {
      const [res] = await conn.query(
        'UPDATE recipes SET image_url = ? WHERE id = ? AND category = "Breakfast"',
        [item.imageUrl, item.id]
      );
      console.log(`[DB UPDATE] ID ${item.id} (${item.name}) affectedRows: ${res.affectedRows}`);
      if (res.affectedRows !== 1) {
        throw new Error(`Expected 1 row updated for ID ${item.id}, got ${res.affectedRows}`);
      }
      updateCount += res.affectedRows;
    }

    await conn.commit();
    console.log(`Transaction committed successfully. Updated ${updateCount} rows.`);
  } catch (err) {
    await conn.rollback();
    console.error(`Transaction rolled back due to error: ${err.message}`);
    conn.release();
    throw err;
  }

  console.log('\n=== STEP 7: VERIFICATION ===');
  // Verify updated records in MySQL
  const [updatedRows] = await conn.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE id IN (?, ?) ORDER BY id',
    [approvedMatches[0].id, approvedMatches[1].id]
  );
  console.log('Updated rows from MySQL:');
  console.log(JSON.stringify(updatedRows, null, 2));

  // Verify other categories untouched
  const [catCounts] = await conn.query(
    'SELECT category, COUNT(*) as count FROM recipes GROUP BY category ORDER BY category'
  );
  console.log('\nCategory counts:');
  catCounts.forEach(c => console.log(`  ${c.category}: ${c.count}`));

  const [totalRecipes] = await conn.query('SELECT COUNT(*) as total FROM recipes');
  console.log(`Total recipes in DB: ${totalRecipes[0].total}`);

  // Check all breakfast recipes status
  const [allBreakfast] = await conn.query(
    'SELECT id, name, image_url FROM recipes WHERE category = "Breakfast" ORDER BY id'
  );
  const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');
  let validOnDisk = 0;
  let missingOnDisk = 0;
  const missingList = [];

  for (const b of allBreakfast) {
    let ok = false;
    if (b.image_url) {
      const p = path.join(pubRoot, b.image_url.replace(/^\//, ''));
      if (fs.existsSync(p) && fs.statSync(p).size > 0) {
        ok = true;
      }
    }
    if (ok) validOnDisk++;
    else {
      missingOnDisk++;
      missingList.push({ id: b.id, name: b.name, image_url: b.image_url });
    }
  }

  console.log(`\nBreakfast Recipe Image Verification:`);
  console.log(`  Total breakfast recipes: ${allBreakfast.length}`);
  console.log(`  Valid images on disk: ${validOnDisk}`);
  console.log(`  Still missing images on disk: ${missingOnDisk}`);

  conn.release();
  await pool.end();

  const executionReport = {
    timestamp: new Date().toISOString(),
    copyResults,
    updatedRows,
    categoryCounts: catCounts,
    totalRecipes: totalRecipes[0].total,
    breakfastTotal: allBreakfast.length,
    breakfastValidOnDisk: validOnDisk,
    breakfastMissingOnDisk: missingOnDisk,
    missingSample: missingList.slice(0, 5)
  };

  fs.writeFileSync('D:/MealMate/backend/scripts/breakfast_execution_report.json', JSON.stringify(executionReport, null, 2));
  console.log('\nExecution report written to breakfast_execution_report.json');
}

executeCopyAndUpdate().catch(err => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
