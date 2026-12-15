const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');
const categories = ['breakfast', 'lunch', 'dinner', 'snacks'];

function checkImageHeader(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(12);
    const bytesRead = fs.readSync(fd, buf, 0, 12, 0);
    fs.closeSync(fd);

    if (bytesRead < 4) return { valid: false, format: 'unknown', reason: 'File too small' };

    const isJpeg = buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF;
    if (isJpeg) return { valid: true, format: 'JPEG' };

    const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47;
    if (isPng) return { valid: true, format: 'PNG' };

    const isWebp = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
    if (isWebp) return { valid: true, format: 'WEBP' };

    return { valid: false, format: 'unknown', reason: 'Invalid magic bytes' };
  } catch (e) {
    return { valid: false, format: 'unknown', reason: e.message };
  }
}

async function runAudit() {
  console.log('=== STEP 1: INSPECT SCHEMA & CREATE BACKUP ===\n');

  // 1. Table schema
  const [columns] = await pool.query('DESCRIBE recipes');
  console.log('Recipes table schema columns:');
  console.log(columns.map(c => `${c.Field} (${c.Type})`).join(', '));

  // 2. Backup entire recipes table
  const [allRecipes] = await pool.query('SELECT * FROM recipes ORDER BY id');
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.join(__dirname, `backup_recipes_before_verification_${timestamp}.json`);
  fs.writeFileSync(backupPath, JSON.stringify(allRecipes, null, 2));
  console.log(`\nBacked up all ${allRecipes.length} recipes to:\n${backupPath}`);

  console.log('\n=== STEP 2 & 3: SCAN PHYSICAL FOLDERS & AUDIT RECIPES ===\n');

  // Inventory physical files in category folders
  const diskFiles = {};
  const diskFileMap = new Map(); // normalized path -> details

  for (const cat of categories) {
    const dir = path.join(pubRoot, 'images', 'recipes', cat);
    if (!fs.existsSync(dir)) {
      diskFiles[cat] = [];
      continue;
    }
    const files = fs.readdirSync(dir);
    diskFiles[cat] = files.map(file => {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      const header = checkImageHeader(fullPath);
      const info = {
        category: cat,
        filename: file,
        fullPath,
        size: stat.size,
        valid: stat.size > 0 && header.valid,
        format: header.format,
        reason: header.reason || (stat.size === 0 ? '0 bytes' : 'OK')
      };
      const relKey = `/images/recipes/${cat}/${file}`.toLowerCase();
      diskFileMap.set(relKey, info);
      return info;
    });
    console.log(`Folder [${cat}]: found ${files.length} physical files.`);
  }

  // Audit all recipes
  const auditResults = [];
  const imageUrlUsage = new Map(); // normalized url -> array of recipe IDs

  const categoryStats = {
    Breakfast: { total: 0, valid: 0, missing: 0, invalid: 0, incorrectPath: 0 },
    Lunch: { total: 0, valid: 0, missing: 0, invalid: 0, incorrectPath: 0 },
    Dinner: { total: 0, valid: 0, missing: 0, invalid: 0, incorrectPath: 0 },
    Snacks: { total: 0, valid: 0, missing: 0, invalid: 0, incorrectPath: 0 }
  };

  const potentialFixes = [];

  for (const r of allRecipes) {
    const cat = r.category;
    const catLower = (cat || '').toLowerCase();
    if (!categoryStats[cat]) {
      categoryStats[cat] = { total: 0, valid: 0, missing: 0, invalid: 0, incorrectPath: 0 };
    }
    categoryStats[cat].total++;

    const rawUrl = r.image_url;
    let status = 'UNKNOWN';
    let issue = null;
    let actualFilePath = null;
    let expectedCategoryInPath = false;
    let hasBackslash = false;
    let potentialFix = null;

    if (!rawUrl || rawUrl.trim() === '') {
      status = 'MISSING_PATH';
      issue = 'image_url is NULL or empty';
      categoryStats[cat].missing++;
      categoryStats[cat].incorrectPath++;
    } else {
      hasBackslash = rawUrl.includes('\\');
      const normalizedUrl = rawUrl.replace(/\\+/g, '/');

      // Check category in path
      const expectedPrefix = `/images/recipes/${catLower}/`;
      expectedCategoryInPath = normalizedUrl.toLowerCase().startsWith(expectedPrefix);

      // Map usage for duplicate detection
      const usageKey = normalizedUrl.toLowerCase();
      if (!imageUrlUsage.has(usageKey)) imageUrlUsage.set(usageKey, []);
      imageUrlUsage.get(usageKey).push({ id: r.id, name: r.name, category: r.category });

      // Physical path
      const relPath = normalizedUrl.replace(/^\/+/, '');
      actualFilePath = path.join(pubRoot, relPath.replace(/\//g, path.sep));

      if (hasBackslash) {
        categoryStats[cat].incorrectPath++;
        issue = 'Contains backslashes';
      }

      if (!expectedCategoryInPath) {
        categoryStats[cat].incorrectPath++;
        issue = (issue ? issue + '; ' : '') + `Path category does not match recipe category (${cat})`;
      }

      if (fs.existsSync(actualFilePath)) {
        const stat = fs.statSync(actualFilePath);
        const header = checkImageHeader(actualFilePath);

        if (stat.size === 0 || !header.valid) {
          status = 'INVALID_OR_CORRUPTED';
          issue = (issue ? issue + '; ' : '') + (header.reason || 'Invalid magic bytes or 0 bytes');
          categoryStats[cat].invalid++;
        } else {
          status = 'VALID';
          categoryStats[cat].valid++;
        }
      } else {
        status = 'FILE_MISSING';
        issue = (issue ? issue + '; ' : '') + 'Physical image file missing on disk';
        categoryStats[cat].missing++;

        // Let's check if the file exists under a different extension or casing in the category folder
        const catFolderFiles = diskFiles[catLower] || [];
        const baseNameWithoutExt = path.basename(normalizedUrl, path.extname(normalizedUrl)).toLowerCase();

        const matchCandidate = catFolderFiles.find(f => {
          const fBase = path.basename(f.filename, path.extname(f.filename)).toLowerCase();
          return fBase === baseNameWithoutExt && f.valid;
        });

        if (matchCandidate) {
          potentialFix = {
            suggestedUrl: `/images/recipes/${catLower}/${matchCandidate.filename}`,
            candidateFile: matchCandidate.filename,
            reason: 'Filename matches base name with different extension or casing'
          };
          potentialFixes.push({
            id: r.id,
            name: r.name,
            category: r.category,
            currentUrl: rawUrl,
            potentialFix
          });
        }
      }
    }

    auditResults.push({
      id: r.id,
      name: r.name,
      category: r.category,
      dietary_type: r.dietary_type,
      currentImageUrl: rawUrl,
      actualFilePath,
      verificationStatus: status,
      issue,
      potentialFix
    });
  }

  // Check duplicate assignments
  const duplicateAssignments = [];
  for (const [url, recipes] of imageUrlUsage.entries()) {
    if (recipes.length > 1) {
      duplicateAssignments.push({
        url,
        recipes
      });
    }
  }

  // Check unmatched disk files (files in folders not referenced by any recipe)
  const referencedUrls = new Set(
    allRecipes.filter(r => r.image_url).map(r => r.image_url.replace(/\\+/g, '/').toLowerCase())
  );

  const unmatchedDiskFiles = [];
  for (const [relKey, info] of diskFileMap.entries()) {
    if (!referencedUrls.has(relKey)) {
      unmatchedDiskFiles.push({
        category: info.category,
        filename: info.filename,
        fullPath: info.fullPath,
        size: info.size,
        format: info.format
      });
    }
  }

  const totals = {
    totalRecipes: allRecipes.length,
    totalValidImages: auditResults.filter(r => r.verificationStatus === 'VALID').length,
    totalMissingImages: auditResults.filter(r => r.verificationStatus === 'FILE_MISSING' || r.verificationStatus === 'MISSING_PATH').length,
    totalInvalidOrCorrupted: auditResults.filter(r => r.verificationStatus === 'INVALID_OR_CORRUPTED').length,
    totalIncorrectPaths: auditResults.filter(r => r.issue && (r.issue.includes('backslashes') || r.issue.includes('category') || r.issue.includes('NULL'))).length,
    totalDuplicateAssignments: duplicateAssignments.length,
    totalUnmatchedDiskFiles: unmatchedDiskFiles.length
  };

  console.log('=== AUDIT TOTALS ===');
  console.log(totals);
  console.log('\n=== CATEGORY STATS ===');
  console.table(categoryStats);

  console.log(`\nDuplicate image assignments found: ${duplicateAssignments.length}`);
  if (duplicateAssignments.length > 0) {
    duplicateAssignments.forEach(d => {
      console.log(`URL: ${d.url} used by ${d.recipes.map(r => `[${r.id}] ${r.name}`).join(', ')}`);
    });
  }

  console.log(`\nPotential path fixes identified: ${potentialFixes.length}`);
  if (potentialFixes.length > 0) {
    potentialFixes.forEach(pf => {
      console.log(`[${pf.id}] ${pf.name}: ${pf.currentUrl} -> ${pf.potentialFix.suggestedUrl}`);
    });
  }

  console.log(`\nUnmatched disk files (files in public folders not used by DB): ${unmatchedDiskFiles.length}`);

  // Write JSON report
  const jsonReportPath = path.join(__dirname, 'recipe_image_verification_report.json');
  const reportData = {
    timestamp: new Date().toISOString(),
    backupPath,
    totals,
    categoryStats,
    duplicateAssignments,
    potentialFixes,
    unmatchedDiskFiles,
    recipes: auditResults
  };
  fs.writeFileSync(jsonReportPath, JSON.stringify(reportData, null, 2));
  console.log(`\nSaved JSON report to: ${jsonReportPath}`);

  // Write TXT report
  const txtReportPath = path.join(__dirname, 'recipe_image_verification_report.txt');
  let txtContent = `================================================================================\n`;
  txtContent += `MEALMATE RECIPE IMAGE VERIFICATION AUDIT REPORT\n`;
  txtContent += `Generated: ${new Date().toISOString()}\n`;
  txtContent += `Backup: ${backupPath}\n`;
  txtContent += `================================================================================\n\n`;

  txtContent += `1. OVERALL AUDIT TOTALS\n`;
  txtContent += `--------------------------------------------------------------------------------\n`;
  txtContent += `Total Recipes Inspected:        ${totals.totalRecipes}\n`;
  txtContent += `Total Valid & Verified Images:  ${totals.totalValidImages}\n`;
  txtContent += `Total Missing Images:           ${totals.totalMissingImages}\n`;
  txtContent += `Total Invalid or Corrupted:     ${totals.totalInvalidOrCorrupted}\n`;
  txtContent += `Total Incorrect Paths:          ${totals.totalIncorrectPaths}\n`;
  txtContent += `Total Duplicate URL Usage:      ${totals.totalDuplicateAssignments}\n`;
  txtContent += `Total Unmatched Disk Files:     ${totals.totalUnmatchedDiskFiles}\n\n`;

  txtContent += `2. CATEGORY-WISE BREAKDOWN\n`;
  txtContent += `--------------------------------------------------------------------------------\n`;
  txtContent += `Category    | Total | Valid | Missing | Invalid | Incorrect Path\n`;
  txtContent += `------------|-------|-------|---------|---------|----------------\n`;
  for (const [cat, s] of Object.entries(categoryStats)) {
    txtContent += `${cat.padEnd(11)} | ${String(s.total).padStart(5)} | ${String(s.valid).padStart(5)} | ${String(s.missing).padStart(7)} | ${String(s.invalid).padStart(7)} | ${String(s.incorrectPath).padStart(14)}\n`;
  }
  txtContent += `\n`;

  txtContent += `3. DUPLICATE IMAGE ASSIGNMENTS (${duplicateAssignments.length})\n`;
  txtContent += `--------------------------------------------------------------------------------\n`;
  if (duplicateAssignments.length === 0) {
    txtContent += `None. Every assigned URL is unique.\n\n`;
  } else {
    duplicateAssignments.forEach(d => {
      txtContent += `URL: ${d.url}\n`;
      d.recipes.forEach(r => txtContent += `  - [ID: ${r.id}] ${r.name} (${r.category})\n`);
    });
    txtContent += `\n`;
  }

  txtContent += `4. POTENTIAL PATH FIXES (${potentialFixes.length})\n`;
  txtContent += `--------------------------------------------------------------------------------\n`;
  if (potentialFixes.length === 0) {
    txtContent += `None.\n\n`;
  } else {
    potentialFixes.forEach(pf => {
      txtContent += `[ID: ${pf.id}] ${pf.name} (${pf.category})\n`;
      txtContent += `  Current URL: ${pf.currentUrl}\n`;
      txtContent += `  Suggested:   ${pf.potentialFix.suggestedUrl} (${pf.potentialFix.reason})\n`;
    });
    txtContent += `\n`;
  }

  txtContent += `5. COMPLETE RECIPE VERIFICATION DETAILS (ALL ${auditResults.length} RECIPES)\n`;
  txtContent += `--------------------------------------------------------------------------------\n`;
  txtContent += `ID   | Category   | Status               | Image URL -> File Path\n`;
  txtContent += `--------------------------------------------------------------------------------\n`;
  auditResults.forEach(r => {
    txtContent += `[${String(r.id).padStart(3)}] | ${r.category.padEnd(10)} | ${r.verificationStatus.padEnd(20)} | ${r.currentImageUrl} (${r.issue || 'OK'})\n`;
  });

  fs.writeFileSync(txtReportPath, txtContent, 'utf-8');
  console.log(`Saved TXT report to: ${txtReportPath}`);

  await pool.end();
}

runAudit().catch(console.error);
