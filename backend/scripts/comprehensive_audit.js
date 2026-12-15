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

async function comprehensiveAudit() {
  const [allRecipes] = await pool.query('SELECT * FROM recipes ORDER BY id');

  // Load all physical files
  const categoryFiles = {};
  for (const cat of categories) {
    const dir = path.join(pubRoot, 'images', 'recipes', cat);
    const files = fs.readdirSync(dir);
    categoryFiles[cat] = files.map(filename => {
      const fullPath = path.join(dir, filename);
      const stat = fs.statSync(fullPath);
      const header = checkImageHeader(fullPath);
      return {
        filename,
        fullPath,
        size: stat.size,
        valid: stat.size > 0 && header.valid,
        format: header.format,
        normName: normalizeKey(path.basename(filename, path.extname(filename)))
      };
    });
  }

  const detailedAudit = [];
  const fixes = [];

  for (const r of allRecipes) {
    const cat = r.category;
    const catLower = (cat || '').toLowerCase();
    const rawUrl = r.image_url;

    let status = 'UNKNOWN';
    let fileFound = null;
    let actualFilePath = null;
    let fix = null;

    if (!rawUrl || rawUrl.trim() === '') {
      status = 'MISSING_PATH';
    } else {
      const normalizedUrl = rawUrl.replace(/\\+/g, '/');
      const relPath = normalizedUrl.replace(/^\/+/, '');
      actualFilePath = path.join(pubRoot, relPath.replace(/\//g, path.sep));

      // 1. Direct path check
      if (fs.existsSync(actualFilePath)) {
        const stat = fs.statSync(actualFilePath);
        const header = checkImageHeader(actualFilePath);
        if (stat.size > 0 && header.valid) {
          status = 'EXACT_VALID';
          fileFound = path.basename(actualFilePath);
        } else {
          status = 'CORRUPTED';
        }
      } else {
        // 2. Check if file exists under normalized name in category folder
        const catList = categoryFiles[catLower] || [];
        const urlBaseNorm = normalizeKey(path.basename(normalizedUrl, path.extname(normalizedUrl)));
        const recipeNameNorm = normalizeKey(r.name);

        const candidate = catList.find(f => f.valid && (f.normName === urlBaseNorm || f.normName === recipeNameNorm));
        if (candidate) {
          status = 'PATH_MISMATCH_FILE_EXISTS';
          fileFound = candidate.filename;
          fix = {
            currentUrl: rawUrl,
            correctedUrl: `/images/recipes/${catLower}/${candidate.filename}`,
            candidateFile: candidate.filename,
            format: candidate.format,
            size: candidate.size
          };
          fixes.push({
            id: r.id,
            name: r.name,
            category: r.category,
            currentUrl: rawUrl,
            correctedUrl: fix.correctedUrl,
            filename: candidate.filename,
            size: candidate.size,
            format: candidate.format
          });
        } else {
          status = 'COMPLETELY_MISSING';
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
      fileFound,
      fix
    });
  }

  console.log('=== DETAILED AUDIT RESULTS ===');
  console.log('Total Recipes:', allRecipes.length);
  console.log('Exact Valid Matches:', detailedAudit.filter(r => r.verificationStatus === 'EXACT_VALID').length);
  console.log('Path Mismatches (File Exists on Disk!):', detailedAudit.filter(r => r.verificationStatus === 'PATH_MISMATCH_FILE_EXISTS').length);
  console.log('Completely Missing on Disk:', detailedAudit.filter(r => r.verificationStatus === 'COMPLETELY_MISSING').length);
  console.log('Corrupted/Empty:', detailedAudit.filter(r => r.verificationStatus === 'CORRUPTED').length);

  console.log('\n--- PATH MISMATCHES THAT CAN BE UPDATED TO VALID WORKING FILES ---');
  fixes.forEach(f => {
    console.log(`[${f.id}] ${f.name} (${f.category})`);
    console.log(`   Current in DB: ${f.currentUrl}`);
    console.log(`   Found on Disk: ${f.correctedUrl} (${f.format}, ${f.size} bytes)`);
  });

  console.log('\n--- COMPLETELY MISSING ON DISK ---');
  detailedAudit.filter(r => r.verificationStatus === 'COMPLETELY_MISSING').forEach(m => {
    console.log(`[${m.id}] ${m.name} (${m.category}) -> Expected: ${m.currentImageUrl}`);
  });

  await pool.end();
}

comprehensiveAudit().catch(console.error);
