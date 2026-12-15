const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

function norm(s) {
  return s.toLowerCase()
    .replace(/^\.\s*/, '')
    .replace(/\.(jpe?g|png|webp)(\.png)?$/i, '')
    .replace(/[-_&]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(s) {
  return norm(s).split(' ').filter(t => t.length > 2);
}

function getFileDietary(f) {
  const c = norm(f);
  if (/chicken|turkey|salmon|fish|prawn|tuna|meat/i.test(c)) return 'Non-Vegetarian';
  if (/\beggs?\b/i.test(c) && !/eggplant/i.test(c)) return 'Eggetarian';
  if (/paneer|cheese|yogurt|curd|milk|butter|ghee|ricotta|feta|halloumi|cream/i.test(c)) return 'Vegetarian';
  return 'Vegan';
}

function isDietaryCompatible(recipeDiet, fileDiet) {
  if (recipeDiet === 'Vegan') return fileDiet === 'Vegan';
  if (recipeDiet === 'Vegetarian') return fileDiet === 'Vegetarian' || fileDiet === 'Vegan';
  if (recipeDiet === 'Eggetarian') return fileDiet === 'Eggetarian';
  if (recipeDiet === 'Non-Vegetarian') return fileDiet === 'Non-Vegetarian';
  return false;
}

async function matchAll() {
  const missingDinner = JSON.parse(fs.readFileSync('D:/MealMate/backend/scripts/missing_dinner.json', 'utf8'));
  const missingSnacks = JSON.parse(fs.readFileSync('D:/MealMate/backend/scripts/missing_snacks.json', 'utf8'));
  const remainingSl = JSON.parse(fs.readFileSync('D:/MealMate/backend/scripts/remaining_sl_files.json', 'utf8'));

  // Fetch ingredients for missing recipes to improve matching accuracy
  for (const r of missingDinner) {
    const [ings] = await pool.query(
      'SELECT i.name FROM recipe_ingredients ri JOIN ingredients i ON ri.ingredient_id = i.id WHERE ri.recipe_id = ?',
      [r.id]
    );
    r.ingredients = ings.map(x => x.name);
  }

  for (const r of missingSnacks) {
    const [ings] = await pool.query(
      'SELECT i.name FROM recipe_ingredients ri JOIN ingredients i ON ri.ingredient_id = i.id WHERE ri.recipe_id = ?',
      [r.id]
    );
    r.ingredients = ings.map(x => x.name);
  }

  // Classify all remaining SL files
  const classifiedSl = remainingSl.map(f => ({
    file: f,
    norm: norm(f),
    tokens: tokenize(f),
    dietary: getFileDietary(f),
    ext: path.extname(f).toLowerCase()
  }));

  // Separate SL files into Dinner candidates and Snacks candidates
  const snacksKeywords = /bites|balls|bars|nuggets|chips|crackers|dip|snack|parfait|cups|toast bites|trail mix|energy bites|fritters|cutlets|fingers|tartlets|croquettes|pinwheels|chaat|popcorn/i;

  const dinnerSlFiles = classifiedSl.filter(f => !snacksKeywords.test(f.file));
  const snacksSlFiles = classifiedSl.filter(f => snacksKeywords.test(f.file));

  console.log(`Dinner SL files available: ${dinnerSlFiles.length}`);
  console.log(`Snacks SL files available: ${snacksSlFiles.length}`);

  // Matching function
  function matchCategory(recipes, candidateFiles) {
    const assigned = [];
    const usedFiles = new Set();

    // 1. Exact & near-exact
    for (const r of recipes) {
      const rNorm = norm(r.name);
      const rTokens = tokenize(r.name);
      const rTokenSet = new Set(rTokens);

      let bestMatch = null;
      let highestScore = 0;
      let confidence = 'None';

      for (const f of candidateFiles) {
        if (usedFiles.has(f.file)) continue;
        if (!isDietaryCompatible(r.dietary_type, f.dietary)) continue;

        // Exact match
        if (rNorm === f.norm) {
          bestMatch = f;
          highestScore = 100;
          confidence = 'Exact match';
          break;
        }

        // Permutation of all significant tokens
        if (rTokens.length === f.tokens.length && rTokens.every(t => f.tokens.includes(t))) {
          bestMatch = f;
          highestScore = 90;
          confidence = 'Strong match (Permutation)';
          break;
        }

        // Token overlap
        const overlap = rTokens.filter(t => f.tokens.includes(t));
        const ingOverlap = (r.ingredients || []).filter(ing => f.norm.includes(norm(ing)));

        let score = (overlap.length * 5) + (ingOverlap.length * 2);

        // Fluff words check
        const fluff = ['baked', 'with', 'and', 'bowl', 'plate', 'fresh', 'homemade', 'healthy', 'style'];
        const extraTokens = f.tokens.filter(t => !rTokenSet.has(t));
        if (extraTokens.length > 0 && extraTokens.every(t => fluff.includes(t)) && overlap.length >= 2) {
          score += 10;
        }

        // Dish type bonus
        if (/casserole/i.test(rNorm) && /casserole/i.test(f.norm)) score += 8;
        if (/lasagna/i.test(rNorm) && /lasagna/i.test(f.norm)) score += 8;
        if (/risotto/i.test(rNorm) && /risotto/i.test(f.norm)) score += 8;
        if (/pasta/i.test(rNorm) && /pasta/i.test(f.norm)) score += 8;
        if (/stew|soup/i.test(rNorm) && /stew|soup/i.test(f.norm)) score += 8;
        if (/curry/i.test(rNorm) && /curry/i.test(f.norm)) score += 6;
        if (/stuffed/i.test(rNorm) && /stuffed/i.test(f.norm)) score += 8;
        if (/bake/i.test(rNorm) && /bake/i.test(f.norm)) score += 6;
        if (/cutlet|patties/i.test(rNorm) && /cutlet|patties/i.test(f.norm)) score += 8;
        if (/bites|balls/i.test(rNorm) && /bites|balls/i.test(f.norm)) score += 8;
        if (/nuggets/i.test(rNorm) && /nuggets/i.test(f.norm)) score += 8;
        if (/chips|crackers/i.test(rNorm) && /chips|crackers/i.test(f.norm)) score += 8;

        if (score > highestScore && score >= 8) {
          highestScore = score;
          bestMatch = f;
          confidence = score >= 15 ? 'Strong match' : 'Good match';
        }
      }

      if (bestMatch) {
        usedFiles.add(bestMatch.file);
        assigned.push({
          id: r.id,
          name: r.name,
          dietary: r.dietary_type,
          file: bestMatch.file,
          fileDietary: bestMatch.dietary,
          confidence,
          score: highestScore
        });
      } else {
        assigned.push({
          id: r.id,
          name: r.name,
          dietary: r.dietary_type,
          file: null,
          confidence: 'No confident match',
          score: 0
        });
      }
    }

    const matched = assigned.filter(a => a.file);
    const unmatched = assigned.filter(a => !a.file);
    const unusedFiles = candidateFiles.filter(f => !usedFiles.has(f.file)).map(f => f.file);

    return { matched, unmatched, unusedFiles, usedFiles: Array.from(usedFiles) };
  }

  const dinnerResults = matchCategory(missingDinner, dinnerSlFiles);
  const snacksResults = matchCategory(missingSnacks, snacksSlFiles);

  console.log(`\n=== DINNER MATCHING RESULTS ===`);
  console.log(`Missing Dinner recipes: ${missingDinner.length}`);
  console.log(`Matched Dinner recipes: ${dinnerResults.matched.length}`);
  console.log(`Unmatched Dinner recipes: ${dinnerResults.unmatched.length}`);
  console.log(`Unused Dinner SL files: ${dinnerResults.unusedFiles.length}`);

  console.log(`\n=== SNACKS MATCHING RESULTS ===`);
  console.log(`Missing Snacks recipes: ${missingSnacks.length}`);
  console.log(`Matched Snacks recipes: ${snacksResults.matched.length}`);
  console.log(`Unmatched Snacks recipes: ${snacksResults.unmatched.length}`);
  console.log(`Unused Snacks SL files: ${snacksResults.unusedFiles.length}`);

  fs.writeFileSync('D:/MealMate/backend/scripts/dinner_match_results.json', JSON.stringify(dinnerResults, null, 2));
  fs.writeFileSync('D:/MealMate/backend/scripts/snacks_match_results.json', JSON.stringify(snacksResults, null, 2));

  await pool.end();
}

matchAll().catch(console.error);
