const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

// All 62 successfully copied recipes with their exact destination filenames
const toUpdate = [
  { id: 116, file: 'recipe_116.jpg' },
  { id: 122, file: 'recipe_122.jpg' },
  { id: 131, file: 'recipe_131.webp' },
  { id: 324, file: 'recipe_324.jpg' }, { id: 325, file: 'recipe_325.jpg' },
  { id: 326, file: 'recipe_326.jpg' }, { id: 327, file: 'recipe_327.jpg' },
  { id: 328, file: 'recipe_328.jpg' }, { id: 329, file: 'recipe_329.jpg' },
  { id: 330, file: 'recipe_330.jpg' }, { id: 331, file: 'recipe_331.jpg' },
  { id: 332, file: 'recipe_332.jpg' }, { id: 333, file: 'recipe_333.jpg' },
  { id: 334, file: 'recipe_334.jpg' }, { id: 335, file: 'recipe_335.jpg' },
  { id: 336, file: 'recipe_336.jpg' }, { id: 337, file: 'recipe_337.jpg' },
  { id: 338, file: 'recipe_338.jpg' }, { id: 339, file: 'recipe_339.png' },
  { id: 340, file: 'recipe_340.jpg' }, { id: 341, file: 'recipe_341.jpg' },
  { id: 342, file: 'recipe_342.jpg' }, { id: 343, file: 'recipe_343.jpg' },
  { id: 344, file: 'recipe_344.jpg' }, { id: 345, file: 'recipe_345.jpg' },
  { id: 346, file: 'recipe_346.jpg' }, { id: 347, file: 'recipe_347.jpg' },
  { id: 348, file: 'recipe_348.jpg' }, { id: 349, file: 'recipe_349.jpg' },
  { id: 350, file: 'recipe_350.jpg' }, { id: 351, file: 'recipe_351.jpg' },
  { id: 352, file: 'recipe_352.jpg' }, { id: 353, file: 'recipe_353.jpg' },
  { id: 354, file: 'recipe_354.jpg' }, { id: 355, file: 'recipe_355.jpg' },
  { id: 356, file: 'recipe_356.jpg' }, { id: 357, file: 'recipe_357.jpg' },
  { id: 358, file: 'recipe_358.jpg' }, { id: 359, file: 'recipe_359.jpg' },
  { id: 360, file: 'recipe_360.jpg' }, { id: 361, file: 'recipe_361.jpg' },
  { id: 362, file: 'recipe_362.jpg' }, { id: 363, file: 'recipe_363.jpg' },
  { id: 364, file: 'recipe_364.jpg' }, { id: 365, file: 'recipe_365.jpg' },
  { id: 366, file: 'recipe_366.jpg' }, { id: 367, file: 'recipe_367.jpg' },
  { id: 368, file: 'recipe_368.jpg' }, { id: 369, file: 'recipe_369.jpg' },
  { id: 370, file: 'recipe_370.jpg' }, { id: 371, file: 'recipe_371.jpg' },
  { id: 372, file: 'recipe_372.jpg' }, { id: 373, file: 'recipe_373.webp' },
  { id: 374, file: 'recipe_374.jpg' }, { id: 375, file: 'recipe_375.jpg' },
  { id: 376, file: 'recipe_376.jpg' }, { id: 377, file: 'recipe_377.jpg' },
  { id: 378, file: 'recipe_378.jpg' }, { id: 379, file: 'recipe_379.jpg' },
  { id: 380, file: 'recipe_380.jpg' }, { id: 381, file: 'recipe_381.jpg' },
  { id: 382, file: 'recipe_382.jpg' }
];

const destDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');

async function runUpdate() {
  const conn = await pool.getConnection();

  // --- STEP 1: Pre-flight file verification ---
  console.log('=== STEP 1: Pre-flight File Verification ===');
  const verified = [];
  const unverified = [];
  for (const item of toUpdate) {
    const fullPath = path.join(destDir, item.file);
    const exists = fs.existsSync(fullPath);
    const size = exists ? fs.statSync(fullPath).size : 0;
    if (exists && size > 0) {
      verified.push(item);
    } else {
      unverified.push({ ...item, reason: exists ? 'Zero-byte file' : 'File not found' });
    }
  }
  console.log(`Verified on disk: ${verified.length} / ${toUpdate.length}`);
  if (unverified.length > 0) {
    console.error('CANNOT UPDATE - missing files:', unverified);
    conn.release();
    await pool.end();
    process.exit(1);
  }
  console.log('All files verified. Proceeding to database update.\n');

  // --- STEP 2: Read current state from DB (before update) ---
  console.log('=== STEP 2: Reading Current DB State (Before Update) ===');
  const ids = verified.map(v => v.id);
  const [beforeRows] = await conn.query(
    'SELECT id, name, image_url FROM recipes WHERE id IN (?) ORDER BY id',
    [ids]
  );
  const beforeMap = new Map(beforeRows.map(r => [r.id, r.image_url]));
  console.log(`Fetched ${beforeRows.length} current DB rows.\n`);

  // --- STEP 3: Transactional update ---
  console.log('=== STEP 3: Executing Transactional DB Update ===');
  let updatedCount = 0;
  const updateLog = [];
  const errors = [];

  try {
    await conn.beginTransaction();

    for (const item of verified) {
      const newUrl = `/images/recipes/lunch/${item.file}`;
      const [result] = await conn.query(
        'UPDATE recipes SET image_url = ? WHERE id = ? AND category = "Lunch"',
        [newUrl, item.id]
      );
      if (result.affectedRows === 1) {
        updatedCount++;
        updateLog.push({ id: item.id, oldUrl: beforeMap.get(item.id) || 'NULL', newUrl });
      } else {
        errors.push({ id: item.id, reason: `affectedRows=${result.affectedRows} (ID not found or not Lunch category)` });
      }
    }

    await conn.commit();
    console.log(`Transaction committed. Updated: ${updatedCount} rows.\n`);
  } catch (err) {
    await conn.rollback();
    console.error('Transaction ROLLED BACK due to error:', err.message);
    conn.release();
    await pool.end();
    process.exit(1);
  }

  // --- STEP 4: Post-update verification ---
  console.log('=== STEP 4: Post-Update Verification (Reading DB Again) ===');
  const [afterRows] = await conn.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE id IN (?) ORDER BY id',
    [ids]
  );

  const verificationResults = [];
  let dbVerified = 0;
  let dbMismatch = 0;

  for (const row of afterRows) {
    const expected = `/images/recipes/lunch/recipe_${row.id}${path.extname(verified.find(v => v.id === row.id).file)}`;
    const diskPath = path.join(destDir, path.basename(row.image_url));
    const fileOnDisk = fs.existsSync(diskPath) && fs.statSync(diskPath).size > 0;
    const urlMatch = row.image_url === expected;

    if (urlMatch && fileOnDisk) {
      dbVerified++;
      verificationResults.push({ id: row.id, name: row.name, imageUrl: row.image_url, fileOnDisk: 'Yes', status: 'OK' });
    } else {
      dbMismatch++;
      verificationResults.push({
        id: row.id, name: row.name, imageUrl: row.image_url,
        expected, fileOnDisk: fileOnDisk ? 'Yes' : 'No',
        status: `MISMATCH: urlMatch=${urlMatch}, disk=${fileOnDisk}`
      });
    }
  }
  console.log(`Post-update DB verification: ${dbVerified} OK, ${dbMismatch} mismatches.\n`);

  // --- STEP 5: Check all 128 Lunch recipes for missing images ---
  console.log('=== STEP 5: Checking All 128 Lunch Recipes for Missing Images ===');
  const [allLunch] = await conn.query(
    'SELECT id, name, image_url FROM recipes WHERE category = "Lunch" ORDER BY id'
  );
  const stillMissing = [];
  for (const r of allLunch) {
    if (!r.image_url) {
      stillMissing.push({ id: r.id, name: r.name, reason: 'NULL image_url' });
      continue;
    }
    const diskPath = path.join(__dirname, '..', '..', 'frontend', 'public', r.image_url.replace(/^\//, ''));
    if (!fs.existsSync(diskPath) || fs.statSync(diskPath).size === 0) {
      stillMissing.push({ id: r.id, name: r.name, image_url: r.image_url, reason: 'File missing or empty on disk' });
    }
  }
  console.log(`Lunch recipes still missing images: ${stillMissing.length} / ${allLunch.length}\n`);

  // --- Final Report ---
  const report = {
    timestamp: new Date().toISOString(),
    step1_filesVerifiedPreUpdate: verified.length,
    step2_rowsReadFromDBBeforeUpdate: beforeRows.length,
    step3_dbRowsUpdated: updatedCount,
    step3_errors: errors,
    step4_dbUrlsVerifiedPostUpdate: dbVerified,
    step4_mismatches: dbMismatch,
    step5_totalLunchRecipes: allLunch.length,
    step5_stillMissingImages: stillMissing.length,
    step5_missingDetails: stillMissing,
    updateLog,
    verificationResults
  };

  fs.writeFileSync(
    path.join(__dirname, 'db_update_report.json'),
    JSON.stringify(report, null, 2)
  );

  console.log('=== FINAL SUMMARY ===');
  console.log(`Images copied (verified on disk):  ${verified.length}`);
  console.log(`Database records updated:           ${updatedCount}`);
  console.log(`Post-update DB+disk verified (OK):  ${dbVerified}`);
  console.log(`Mismatches detected:                ${dbMismatch}`);
  console.log(`Errors during update:               ${errors.length}`);
  console.log(`Lunch recipes still missing images: ${stillMissing.length} / ${allLunch.length}`);
  console.log(`Full report saved to: backend/scripts/db_update_report.json`);

  conn.release();
  await pool.end();
}

runUpdate().catch(async err => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
