const fs = require('fs');
const rep = require('./missing_images_inspection_report.json');
const missing = rep.results.missing;

const bfFiles = fs.readdirSync('D:/breakfast');
const slFiles = fs.readdirSync('D:/sl');

function clean(str) {
  return str.toLowerCase().replace(/\.[^/.]+$/, '').replace(/[^a-z0-9]/g, ' ').trim();
}

function words(str) {
  return str.toLowerCase().replace(/\.[^/.]+$/, '').replace(/[^a-z0-9]/g, ' ').split(/\s+/).filter(w => w.length > 2);
}

// Levenshtein distance or word overlap
function getBestCandidate(name, category) {
  const nameWords = words(name);
  const pool = category === 'Breakfast'
    ? [...bfFiles.map(f => ({ name: f, src: 'D:/breakfast' })), ...slFiles.map(f => ({ name: f, src: 'D:/sl' }))]
    : slFiles.map(f => ({ name: f, src: 'D:/sl' }));

  let best = null;
  let bestOverlap = 0;

  for (const item of pool) {
    const itemWords = words(item.name);
    const common = nameWords.filter(w => itemWords.includes(w));
    const overlapScore = common.length / Math.max(nameWords.length, 1);
    if (overlapScore > bestOverlap) {
      bestOverlap = overlapScore;
      best = { file: item.name, src: item.src, score: overlapScore, common };
    }
  }

  return { name, category, best, bestOverlap };
}

console.log('=== CLOSEST CANDIDATE FOR EACH OF THE 61 MISSING RECIPES ===\n');
missing.forEach(m => {
  const res = getBestCandidate(m.name, m.category);
  if (res.best && res.bestOverlap >= 0.4) {
    console.log(`[${m.id}] ${m.name} (${m.category})`);
    console.log(`    -> Closest: ${res.best.file} [${res.best.src}] | Overlap: ${(res.best.score * 100).toFixed(0)}% (matching words: ${res.best.common.join(', ')})`);
  } else {
    console.log(`[${m.id}] ${m.name} (${m.category}) -> NO CLOSE MATCH (best overlap < 40%)`);
  }
});
