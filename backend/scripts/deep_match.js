const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function deepMatch() {
  const rep = require('./missing_images_inspection_report.json');
  const missing = rep.results.missing;

  console.log(`Analyzing ${missing.length} missing recipes...`);

  const ids = missing.map(m => m.id);
  const [dbRecipes] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE id IN (?)',
    [ids]
  );

  const recipeMap = new Map();
  dbRecipes.forEach(r => recipeMap.set(r.id, r));

  const bfDir = 'D:/breakfast';
  const slDir = 'D:/sl';

  const bfFiles = fs.existsSync(bfDir) ? fs.readdirSync(bfDir) : [];
  const slFiles = fs.existsSync(slDir) ? fs.readdirSync(slDir) : [];

  console.log(`D:/breakfast has ${bfFiles.length} files`);
  console.log(`D:/sl has ${slFiles.length} files`);

  // Let's create an exhaustive list of all files with their clean names
  const allSourceFiles = [
    ...bfFiles.map(f => ({ name: f, dir: bfDir, folder: 'breakfast', clean: f.toLowerCase().replace(/\.[^/.]+$/, '').replace(/[^a-z0-9]/g, '') })),
    ...slFiles.map(f => ({ name: f, dir: slDir, folder: 'sl', clean: f.toLowerCase().replace(/\.[^/.]+$/, '').replace(/[^a-z0-9]/g, '') }))
  ];

  const results = [];

  for (const m of missing) {
    const dbData = recipeMap.get(m.id) || {};
    const recipeName = m.name;
    const cleanName = recipeName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const tokens = recipeName.toLowerCase().replace(/[^a-z0-9]/g, ' ').split(/\s+/).filter(w => w.length > 2);

    // Candidates
    let bestMatch = null;
    let matchType = 'No matching source image';
    let candidates = [];

    // Filter source files based on category safety:
    // Breakfast can look in D:/breakfast and D:/sl
    // Dinner and Snacks can look in D:/sl (as instructed: D:/sl is mixed lunch/dinner/snacks)
    const validSources = m.category === 'Breakfast'
      ? allSourceFiles
      : allSourceFiles.filter(f => f.folder === 'sl');

    for (const sf of validSources) {
      if (sf.clean === cleanName) {
        bestMatch = sf;
        matchType = 'Exact match';
        break;
      }

      // Check if one contains the other completely
      if (sf.clean.includes(cleanName) || cleanName.includes(sf.clean)) {
        candidates.push({ file: sf, reason: 'Substring match', score: 0.9 });
      }

      // Check token match
      const sfTokens = sf.clean.replace(/[^a-z0-9]/g, ' ').split(/\s+/).filter(w => w.length > 2);
      // Wait, clean has no spaces. Let's tokenize original filename
      const origSfTokens = sf.name.toLowerCase().replace(/\.[^/.]+$/, '').replace(/[^a-z0-9]/g, ' ').split(/\s+/).filter(w => w.length > 2);
      
      const common = tokens.filter(t => origSfTokens.includes(t));
      const score = common.length / Math.max(tokens.length, origSfTokens.length);

      if (score >= 0.6) {
        candidates.push({ file: sf, reason: `Tokens: ${common.join(', ')}`, score });
      }
    }

    if (!bestMatch && candidates.length > 0) {
      candidates.sort((a, b) => b.score - a.score);
      // Let's inspect the top candidate
      const top = candidates[0];
      // Only classify as strong match if score is very high and food type makes sense
      if (top.score >= 0.75) {
        bestMatch = top.file;
        matchType = 'Strong match';
      }
    }

    results.push({
      id: m.id,
      name: m.name,
      category: m.category,
      dietary: dbData.dietary_type,
      expectedFilename: m.expectedFilename,
      currentImageUrl: dbData.image_url,
      matchType,
      bestMatch: bestMatch ? bestMatch.name : null,
      sourceDir: bestMatch ? bestMatch.dir : null,
      candidates: candidates.map(c => `${c.file.name} [${c.file.folder}] (${c.reason}, score=${c.score.toFixed(2)})`)
    });
  }

  console.log('\n================ MATCHING RESULTS ================');
  const exact = results.filter(r => r.matchType === 'Exact match');
  const strong = results.filter(r => r.matchType === 'Strong match');
  const none = results.filter(r => r.matchType === 'No matching source image');

  console.log(`Exact matches: ${exact.length}`);
  console.log(`Strong matches: ${strong.length}`);
  console.log(`No matching source image: ${none.length}`);

  console.log('\n--- EXACT MATCHES ---');
  exact.forEach(r => console.log(`[${r.id}] ${r.name} (${r.category}) -> ${r.bestMatch} in ${r.sourceDir}`));

  console.log('\n--- STRONG MATCHES ---');
  strong.forEach(r => console.log(`[${r.id}] ${r.name} (${r.category}) -> ${r.bestMatch} in ${r.sourceDir}`));

  console.log('\n--- ALL CANDIDATES FOUND ACROSS ALL 61 ---');
  results.filter(r => r.candidates.length > 0).forEach(r => {
    console.log(`\n[${r.id}] ${r.name} (${r.category}, ${r.dietary}):`);
    r.candidates.forEach(c => console.log(`   - ${c}`));
  });

  fs.writeFileSync(path.join(__dirname, 'deep_match_results.json'), JSON.stringify(results, null, 2));

  await pool.end();
}

deepMatch().catch(console.error);
