const fs = require('fs');
const path = require('path');

const rep = require('./missing_images_inspection_report.json');
const missing = rep.results.missing;

const bfFiles = fs.readdirSync('D:/breakfast');
const slFiles = fs.readdirSync('D:/sl');

console.log(`Checking ${missing.length} missing recipes against ${bfFiles.length} BF files and ${slFiles.length} SL files...`);

function cleanStr(s) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const matches = [];

missing.forEach(m => {
  const mClean = cleanStr(m.name);
  const mTokens = m.name.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2);

  // Check BF
  if (m.category === 'Breakfast') {
    bfFiles.forEach(f => {
      const fClean = cleanStr(f.replace(/\.[^/.]+$/, ''));
      const fTokens = f.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2);
      if (mClean === fClean) {
        matches.push({ recipe: m, file: f, source: 'D:/breakfast', type: 'EXACT' });
      } else if (fClean.includes(mClean) || mClean.includes(fClean)) {
        matches.push({ recipe: m, file: f, source: 'D:/breakfast', type: 'SUBSTRING' });
      }
    });
  }

  // Check SL
  slFiles.forEach(f => {
    const fClean = cleanStr(f.replace(/\.[^/.]+$/, ''));
    if (mClean === fClean) {
      matches.push({ recipe: m, file: f, source: 'D:/sl', type: 'EXACT' });
    } else if (fClean.includes(mClean) || mClean.includes(fClean)) {
      matches.push({ recipe: m, file: f, source: 'D:/sl', type: 'SUBSTRING' });
    }
  });
});

console.log(`Found ${matches.length} matches:`);
matches.forEach(match => {
  console.log(`[${match.recipe.id}] ${match.recipe.name} (${match.recipe.category}) -> ${match.file} [${match.source}] (${match.type})`);
});
