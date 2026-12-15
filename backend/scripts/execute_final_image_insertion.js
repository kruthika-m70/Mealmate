const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');

function checkImageHeader(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);

    if (bytesRead < 4) return { valid: false, format: 'unknown' };

    const isJpeg = buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF;
    if (isJpeg) return { valid: true, format: 'JPEG' };

    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47;
    if (isPng) return { valid: true, format: 'PNG' };

    const isWebp = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
    if (isWebp) return { valid: true, format: 'WEBP' };

    return { valid: false, format: 'unknown' };
  } catch (e) {
    return { valid: false, format: 'unknown' };
  }
}

async function executeFinalInsertion() {
  console.log('=== STEP 1: SAFETY BACKUP ===');
  const [initialRows] = await pool.query('SELECT * FROM recipes ORDER BY id');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = path.join(__dirname, `backup_recipes_final_${timestamp}.json`);
  fs.writeFileSync(backupFile, JSON.stringify(initialRows, null, 2));
  console.log(`Pre-update backup saved (${initialRows.length} recipes) to:\n${backupFile}\n`);

  const initialMap = new Map();
  initialRows.forEach(r => initialMap.set(r.id, r));

  const updatesToApply = [
    {
      id: 231,
      name: 'Papaya Lime Fruit Bowl',
      category: 'Snacks',
      currentUrl: '/images/recipes/snacks/papaya-lime-fruit-bowl.jpg',
      targetUrl: '/images/recipes/snacks/Papaya Lime Fruit Bowl.jpeg',
      diskRelPath: path.join('images', 'recipes', 'snacks', 'Papaya Lime Fruit Bowl.jpeg')
    },
    {
      id: 243,
      name: 'Watermelon Mint Bowl',
      category: 'Snacks',
      currentUrl: '/images/recipes/snacks/watermelon-mint-bowl.jpg',
      targetUrl: '/images/recipes/snacks/Watermelon Mint Bowl.jpg',
      diskRelPath: path.join('images', 'recipes', 'snacks', 'Watermelon Mint Bowl.jpg')
    },
    {
      id: 257,
      name: 'Papaya Lime Fruit Cups',
      category: 'Snacks',
      currentUrl: '/images/recipes/snacks/papaya-lime-fruit-cups.jpg',
      targetUrl: '/images/recipes/snacks/Papaya Lime Fruit Cups.jpg',
      diskRelPath: path.join('images', 'recipes', 'snacks', 'Papaya Lime Fruit Cups.jpg')
    },
    {
      id: 259,
      name: 'Guava Chaat with Chia Seeds',
      category: 'Snacks',
      currentUrl: '/images/recipes/snacks/guava-chaat-chia-seeds.jpg',
      targetUrl: '/images/recipes/snacks/Guava Chaat with Chia Seeds.jpg',
      diskRelPath: path.join('images', 'recipes', 'snacks', 'Guava Chaat with Chia Seeds.jpg')
    },
    {
      id: 264,
      name: 'Mango Coconut Chia Cups',
      category: 'Snacks',
      currentUrl: '/images/recipes/snacks/mango-coconut-chia-cups.jpg',
      targetUrl: '/images/recipes/snacks/Mango Coconut Chia Cups.jpg',
      diskRelPath: path.join('images', 'recipes', 'snacks', 'Mango Coconut Chia Cups.jpg')
    }
  ];

  console.log('=== STEP 2: VERIFY TARGET FILES EXIST ON DISK BEFORE TRANSACTION ===');
  for (const u of updatesToApply) {
    const fullDiskPath = path.join(pubRoot, u.diskRelPath);
    if (!fs.existsSync(fullDiskPath)) {
      throw new Error(`Target file does not exist on disk: ${fullDiskPath}`);
    }
    const stat = fs.statSync(fullDiskPath);
    const header = checkImageHeader(fullDiskPath);
    if (stat.size === 0 || !header.valid) {
      throw new Error(`Target file is invalid or empty: ${fullDiskPath}`);
    }
    console.log(`[ID ${u.id}] ${u.name}: File verified (${header.format}, ${stat.size} bytes) -> ${u.targetUrl}`);
  }

  console.log('\n=== STEP 3: EXECUTE TRANSACTIONAL DATABASE UPDATES ===');
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    for (const u of updatesToApply) {
      const [res] = await conn.query(
        'UPDATE recipes SET image_url = ? WHERE id = ? AND category = ?',
        [u.targetUrl, u.id, u.category]
      );
      if (res.affectedRows !== 1) {
        throw new Error(`Expected 1 affected row for ID ${u.id}, got ${res.affectedRows}`);
      }
      console.log(`Updated recipe ID ${u.id} (${u.name})`);
    }

    console.log('\n=== STEP 4: POST-UPDATE COMPREHENSIVE VERIFICATION ===');
    const [postRows] = await conn.query('SELECT * FROM recipes ORDER BY id');

    if (postRows.length !== initialRows.length) {
      throw new Error(`Recipe count changed! Expected ${initialRows.length}, found ${postRows.length}`);
    }

    const categorySummary = {
      Breakfast: { total: 0, correctPaths: 0, updatedRecords: 0, missingImages: 0 },
      Lunch: { total: 0, correctPaths: 0, updatedRecords: 0, missingImages: 0 },
      Dinner: { total: 0, correctPaths: 0, updatedRecords: 0, missingImages: 0 },
      Snacks: { total: 0, correctPaths: 0, updatedRecords: 0, missingImages: 0 }
    };

    const duplicateCheck = new Map();
    let totalUpdated = 0;
    let totalAlreadyCorrect = 0;
    const unresolvedRecipes = [];

    for (const postR of postRows) {
      const cat = postR.category;
      categorySummary[cat].total++;

      const initialR = initialMap.get(postR.id);
      if (!initialR) {
        throw new Error(`Recipe ID ${postR.id} not found in initial map`);
      }

      // Check fields other than image_url and updated_at
      for (const key of Object.keys(initialR)) {
        if (key === 'image_url' || key === 'updated_at') continue;
        const initialVal = JSON.stringify(initialR[key]);
        const postVal = JSON.stringify(postR[key]);
        if (initialVal !== postVal) {
          throw new Error(`Unexpected change in field "${key}" for ID ${postR.id}: ${initialVal} vs ${postVal}`);
        }
      }

      const isOneOfUpdated = updatesToApply.some(u => u.id === postR.id);
      if (isOneOfUpdated) {
        totalUpdated++;
        categorySummary[cat].updatedRecords++;
      } else {
        totalAlreadyCorrect++;
      }

      // Verify physical disk file
      const rawUrl = postR.image_url;
      if (!rawUrl || rawUrl.trim() === '') {
        throw new Error(`Recipe ID ${postR.id} has empty image_url`);
      }

      const normalizedUrl = rawUrl.replace(/\\+/g, '/');
      const relPath = normalizedUrl.replace(/^\/+/, '');
      const fullDiskPath = path.join(pubRoot, relPath.replace(/\//g, path.sep));

      // Duplicate check
      const lowerUrl = normalizedUrl.toLowerCase();
      if (!duplicateCheck.has(lowerUrl)) duplicateCheck.set(lowerUrl, []);
      duplicateCheck.get(lowerUrl).push(postR.id);

      if (fs.existsSync(fullDiskPath)) {
        const stat = fs.statSync(fullDiskPath);
        const header = checkImageHeader(fullDiskPath);
        if (stat.size > 0 && header.valid) {
          categorySummary[cat].correctPaths++;
        } else {
          categorySummary[cat].missingImages++;
          unresolvedRecipes.push({ id: postR.id, name: postR.name, category: cat, reason: 'Invalid/empty file' });
        }
      } else {
        categorySummary[cat].missingImages++;
        unresolvedRecipes.push({ id: postR.id, name: postR.name, category: cat, reason: 'File does not exist on disk', url: postR.image_url });
      }
    }

    // Check duplicates
    for (const [url, ids] of duplicateCheck.entries()) {
      if (ids.length > 1) {
        throw new Error(`Duplicate image assignment detected for ${url}: IDs ${ids.join(', ')}`);
      }
    }

    console.log('Verification checks passed without errors. Committing transaction...');
    await conn.commit();
    console.log('Transaction committed successfully!\n');

    console.log('=== SUMMARY TABLE ===');
    console.table(categorySummary);

    const report = {
      timestamp: new Date().toISOString(),
      backupFile,
      sqlScriptLocation: path.join(__dirname, 'execute_safe_image_url_updates.js'),
      executionScript: __filename,
      totalRecipes: postRows.length,
      totalUpdated,
      totalAlreadyCorrect,
      totalRecordsSkipped: 0,
      categorySummary,
      unresolvedRecipes
    };

    const outJson = path.join(__dirname, 'final_image_insertion_verification.json');
    fs.writeFileSync(outJson, JSON.stringify(report, null, 2));
    console.log(`Saved final verification report to:\n${outJson}`);

  } catch (err) {
    console.error('ERROR ENCOUNTERED, ROLLING BACK TRANSACTION:', err);
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
    await pool.end();
  }
}

executeFinalInsertion().catch(err => {
  console.error(err);
  process.exit(1);
});
