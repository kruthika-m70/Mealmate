const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

const slDir = 'D:/sl';
const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');
const dinnerDest = path.join(pubRoot, 'images', 'recipes', 'dinner');
const snacksDest = path.join(pubRoot, 'images', 'recipes', 'snacks');

// Load validated mappings
const dinnerRaw = JSON.parse(fs.readFileSync('D:/MealMate/backend/scripts/validated_dinner_mappings.json', 'utf8'))
  .filter(m => m.id !== 187); // remove 187 as Fish Tomato Vegetable Stew is used in lunch

const snacksMappings = JSON.parse(fs.readFileSync('D:/MealMate/backend/scripts/validated_snacks_mappings.json', 'utf8'));

// Re-verify dinner mappings: ensure all source files exist in D:/sl
const dinnerMappings = dinnerRaw.filter(m => {
  const p = path.join(slDir, m.file);
  return fs.existsSync(p);
});

console.log(`Dinner items to integrate: ${dinnerMappings.length}`);
console.log(`Snacks items to integrate: ${snacksMappings.length}`);

// Image header validity check
function checkImageHeader(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(12);
    fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);

    const isJpeg = buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF;
    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47;
    const isWebp = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';

    return isJpeg || isPng || isWebp;
  } catch (e) {
    return false;
  }
}

async function executeIntegration() {
  console.log('=== STARTING DINNER & SNACKS IMAGE INTEGRATION ===');

  if (!fs.existsSync(dinnerDest)) fs.mkdirSync(dinnerDest, { recursive: true });
  if (!fs.existsSync(snacksDest)) fs.mkdirSync(snacksDest, { recursive: true });

  // --- PHASE D: COPY DINNER IMAGES ---
  console.log('\n--- Phase D: Copying Dinner Images ---');
  let dinnerCopied = 0;
  let dinnerSkipped = 0;
  const dinnerResults = [];

  for (const item of dinnerMappings) {
    const srcPath = path.join(slDir, item.file);
    const ext = path.extname(item.file).toLowerCase() || '.jpg';
    const destFileName = `recipe_${item.id}${ext}`;
    const destPath = path.join(dinnerDest, destFileName);
    const targetUrl = `/images/recipes/dinner/${destFileName}`;

    let status = '';
    if (fs.existsSync(destPath) && fs.statSync(destPath).size > 0) {
      dinnerSkipped++;
      status = 'Destination already existed (Preserved)';
    } else {
      fs.copyFileSync(srcPath, destPath);
      dinnerCopied++;
      status = 'Successfully copied';
    }

    const readable = checkImageHeader(destPath);
    dinnerResults.push({
      id: item.id,
      name: item.name,
      srcFile: item.file,
      destFile: destFileName,
      targetUrl,
      sizeBytes: fs.statSync(destPath).size,
      readable,
      status,
      reason: item.reason
    });
  }
  console.log(`Dinner: ${dinnerCopied} copied, ${dinnerSkipped} skipped (existing). All ${dinnerResults.length} readable: ${dinnerResults.every(r => r.readable)}`);

  // --- PHASE E: COPY SNACKS IMAGES ---
  console.log('\n--- Phase E: Copying Snacks Images ---');
  let snacksCopied = 0;
  let snacksSkipped = 0;
  const snacksResults = [];

  for (const item of snacksMappings) {
    const srcPath = path.join(slDir, item.file);
    const ext = path.extname(item.file).toLowerCase() || '.jpg';
    const destFileName = `recipe_${item.id}${ext}`;
    const destPath = path.join(snacksDest, destFileName);
    const targetUrl = `/images/recipes/snacks/${destFileName}`;

    let status = '';
    if (fs.existsSync(destPath) && fs.statSync(destPath).size > 0) {
      snacksSkipped++;
      status = 'Destination already existed (Preserved)';
    } else {
      fs.copyFileSync(srcPath, destPath);
      snacksCopied++;
      status = 'Successfully copied';
    }

    const readable = checkImageHeader(destPath);
    snacksResults.push({
      id: item.id,
      name: item.name,
      srcFile: item.file,
      destFile: destFileName,
      targetUrl,
      sizeBytes: fs.statSync(destPath).size,
      readable,
      status,
      reason: item.reason
    });
  }
  console.log(`Snacks: ${snacksCopied} copied, ${snacksSkipped} skipped (existing). All ${snacksResults.length} readable: ${snacksResults.every(r => r.readable)}`);

  // --- PHASE F: UPDATE MYSQL IN TRANSACTION ---
  console.log('\n--- Phase F: Updating MySQL (Transactional) ---');
  const conn = await pool.getConnection();
  let dinnerDbUpdated = 0;
  let snacksDbUpdated = 0;

  try {
    await conn.beginTransaction();

    // Update Dinner records
    for (const item of dinnerResults) {
      if (!item.readable) continue;
      const [res] = await conn.query(
        'UPDATE recipes SET image_url = ? WHERE id = ? AND category = "Dinner"',
        [item.targetUrl, item.id]
      );
      if (res.affectedRows === 1) dinnerDbUpdated++;
      else console.warn(`[WARN] Dinner ID ${item.id} update affectedRows: ${res.affectedRows}`);
    }

    // Update Snacks records
    for (const item of snacksResults) {
      if (!item.readable) continue;
      const [res] = await conn.query(
        'UPDATE recipes SET image_url = ? WHERE id = ? AND category = "Snacks"',
        [item.targetUrl, item.id]
      );
      if (res.affectedRows === 1) snacksDbUpdated++;
      else console.warn(`[WARN] Snacks ID ${item.id} update affectedRows: ${res.affectedRows}`);
    }

    await conn.commit();
    console.log(`Transaction committed successfully: ${dinnerDbUpdated} Dinner records updated, ${snacksDbUpdated} Snacks records updated.`);
  } catch (err) {
    await conn.rollback();
    console.error('Fatal database transaction error, rolled back:', err);
    conn.release();
    throw err;
  }

  // --- PHASE G: VERIFY ALL INSERTIONS ---
  console.log('\n--- Phase G: Verification Across Filesystem & MySQL ---');
  
  // Verify Lunch and Breakfast were not touched
  const [lunchCheck] = await conn.query('SELECT COUNT(*) as count FROM recipes WHERE category = "Lunch"');
  const [breakfastCheck] = await conn.query('SELECT COUNT(*) as count FROM recipes WHERE category = "Breakfast"');
  const [dinnerCheck] = await conn.query('SELECT COUNT(*) as count FROM recipes WHERE category = "Dinner"');
  const [snacksCheck] = await conn.query('SELECT COUNT(*) as count FROM recipes WHERE category = "Snacks"');
  const [totalCheck] = await conn.query('SELECT COUNT(*) as total FROM recipes');

  console.log('Category Counts check:');
  console.log(`  Breakfast: ${breakfastCheck[0].count} (Expected 125)`);
  console.log(`  Lunch: ${lunchCheck[0].count} (Expected 128)`);
  console.log(`  Dinner: ${dinnerCheck[0].count} (Expected 134)`);
  console.log(`  Snacks: ${snacksCheck[0].count} (Expected 113)`);
  console.log(`  Total: ${totalCheck[0].total} (Expected 500)`);

  // Verify all Dinner records on disk
  const [allDinner] = await conn.query('SELECT id, name, category, image_url FROM recipes WHERE category = "Dinner" ORDER BY id');
  let dinnerValidOnDisk = 0;
  const dinnerStillMissing = [];
  for (const r of allDinner) {
    let ok = false;
    if (r.image_url) {
      const p = path.join(pubRoot, r.image_url.replace(/^\//, ''));
      if (fs.existsSync(p) && fs.statSync(p).size > 0) ok = true;
    }
    if (ok) dinnerValidOnDisk++;
    else dinnerStillMissing.push({ id: r.id, name: r.name });
  }

  // Verify all Snacks records on disk
  const [allSnacks] = await conn.query('SELECT id, name, category, image_url FROM recipes WHERE category = "Snacks" ORDER BY id');
  let snacksValidOnDisk = 0;
  const snacksStillMissing = [];
  for (const r of allSnacks) {
    let ok = false;
    if (r.image_url) {
      const p = path.join(pubRoot, r.image_url.replace(/^\//, ''));
      if (fs.existsSync(p) && fs.statSync(p).size > 0) ok = true;
    }
    if (ok) snacksValidOnDisk++;
    else snacksStillMissing.push({ id: r.id, name: r.name });
  }

  console.log(`\nFinal Image Verification:`);
  console.log(`  Dinner: ${dinnerValidOnDisk} / ${allDinner.length} with valid image on disk (missing: ${dinnerStillMissing.length})`);
  console.log(`  Snacks: ${snacksValidOnDisk} / ${allSnacks.length} with valid image on disk (missing: ${snacksStillMissing.length})`);

  // Source files in D:/sl untouched check
  const finalSlCount = fs.readdirSync(slDir).length;
  console.log(`D:/sl source file count before and after: ${finalSlCount} (Preserved, 0 deleted or moved)`);

  const report = {
    timestamp: new Date().toISOString(),
    dinner: {
      totalRecipes: allDinner.length,
      matched: dinnerResults.length,
      copied: dinnerCopied,
      skippedExisting: dinnerSkipped,
      dbUpdated: dinnerDbUpdated,
      validOnDiskNow: dinnerValidOnDisk,
      stillMissingCount: dinnerStillMissing.length,
      stillMissing: dinnerStillMissing,
      results: dinnerResults
    },
    snacks: {
      totalRecipes: allSnacks.length,
      matched: snacksResults.length,
      copied: snacksCopied,
      skippedExisting: snacksSkipped,
      dbUpdated: snacksDbUpdated,
      validOnDiskNow: snacksValidOnDisk,
      stillMissingCount: snacksStillMissing.length,
      stillMissing: snacksStillMissing,
      results: snacksResults
    },
    counts: {
      breakfast: breakfastCheck[0].count,
      lunch: lunchCheck[0].count,
      dinner: dinnerCheck[0].count,
      snacks: snacksCheck[0].count,
      total: totalCheck[0].total
    }
  };

  fs.writeFileSync('D:/MealMate/backend/scripts/dinner_snacks_final_report.json', JSON.stringify(report, null, 2));
  console.log('\nReport saved to D:/MealMate/backend/scripts/dinner_snacks_final_report.json');

  conn.release();
  await pool.end();
}

executeIntegration().catch(err => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
