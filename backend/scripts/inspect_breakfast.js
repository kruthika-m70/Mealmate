const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

function scan(dir) {
  let results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      results.push(...scan(full));
    } else if (/\.(jpe?g|png|webp)$/i.test(e.name)) {
      results.push({
        filename: e.name,
        fullPath: full,
        extension: path.extname(e.name).toLowerCase(),
        size: fs.statSync(full).size
      });
    }
  }
  return results;
}

function normalize(str) {
  return str
    .toLowerCase()
    .replace(/^\.\s*/, '')
    .replace(/\.(jpe?g|png|webp)(\.png)?$/i, '')
    .replace(/[-_&]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(str) {
  return normalize(str).split(' ').filter(Boolean);
}

async function inspectBreakfast() {
  const sourceFiles = scan('D:/breakfast');
  const destDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'breakfast');
  const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');

  const [recipes] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category = "Breakfast" ORDER BY id'
  );

  console.log(`=== BREAKFAST RECIPE & IMAGE INSPECTION ===`);
  console.log(`Source images found: ${sourceFiles.length}`);
  console.log(`Total Breakfast recipes in DB: ${recipes.length}`);
  console.log(`Destination folder: ${destDir}`);
  console.log(`Destination exists: ${fs.existsSync(destDir)}`);

  // Analyze destination folder
  const destFiles = fs.existsSync(destDir) ? fs.readdirSync(destDir) : [];
  console.log(`Existing files in destination: ${destFiles.length}`);

  // Check existing images for recipes
  const recipesWithValidExistingImage = [];
  const recipesMissingImage = [];

  for (const r of recipes) {
    let valid = false;
    let diskPath = null;
    if (r.image_url) {
      diskPath = path.join(pubRoot, r.image_url.replace(/^\//, ''));
      if (fs.existsSync(diskPath) && fs.statSync(diskPath).size > 0) {
        valid = true;
      }
    }
    if (valid) {
      recipesWithValidExistingImage.push({ ...r, diskPath });
    } else {
      recipesMissingImage.push({ ...r, diskPath });
    }
  }

  console.log(`Recipes with valid existing image on disk: ${recipesWithValidExistingImage.length}`);
  console.log(`Recipes missing image on disk: ${recipesMissingImage.length}`);

  // Matching algorithm
  const classifiedSource = sourceFiles.map(s => {
    const norm = normalize(s.filename);
    const tokens = tokenize(s.filename);
    return {
      ...s,
      norm,
      tokens,
      tokenSet: new Set(tokens)
    };
  });

  // Check duplicates in sourceFiles by file size or filename
  const filenameCounts = {};
  const sizeMap = {};
  const duplicateFiles = [];
  for (const s of sourceFiles) {
    filenameCounts[s.filename] = (filenameCounts[s.filename] || 0) + 1;
    if (!sizeMap[s.size]) sizeMap[s.size] = [];
    sizeMap[s.size].push(s);
  }
  for (const [size, list] of Object.entries(sizeMap)) {
    if (list.length > 1) {
      duplicateFiles.push({ size, files: list.map(l => l.fullPath) });
    }
  }

  // Attempt matching for recipes
  const matchReport = [];
  const usedSourceFiles = new Set();

  for (const r of recipes) {
    const rNorm = normalize(r.name);
    const rTokens = tokenize(r.name);
    const rTokenSet = new Set(rTokens);

    let matchStatus = 'No image found';
    let matchedSource = null;
    let candidateMatches = [];

    // Check exact match
    const exact = classifiedSource.find(s => s.norm === rNorm);
    if (exact) {
      matchStatus = 'Exact match';
      matchedSource = exact;
    } else {
      // Check permutation match
      const perm = classifiedSource.find(s => {
        return s.tokens.length === rTokens.length && s.tokens.every(t => rTokenSet.has(t));
      });
      if (perm) {
        matchStatus = 'Strong match (Permutation)';
        matchedSource = perm;
      } else {
        // Fluff / superset match (e.g. "Breakfast Bowl" vs "Breakfast Bowl", minor fluff like "and", "with", "style")
        const fluffWords = new Set(['and', 'with', 'style', 'fresh', 'homemade', 'healthy']);
        const fluff = classifiedSource.find(s => {
          const extra = s.tokens.filter(t => !rTokenSet.has(t));
          const missing = rTokens.filter(t => !s.tokenSet.has(t));
          return extra.every(t => fluffWords.has(t)) && missing.length === 0;
        });
        if (fluff) {
          matchStatus = 'Strong match (Fluff words)';
          matchedSource = fluff;
        } else {
          // Check overlap / close candidate
          const candidates = classifiedSource.map(s => {
            const overlap = rTokens.filter(t => t.length > 2 && s.tokenSet.has(t));
            return { source: s, overlapCount: overlap.length, overlap };
          }).filter(c => c.overlapCount >= 2);
          candidates.sort((a, b) => b.overlapCount - a.overlapCount);

          if (candidates.length > 0) {
            candidateMatches = candidates;
            // Let's see if top candidate has high percentage of words
            const top = candidates[0];
            const rSigWords = rTokens.filter(t => t.length > 2 && !fluffWords.has(t));
            const sSigWords = top.source.tokens.filter(t => t.length > 2 && !fluffWords.has(t));
            if (top.overlapCount >= Math.min(rSigWords.length, sSigWords.length) - 1 && top.overlapCount >= 3) {
              matchStatus = 'Strong match (High word overlap)';
              matchedSource = top.source;
            } else {
              matchStatus = 'Uncertain – skip';
            }
          }
        }
      }
    }

    if (matchedSource) {
      usedSourceFiles.add(matchedSource.filename);
    }

    matchReport.push({
      id: r.id,
      name: r.name,
      dietary_type: r.dietary_type,
      current_image_url: r.image_url,
      existingImageValid: recipesWithValidExistingImage.some(e => e.id === r.id),
      matchedSource: matchedSource ? matchedSource.filename : null,
      matchedSourceFullPath: matchedSource ? matchedSource.fullPath : null,
      matchedSourceExt: matchedSource ? matchedSource.extension : null,
      proposedDestFile: matchedSource ? `recipe_${r.id}${matchedSource.extension}` : null,
      proposedDestPath: matchedSource ? path.join(destDir, `recipe_${r.id}${matchedSource.extension}`) : null,
      proposedImageUrl: matchedSource ? `/images/recipes/breakfast/recipe_${r.id}${matchedSource.extension}` : null,
      matchStatus,
      candidateMatches: candidateMatches.slice(0, 3).map(c => ({ file: c.source.filename, overlap: c.overlap }))
    });
  }

  const unmatchedSourceFiles = sourceFiles.filter(s => !usedSourceFiles.has(s.filename));

  const summary = {
    totalSourceImages: sourceFiles.length,
    totalRecipes: recipes.length,
    recipesWithValidExistingImage: recipesWithValidExistingImage.length,
    recipesMissingImage: recipesMissingImage.length,
    exactMatches: matchReport.filter(m => m.matchStatus === 'Exact match').length,
    strongMatches: matchReport.filter(m => m.matchStatus.startsWith('Strong match')).length,
    uncertainMatches: matchReport.filter(m => m.matchStatus.startsWith('Uncertain')).length,
    noImageFound: matchReport.filter(m => m.matchStatus === 'No image found').length,
    usedSourceFilesCount: usedSourceFiles.size,
    unmatchedSourceFilesCount: unmatchedSourceFiles.length,
    duplicateSourceFilesByHashOrSize: duplicateFiles,
    sourceFiles,
    matchReport,
    unmatchedSourceFiles
  };

  fs.writeFileSync('D:/MealMate/backend/scripts/breakfast_inspection_report.json', JSON.stringify(summary, null, 2));

  console.log(`\nInspection Summary written to breakfast_inspection_report.json`);
  console.log(`- Exact matches: ${summary.exactMatches}`);
  console.log(`- Strong matches: ${summary.strongMatches}`);
  console.log(`- Uncertain matches: ${summary.uncertainMatches}`);
  console.log(`- No image found: ${summary.noImageFound}`);
  console.log(`- Unmatched source files: ${summary.unmatchedSourceFilesCount}`);

  await pool.end();
}

inspectBreakfast().catch(console.error);
