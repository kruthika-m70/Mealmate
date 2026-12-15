const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');
const breakfastDir = path.join(pubRoot, 'images', 'recipes', 'breakfast');
const dinnerDir = path.join(pubRoot, 'images', 'recipes', 'dinner');
const snacksDir = path.join(pubRoot, 'images', 'recipes', 'snacks');

function checkImageHeader(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);

    if (bytesRead < 4) return false;
    const isJpeg = buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF;
    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47;
    const isWebp = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';

    return isJpeg || isPng || isWebp;
  } catch (e) {
    return false;
  }
}

async function inspectMissing() {
  console.log('=== INSPECTING RECIPE IMAGE FILES (BREAKFAST, DINNER, SNACKS) ===\n');

  // Specific check: Recipe ID 409
  const [row409] = await pool.query('SELECT id, name, category, image_url FROM recipes WHERE id = 409');
  console.log('--- SPECIFIC CHECK: Recipe ID 409 ---');
  console.log('Record 409 in DB:', row409[0]);
  if (row409[0]) {
    console.log('Has backslash in image_url:', row409[0].image_url ? row409[0].image_url.includes('\\') : 'N/A');
    console.log('Exact image_url string:', JSON.stringify(row409[0].image_url));
  }

  // Specific check: Carrot Moong Dal Idli / Idl
  const [carrotRows] = await pool.query('SELECT id, name, category, image_url FROM recipes WHERE name LIKE "%Carrot%Moong%Dal%"');
  console.log('\n--- SPECIFIC CHECK: Carrot Moong Dal Idl / Idli ---');
  console.log('Matching recipes in DB:', carrotRows);

  // Check physical files in breakfast folder for Carrot Moong Dal variants
  const breakfastFiles = fs.existsSync(breakfastDir) ? fs.readdirSync(breakfastDir) : [];
  const matchingBreakfastFiles = breakfastFiles.filter(f => /carrot.*moong.*dal/i.test(f) || /idl/i.test(f));
  console.log('Matching files on disk in breakfast directory:', matchingBreakfastFiles);

  // Also check D:/breakfast source folder if accessible
  if (fs.existsSync('D:/breakfast')) {
    const srcBreakfast = fs.readdirSync('D:/breakfast').filter(f => /carrot|moong|dal|idl/i.test(f));
    console.log('Matching files in D:/breakfast source folder:', srcBreakfast);
  }

  // Now inspect ALL recipes in Breakfast, Dinner, and Snacks
  const [recipes] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category IN ("Breakfast", "Dinner", "Snacks") ORDER BY category, id'
  );

  console.log(`\nTotal recipes to inspect across Breakfast, Dinner, Snacks: ${recipes.length}`);

  const results = {
    valid: [],
    missing: [],
    invalidOrUnreadable: [],
    incorrectPath: []
  };

  const detailedTable = [];

  for (const r of recipes) {
    const rawUrl = r.image_url;
    let expectedFilename = '-';
    let fileExists = 'No';
    let isValid = false;
    let statusCategory = 'missing';
    let localPath = null;
    let note = '';

    if (!rawUrl || rawUrl.trim() === '') {
      statusCategory = 'incorrectPath';
      note = 'image_url is NULL or empty string';
    } else {
      expectedFilename = path.basename(rawUrl);

      // Check for incorrect backslashes or malformed relative URL
      if (rawUrl.includes('\\')) {
        results.incorrectPath.push({
          id: r.id,
          name: r.name,
          category: r.category,
          image_url: rawUrl,
          issue: 'Contains Windows backslash (\\) instead of forward slash (/)'
        });
      }

      // Convert URL to local path
      // Handle both forward and backslashes safely for disk checking
      const normalizedRelPath = rawUrl.replace(/^\/+/, '').replace(/\\+/g, '/');
      localPath = path.join(pubRoot, normalizedRelPath.replace(/\//g, path.sep));

      if (fs.existsSync(localPath)) {
        fileExists = 'Yes';
        const stat = fs.statSync(localPath);
        if (stat.size === 0) {
          statusCategory = 'invalidOrUnreadable';
          note = 'File exists but is 0 bytes';
        } else if (!checkImageHeader(localPath)) {
          statusCategory = 'invalidOrUnreadable';
          note = 'File exists but does not have valid JPEG/PNG/WebP magic bytes';
        } else {
          statusCategory = 'valid';
          isValid = true;
          note = `Valid image (${(stat.size / 1024).toFixed(1)} KB)`;
        }
      } else {
        statusCategory = 'missing';
        note = 'File does not exist on disk at expected path';
      }
    }

    const rowObj = {
      id: r.id,
      name: r.name,
      category: r.category,
      dietary: r.dietary_type,
      rawUrl: rawUrl || 'NULL',
      expectedFilename,
      fileExists,
      isValid,
      statusCategory,
      localPath,
      note
    };

    detailedTable.push(rowObj);

    if (statusCategory === 'valid') {
      results.valid.push(rowObj);
    } else if (statusCategory === 'missing') {
      results.missing.push(rowObj);
    } else if (statusCategory === 'invalidOrUnreadable') {
      results.invalidOrUnreadable.push(rowObj);
    }
  }

  // Summary by category
  const summary = {
    Breakfast: { total: 0, valid: 0, missing: 0, invalid: 0, incorrectPath: 0 },
    Dinner: { total: 0, valid: 0, missing: 0, invalid: 0, incorrectPath: 0 },
    Snacks: { total: 0, valid: 0, missing: 0, invalid: 0, incorrectPath: 0 }
  };

  detailedTable.forEach(r => {
    summary[r.category].total++;
    if (r.statusCategory === 'valid') summary[r.category].valid++;
    else if (r.statusCategory === 'missing') summary[r.category].missing++;
    else if (r.statusCategory === 'invalidOrUnreadable') summary[r.category].invalid++;
    if (r.rawUrl && r.rawUrl.includes('\\')) summary[r.category].incorrectPath++;
  });

  console.log('\n=== CATEGORY SUMMARY ===');
  console.table(summary);

  const reportData = {
    timestamp: new Date().toISOString(),
    specificChecks: {
      recipe409: row409[0],
      carrotRecipes: carrotRows,
      breakfastMatchingFiles: matchingBreakfastFiles
    },
    summary,
    counts: {
      totalInspected: recipes.length,
      valid: results.valid.length,
      missing: results.missing.length,
      invalidOrUnreadable: results.invalidOrUnreadable.length,
      incorrectPath: results.incorrectPath.length
    },
    results,
    detailedTable
  };

  fs.writeFileSync('D:/MealMate/backend/scripts/missing_images_inspection_report.json', JSON.stringify(reportData, null, 2));
  console.log('\nDetailed inspection report written to D:/MealMate/backend/scripts/missing_images_inspection_report.json');

  await pool.end();
}

inspectMissing().catch(console.error);
