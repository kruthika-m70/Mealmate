const fs = require('fs');
const path = require('path');

const rep = require('./missing_images_inspection_report.json');
const missing = rep.results.missing;

const bfFiles = fs.readdirSync('D:/breakfast');
const slFiles = fs.readdirSync('D:/sl');

const pool = [
  ...bfFiles.map(f => ({ name: f, dir: 'D:/breakfast', folder: 'breakfast' })),
  ...slFiles.map(f => ({ name: f, dir: 'D:/sl', folder: 'sl' }))
];

const stopWords = new Set(['and', 'with', 'the', 'for', 'bowl', 'plate', 'dish', 'breakfast', 'dinner', 'snack', 'snacks', 'lunch']);

function getTokens(str) {
  return str.toLowerCase().replace(/\.[^/.]+$/, '').replace(/[^a-z0-9]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !stopWords.has(w));
}

console.log('--- COMPREHENSIVE PAIRWISE COMPARISON ---');
const potentialMatches = [];

for (const m of missing) {
  const mTokens = getTokens(m.name);
  const candidates = [];

  for (const f of pool) {
    // Only search allowed folders
    if (m.category !== 'Breakfast' && f.folder === 'breakfast') continue;

    const fTokens = getTokens(f.name);
    const shared = mTokens.filter(t => fTokens.includes(t));

    if (shared.length > 0) {
      const jaccard = shared.length / (new Set([...mTokens, ...fTokens])).size;
      candidates.push({
        file: f.name,
        dir: f.dir,
        folder: f.folder,
        shared,
        jaccard
      });
    }
  }

  candidates.sort((a, b) => b.jaccard - a.jaccard);
  potentialMatches.push({
    id: m.id,
    name: m.name,
    category: m.category,
    expectedFilename: m.expectedFilename,
    candidates: candidates.slice(0, 3)
  });
}

potentialMatches.forEach(p => {
  console.log(`\n[${p.id}] ${p.name} (${p.category}) -> Expected: ${p.expectedFilename}`);
  if (p.candidates.length === 0) {
    console.log('   No candidates with shared keywords.');
  } else {
    p.candidates.forEach(c => {
      console.log(`   - ${c.file} [${c.folder}] (shared: ${c.shared.join(', ')}, jaccard: ${(c.jaccard * 100).toFixed(0)}%)`);
    });
  }
});
