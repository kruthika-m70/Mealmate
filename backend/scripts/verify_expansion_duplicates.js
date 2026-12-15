/**
 * verify_expansion_duplicates.js
 * Comprehensive pre-import validation script for 236 new MealMate recipes.
 */

const fs = require('fs');
const path = require('path');

const normalize = (str) => {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

function levenshteinDistance(s1, s2) {
  const m = s1.length;
  const n = s2.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s1[i - 1] === s2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }
  return dp[m][n];
}

function stringSimilarity(s1, s2) {
  const longer = s1.length > s2.length ? s1 : s2;
  if (longer.length === 0) return 1.0;
  return (longer.length - levenshteinDistance(s1, s2)) / parseFloat(longer.length);
}

function main() {
  console.log('====================================================');
  console.log('MealMate 236 Expansion Integrity & Duplicate Audit');
  console.log('====================================================\n');

  // 1. Load Existing 264
  const existingPath = path.join(__dirname, '..', 'existing_264_recipes.json');
  if (!fs.existsSync(existingPath)) {
    console.error(`ERROR: Existing recipes file not found at ${existingPath}`);
    process.exit(1);
  }
  const existingRecipes = JSON.parse(fs.readFileSync(existingPath, 'utf8'));
  console.log(`Loaded ${existingRecipes.length} existing recipes from existing_264_recipes.json.`);

  // 2. Load New Datasets
  const b59 = require('./data_breakfast_59.js');
  const l59 = require('./data_lunch_59.js');
  const d59 = require('./data_dinner_59.js');
  const s59 = require('./data_snacks_59.js');

  console.log(`Loaded category datasets:`);
  console.log(`  Breakfast: ${b59.length} (Target: 59)`);
  console.log(`  Lunch:     ${l59.length} (Target: 59)`);
  console.log(`  Dinner:    ${d59.length} (Target: 59)`);
  console.log(`  Snacks:    ${s59.length} (Target: 59)`);

  const proposedRecipes = [...b59, ...l59, ...d59, ...s59];
  console.log(`Total proposed recipes: ${proposedRecipes.length} (Target: 236)\n`);

  if (proposedRecipes.length !== 236) {
    console.error(`ERROR: Expected exactly 236 recipes, but found ${proposedRecipes.length}!`);
    process.exit(1);
  }

  // 3. Exact and Normalized Duplicate Checks
  let errors = [];
  const existingNormalizedMap = new Map();
  for (const r of existingRecipes) {
    const norm = normalize(r.name);
    existingNormalizedMap.set(norm, r);
  }

  const proposedNormalizedMap = new Map();
  const dietaryCounts = { Vegetarian: 0, Vegan: 0, Eggetarian: 0, 'Non-Vegetarian': 0 };
  const categoryCounts = { Breakfast: 0, Lunch: 0, Dinner: 0, Snacks: 0 };

  for (let i = 0; i < proposedRecipes.length; i++) {
    const r = proposedRecipes[i];
    const norm = normalize(r.name);

    // Schema and content validation
    if (!r.name || r.name.trim().length === 0) {
      errors.push(`Recipe at index ${i} has empty name.`);
    }
    if (!r.description || r.description.length < 10) {
      errors.push(`Recipe "${r.name}" has invalid/short description.`);
    }
    if (!['Breakfast', 'Lunch', 'Dinner', 'Snacks'].includes(r.category)) {
      errors.push(`Recipe "${r.name}" has invalid category: ${r.category}`);
    } else {
      categoryCounts[r.category]++;
    }
    if (!['Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian'].includes(r.dietary_type)) {
      errors.push(`Recipe "${r.name}" has invalid dietary_type: ${r.dietary_type}`);
    } else {
      dietaryCounts[r.dietary_type]++;
    }
    if (!Array.isArray(r.ingredients) || r.ingredients.length < 3) {
      errors.push(`Recipe "${r.name}" must have at least 3 ingredients.`);
    }
    if (!Array.isArray(r.instructions) || r.instructions.length < 3) {
      errors.push(`Recipe "${r.name}" must have at least 3 instructions.`);
    }
    if (!Array.isArray(r.cooking_tips) || r.cooking_tips.length < 1) {
      errors.push(`Recipe "${r.name}" must have at least 1 cooking tip.`);
    }
    if (r.calories <= 0 || r.protein < 0 || r.carbohydrates < 0 || r.fat < 0) {
      errors.push(`Recipe "${r.name}" has invalid macronutrients.`);
    }

    // Check collision with existing
    if (existingNormalizedMap.has(norm)) {
      const match = existingNormalizedMap.get(norm);
      errors.push(`DUPLICATE WITH EXISTING: Proposed "${r.name}" matches existing (id: ${match.id}) "${match.name}".`);
    }

    // Check internal duplicate
    if (proposedNormalizedMap.has(norm)) {
      errors.push(`INTERNAL DUPLICATE: Proposed "${r.name}" appears more than once.`);
    }
    proposedNormalizedMap.set(norm, r);
  }

  // 4. Fuzzy Similarity Warning Check (> 90% similar)
  console.log('Running Fuzzy Similarity Check (> 90% normalized character match)...');
  const allExistingNorms = Array.from(existingNormalizedMap.keys());
  let nearMatches = [];
  for (const [norm, r] of proposedNormalizedMap.entries()) {
    for (const exNorm of allExistingNorms) {
      const sim = stringSimilarity(norm, exNorm);
      if (sim > 0.88 && norm !== exNorm) {
        nearMatches.push({
          proposed: r.name,
          existing: existingNormalizedMap.get(exNorm).name,
          similarity: (sim * 100).toFixed(1) + '%'
        });
      }
    }
  }

  if (nearMatches.length > 0) {
    console.log(`\nNotice: Found ${nearMatches.length} high-similarity pairings (for manual review):`);
    nearMatches.forEach(m => console.log(`  - Proposed: "${m.proposed}" <--> Existing: "${m.existing}" (${m.similarity})`));
  } else {
    console.log('No excessive fuzzy similarities detected.\n');
  }

  // 5. Report Statistics
  console.log('\n--- Proposed Category Distribution ---');
  console.log(categoryCounts);
  console.log('\n--- Proposed Dietary Type Distribution ---');
  console.log(dietaryCounts);

  if (errors.length > 0) {
    console.error(`\nAUDIT FAILED WITH ${errors.length} ERRORS:`);
    errors.forEach(e => console.error(`  [X] ${e}`));
    process.exit(1);
  }

  console.log('\n====================================================');
  console.log('AUDIT PASSED! All 236 recipes are 100% valid, unique,');
  console.log('and ready for database insertion.');
  console.log('Target total upon insertion: 264 + 236 = 500 recipes.');
  console.log('====================================================\n');
}

main();
