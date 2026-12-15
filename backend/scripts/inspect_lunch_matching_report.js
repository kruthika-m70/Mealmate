const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

function normalizeStrict(str) {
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
  return normalizeStrict(str).split(' ').filter(Boolean);
}

async function inspectAndReport() {
  const destDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');
  const destExists = fs.existsSync(destDir);
  const destFiles = destExists ? fs.readdirSync(destDir) : [];

  const slDir = 'D:/sl';
  const slFiles = fs.readdirSync(slDir);

  // Read all Lunch recipes from MySQL
  const [recipes] = await pool.query(
    'SELECT id, name, category, image_url, dietary_type FROM recipes WHERE category = "Lunch" ORDER BY id'
  );

  console.log(`=== MealMate Lunch Image Inspection ===`);
  console.log(`Source Folder: ${slDir} (Exists: ${fs.existsSync(slDir)}, Total files: ${slFiles.length})`);
  console.log(`Destination Folder: ${destDir} (Exists: ${destExists}, Existing files: ${destFiles.length})`);
  console.log(`Total Lunch Recipes in MySQL: ${recipes.length}\n`);

  // Classify slFiles
  const classifiedSl = slFiles.map(file => {
    const norm = normalizeStrict(file);
    const tokens = tokenize(file);
    const ext = path.extname(file).toLowerCase();
    return {
      file,
      norm,
      tokens,
      tokenSet: new Set(tokens),
      ext
    };
  });

  const matchingTable = [];
  const matchedSlFiles = new Set();

  for (const r of recipes) {
    const rNorm = normalizeStrict(r.name);
    const rTokens = tokenize(r.name);
    const rTokenSet = new Set(rTokens);

    let matchType = 'No Match';
    let matchedFile = '-';

    // 1. Exact match
    const exact = classifiedSl.find(f => f.norm === rNorm);
    if (exact) {
      matchType = 'Exact Match';
      matchedFile = exact.file;
    } else {
      // 2. Word permutation match
      const perm = classifiedSl.find(f => f.tokens.length === rTokens.length && f.tokens.every(t => rTokenSet.has(t)));
      if (perm) {
        matchType = 'Permutation Match';
        matchedFile = perm.file;
      } else {
        // 3. Superset / fluff match
        const fluffWords = new Set(['baked', 'with', 'and', 'bowl', 'plate', 'fresh', 'homemade', 'healthy', 'style']);
        const fluff = classifiedSl.find(f => {
          const diff1 = f.tokens.filter(t => !rTokenSet.has(t));
          const diff2 = rTokens.filter(t => !f.tokenSet.has(t));
          return diff1.every(t => fluffWords.has(t)) && diff2.length === 0;
        });
        if (fluff) {
          matchType = 'Fluff/Superset Match';
          matchedFile = fluff.file;
        } else {
          // 4. Semantic / Key Ingredient Match
          const keyMatches = classifiedSl.filter(f => {
            const overlap = rTokens.filter(t => t.length > 2 && f.tokenSet.has(t));
            return overlap.length >= 2;
          });
          if (keyMatches.length > 0) {
            // Sort by overlap count
            keyMatches.sort((a, b) => {
              const aOverlap = rTokens.filter(t => a.tokenSet.has(t)).length;
              const bOverlap = rTokens.filter(t => b.tokenSet.has(t)).length;
              return bOverlap - aOverlap;
            });
            matchType = 'Possible Match (Shared Ingredients)';
            matchedFile = keyMatches[0].file;
          }
        }
      }
    }

    if (matchedFile !== '-') {
      matchedSlFiles.add(matchedFile);
    }

    // Check if existing image exists in destination folder
    const existingFileName = r.image_url ? path.basename(r.image_url) : '';
    const fileExistsInDest = existingFileName ? fs.existsSync(path.join(destDir, existingFileName)) : false;

    matchingTable.push({
      id: r.id,
      name: r.name,
      matchedFile,
      matchType,
      existingImageUrl: r.image_url || 'NULL',
      existsInDest: fileExistsInDest ? 'Yes' : 'No'
    });
  }

  const unmatchedSlFiles = slFiles.filter(f => !matchedSlFiles.has(f));
  const recipesWithoutMatch = matchingTable.filter(m => m.matchType === 'No Match');
  const exactMatches = matchingTable.filter(m => m.matchType === 'Exact Match');
  const permMatches = matchingTable.filter(m => m.matchType === 'Permutation Match');
  const fluffMatches = matchingTable.filter(m => m.matchType === 'Fluff/Superset Match');
  const possibleMatches = matchingTable.filter(m => m.matchType.startsWith('Possible Match'));

  const report = {
    totalSlFiles: slFiles.length,
    totalLunchRecipes: recipes.length,
    exactMatchesCount: exactMatches.length,
    permMatchesCount: permMatches.length,
    fluffMatchesCount: fluffMatches.length,
    possibleMatchesCount: possibleMatches.length,
    recipesWithoutMatchCount: recipesWithoutMatch.length,
    unmatchedSlFilesCount: unmatchedSlFiles.length,
    exactMatches,
    permMatches,
    fluffMatches,
    possibleMatches,
    recipesWithoutMatch,
    unmatchedSlFiles,
    matchingTable
  };

  fs.writeFileSync('d:/MealMate/backend/scripts/inspection_report.json', JSON.stringify(report, null, 2));
  console.log(`Inspection Complete:`);
  console.log(`- Exact matches: ${exactMatches.length}`);
  console.log(`- Permutation matches: ${permMatches.length}`);
  console.log(`- Fluff/Superset matches: ${fluffMatches.length}`);
  console.log(`- Possible/Ingredient matches: ${possibleMatches.length}`);
  console.log(`- Recipes without match: ${recipesWithoutMatch.length}`);
  console.log(`- Unmatched SL files: ${unmatchedSlFiles.length}`);

  await pool.end();
}

inspectAndReport().catch(console.error);
