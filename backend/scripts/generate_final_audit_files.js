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

function normalizeKey(str) {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

async function generateAuditFiles() {
  const [allRecipes] = await pool.query('SELECT * FROM recipes ORDER BY id');

  // Find latest backup file
  const scriptsDir = __dirname;
  const backupFiles = fs.readdirSync(scriptsDir).filter(f => f.startsWith('backup_recipes_before_verification_') && f.endsWith('.json'));
  backupFiles.sort().reverse();
  const latestBackup = backupFiles.length > 0 ? path.join(scriptsDir, backupFiles[0]) : null;

  // Inventory physical files
  const categoryFiles = {};
  const diskFileMap = new Map();

  for (const cat of categories) {
    const dir = path.join(pubRoot, 'images', 'recipes', cat);
    const files = fs.readdirSync(dir);
    categoryFiles[cat] = files.map(filename => {
      const fullPath = path.join(dir, filename);
      const stat = fs.statSync(fullPath);
      const header = checkImageHeader(fullPath);
      const info = {
        category: cat,
        filename,
        fullPath,
        size: stat.size,
        valid: stat.size > 0 && header.valid,
        format: header.format,
        normName: normalizeKey(path.basename(filename, path.extname(filename)))
      };
      const relKey = `/images/recipes/${cat}/${filename}`.toLowerCase();
      diskFileMap.set(relKey, info);
      return info;
    });
  }

  const categoryStats = {
    Breakfast: { total: 0, valid: 0, missing: 0, invalid: 0, incorrectPath: 0, pathMismatchFileExists: 0 },
    Lunch: { total: 0, valid: 0, missing: 0, invalid: 0, incorrectPath: 0, pathMismatchFileExists: 0 },
    Dinner: { total: 0, valid: 0, missing: 0, invalid: 0, incorrectPath: 0, pathMismatchFileExists: 0 },
    Snacks: { total: 0, valid: 0, missing: 0, invalid: 0, incorrectPath: 0, pathMismatchFileExists: 0 }
  };

  const detailedAudit = [];
  const fixes = [];
  const imageUrlUsage = new Map();

  for (const r of allRecipes) {
    const cat = r.category;
    const catLower = (cat || '').toLowerCase();
    const rawUrl = r.image_url;

    categoryStats[cat].total++;

    let status = 'UNKNOWN';
    let issue = null;
    let actualFilePath = null;
    let potentialFix = null;

    if (!rawUrl || rawUrl.trim() === '') {
      status = 'MISSING_PATH';
      issue = 'image_url is NULL or empty';
      categoryStats[cat].missing++;
      categoryStats[cat].incorrectPath++;
    } else {
      const normalizedUrl = rawUrl.replace(/\\+/g, '/');
      const relPath = normalizedUrl.replace(/^\/+/, '');
      actualFilePath = path.join(pubRoot, relPath.replace(/\//g, path.sep));

      // Duplicate check
      const usageKey = normalizedUrl.toLowerCase();
      if (!imageUrlUsage.has(usageKey)) imageUrlUsage.set(usageKey, []);
      imageUrlUsage.get(usageKey).push({ id: r.id, name: r.name, category: r.category });

      if (rawUrl.includes('\\')) {
        issue = 'Contains backslashes';
        categoryStats[cat].incorrectPath++;
      }

      if (fs.existsSync(actualFilePath)) {
        const stat = fs.statSync(actualFilePath);
        const header = checkImageHeader(actualFilePath);
        if (stat.size > 0 && header.valid) {
          status = 'VALID';
          categoryStats[cat].valid++;
        } else {
          status = 'INVALID_OR_CORRUPTED';
          issue = header.reason || '0 bytes or invalid magic bytes';
          categoryStats[cat].invalid++;
        }
      } else {
        // File does not exist at exact path -> check for candidate in category folder
        const catList = categoryFiles[catLower] || [];
        const urlBaseNorm = normalizeKey(path.basename(normalizedUrl, path.extname(normalizedUrl)));
        const recipeNameNorm = normalizeKey(r.name);

        const candidate = catList.find(f => f.valid && (f.normName === urlBaseNorm || f.normName === recipeNameNorm));

        if (candidate) {
          status = 'INCORRECT_PATH_FILE_VERIFIED';
          issue = `File exists as '${candidate.filename}' (${candidate.format}, ${candidate.size} bytes) but DB path is '${rawUrl}'`;
          categoryStats[cat].incorrectPath++;
          categoryStats[cat].pathMismatchFileExists++;
          potentialFix = {
            currentUrl: rawUrl,
            suggestedUrl: `/images/recipes/${catLower}/${candidate.filename}`,
            candidateFile: candidate.filename,
            format: candidate.format,
            size: candidate.size,
            reason: 'Filename matches recipe with different casing, hyphens vs spaces, or extension'
          };
          fixes.push({
            id: r.id,
            name: r.name,
            category: r.category,
            currentUrl: rawUrl,
            suggestedUrl: potentialFix.suggestedUrl,
            candidateFile: candidate.filename,
            format: candidate.format,
            size: candidate.size
          });
        } else {
          status = 'MISSING';
          issue = 'Physical image file does not exist on disk';
          categoryStats[cat].missing++;
        }
      }
    }

    detailedAudit.push({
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

  // Duplicate assignments
  const duplicateAssignments = [];
  for (const [url, recs] of imageUrlUsage.entries()) {
    if (recs.length > 1) {
      duplicateAssignments.push({ url, recipes: recs });
    }
  }

  // Unmatched disk files
  const referencedUrls = new Set(allRecipes.map(r => (r.image_url || '').replace(/\\+/g, '/').toLowerCase()));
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
    totalValidImages: detailedAudit.filter(r => r.verificationStatus === 'VALID').length,
    totalIncorrectPathsFileVerified: fixes.length,
    totalMissingImages: detailedAudit.filter(r => r.verificationStatus === 'MISSING').length,
    totalInvalidOrCorrupted: detailedAudit.filter(r => r.verificationStatus === 'INVALID_OR_CORRUPTED').length,
    totalIncorrectPaths: fixes.length,
    totalDuplicateAssignments: duplicateAssignments.length,
    totalUnmatchedDiskFiles: unmatchedDiskFiles.length
  };

  // Write JSON report
  const jsonPath = path.join(__dirname, 'recipe_image_verification_report.json');
  const reportPayload = {
    timestamp: new Date().toISOString(),
    backupPath: latestBackup,
    totals,
    categoryStats,
    duplicateAssignments,
    incorrectPathsToFix: fixes,
    unmatchedDiskFiles,
    recipes: detailedAudit
  };
  fs.writeFileSync(jsonPath, JSON.stringify(reportPayload, null, 2));

  // Write TXT report
  const txtPath = path.join(__dirname, 'recipe_image_verification_report.txt');
  let txt = `================================================================================\n`;
  txt += `MEALMATE – COMPLETE RECIPE IMAGE VERIFICATION AUDIT REPORT\n`;
  txt += `Generated: ${new Date().toISOString()}\n`;
  txt += `Backup Location: ${latestBackup}\n`;
  txt += `================================================================================\n\n`;

  txt += `1. EXECUTIVE AUDIT TOTALS\n`;
  txt += `--------------------------------------------------------------------------------\n`;
  txt += `Total Recipes Inspected:                 ${totals.totalRecipes}\n`;
  txt += `Total Valid Images (Exact Path):         ${totals.totalValidImages}\n`;
  txt += `Total Incorrect Paths (File Verified):   ${totals.totalIncorrectPathsFileVerified}\n`;
  txt += `Total Truly Missing Images:              ${totals.totalMissingImages}\n`;
  txt += `Total Invalid or Corrupted Images:       ${totals.totalInvalidOrCorrupted}\n`;
  txt += `Total Duplicate Image Assignments:       ${totals.totalDuplicateAssignments}\n`;
  txt += `Total Unmatched Disk Files:              ${totals.totalUnmatchedDiskFiles}\n\n`;

  txt += `2. CATEGORY-WISE SUMMARY\n`;
  txt += `--------------------------------------------------------------------------------\n`;
  txt += `Category    | Total | Valid | Path Mismatch (File Exists) | Missing | Invalid\n`;
  txt += `------------|-------|-------|-----------------------------|---------|--------\n`;
  for (const [cat, s] of Object.entries(categoryStats)) {
    txt += `${cat.padEnd(11)} | ${String(s.total).padStart(5)} | ${String(s.valid).padStart(5)} | ${String(s.pathMismatchFileExists).padStart(27)} | ${String(s.missing).padStart(7)} | ${String(s.invalid).padStart(7)}\n`;
  }
  txt += `\n`;

  txt += `3. INCORRECT PATHS TO UPDATE (${fixes.length})\n`;
  txt += `--------------------------------------------------------------------------------\n`;
  fixes.forEach((f, idx) => {
    txt += `${idx + 1}. Recipe ID [${f.id}] "${f.name}" (${f.category})\n`;
    txt += `   Current DB URL:  ${f.currentUrl}\n`;
    txt += `   Correct Disk URL: ${f.suggestedUrl}\n`;
    txt += `   Verified File:    ${f.candidateFile} (${f.format}, ${f.size} bytes)\n\n`;
  });

  txt += `4. COMPLETELY MISSING RECIPES (${totals.totalMissingImages})\n`;
  txt += `--------------------------------------------------------------------------------\n`;
  detailedAudit.filter(r => r.verificationStatus === 'MISSING').forEach(m => {
    txt += `- [ID ${m.id}] ${m.name} (${m.category}) -> Expected: ${m.currentImageUrl}\n`;
  });
  txt += `\n`;

  txt += `5. DUPLICATE IMAGE ASSIGNMENTS (${duplicateAssignments.length})\n`;
  txt += `--------------------------------------------------------------------------------\n`;
  if (duplicateAssignments.length === 0) {
    txt += `None. Zero duplicate URLs detected.\n\n`;
  }

  txt += `6. FULL RECIPE VERIFICATION TABLE (ALL 500 RECIPES)\n`;
  txt += `--------------------------------------------------------------------------------\n`;
  txt += `ID   | Category   | Verification Status          | Image URL\n`;
  txt += `--------------------------------------------------------------------------------\n`;
  detailedAudit.forEach(r => {
    txt += `[${String(r.id).padStart(3)}] | ${r.category.padEnd(10)} | ${r.verificationStatus.padEnd(28)} | ${r.currentImageUrl}\n`;
  });

  fs.writeFileSync(txtPath, txt, 'utf-8');

  console.log('Successfully generated:');
  console.log('- ' + jsonPath);
  console.log('- ' + txtPath);

  await pool.end();
}

generateAuditFiles().catch(console.error);
