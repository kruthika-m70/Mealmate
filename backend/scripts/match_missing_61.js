const fs = require('fs');
const path = require('path');

const rep = require('./missing_images_inspection_report.json');
const missing = rep.results.missing;

const bfDir = 'D:/breakfast';
const slDir = 'D:/sl';

function getFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).map(f => ({
    name: f,
    path: path.join(dir, f),
    cleanName: f.toLowerCase().replace(/\.[^/.]+$/, '').replace(/[^a-z0-9]/g, '')
  }));
}

const bfFiles = getFiles(bfDir);
const slFiles = getFiles(slDir);

function clean(str) {
  return str.toLowerCase().replace(/\.[^/.]+$/, '').replace(/[^a-z0-9]/g, '');
}

function getTokens(str) {
  return str.toLowerCase().replace(/\.[^/.]+$/, '').replace(/[^a-z0-9]/g, ' ').split(/\s+/).filter(w => w.length > 2);
}

const report = [];

for (const m of missing) {
  const mClean = clean(m.name);
  const mTokens = getTokens(m.name);

  // Search in appropriate folder:
  // For Breakfast: search D:/breakfast first, then D:/sl
  // For Dinner & Snacks: search D:/sl
  const searchPool = m.category === 'Breakfast' 
    ? [...bfFiles.map(f => ({ ...f, source: 'D:/breakfast' })), ...slFiles.map(f => ({ ...f, source: 'D:/sl' }))]
    : slFiles.map(f => ({ ...f, source: 'D:/sl' }));

  let exactMatch = null;
  let strongMatch = null;
  const partialMatches = [];

  for (const f of searchPool) {
    if (f.cleanName === mClean) {
      exactMatch = f;
      break;
    }
  }

  if (!exactMatch) {
    // Check for strong matches
    for (const f of searchPool) {
      // Check token containment
      const fTokens = getTokens(f.name);
      
      // If file clean name contains recipe clean name or vice versa
      if (f.cleanName.includes(mClean) || mClean.includes(f.cleanName)) {
        if (!strongMatch) strongMatch = f;
      }

      // Check token match percentage
      const matchCount = mTokens.filter(t => fTokens.includes(t)).length;
      const ratio = matchCount / Math.max(mTokens.length, 1);
      if (ratio >= 0.75) {
        if (!strongMatch) strongMatch = f;
      } else if (ratio >= 0.5) {
        partialMatches.push({ file: f, ratio, matchCount });
      }
    }
  }

  let matchStatus = 'No matching source image';
  let matchedFile = null;

  if (exactMatch) {
    matchStatus = 'Exact match';
    matchedFile = exactMatch;
  } else if (strongMatch) {
    matchStatus = 'Strong match';
    matchedFile = strongMatch;
  }

  report.push({
    id: m.id,
    name: m.name,
    category: m.category,
    expectedFilename: m.expectedFilename,
    matchStatus,
    matchedFile: matchedFile ? matchedFile.name : null,
    sourcePath: matchedFile ? matchedFile.path : null,
    sourceDir: matchedFile ? matchedFile.source : null,
    partialMatches: partialMatches.map(p => `${p.file.name} (${(p.ratio * 100).toFixed(0)}%)`)
  });
}

console.log('=== MATCHING REPORT SUMMARY ===');
console.log('Total missing recipes evaluated:', report.length);
console.log('Exact matches:', report.filter(r => r.matchStatus === 'Exact match').length);
console.log('Strong matches:', report.filter(r => r.matchStatus === 'Strong match').length);
console.log('No matching source image:', report.filter(r => r.matchStatus === 'No matching source image').length);

console.log('\n--- EXACT MATCHES ---');
report.filter(r => r.matchStatus === 'Exact match').forEach(r => {
  console.log(`[${r.id}] ${r.name} (${r.category}) -> ${r.matchedFile} [${r.sourceDir}]`);
});

console.log('\n--- STRONG MATCHES ---');
report.filter(r => r.matchStatus === 'Strong match').forEach(r => {
  console.log(`[${r.id}] ${r.name} (${r.category}) -> ${r.matchedFile} [${r.sourceDir}]`);
});

console.log('\n--- PARTIAL MATCHES TO REVIEW ---');
report.filter(r => r.matchStatus === 'No matching source image' && r.partialMatches.length > 0).forEach(r => {
  console.log(`[${r.id}] ${r.name} (${r.category}):`);
  r.partialMatches.slice(0, 5).forEach(pm => console.log(`   - ${pm}`));
});

fs.writeFileSync('D:/MealMate/backend/scripts/missing_61_matches.json', JSON.stringify(report, null, 2));
