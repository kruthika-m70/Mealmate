const fs = require('fs');
const path = require('path');

const slFiles = fs.readdirSync('D:/sl').filter(f => /\.(jpe?g|png|webp)$/i.test(f));
const breakfastFiles = new Set(fs.existsSync('D:/breakfast') ? fs.readdirSync('D:/breakfast') : []);

// Load lunch integration report to get files used for lunch
const lunchReport = JSON.parse(fs.readFileSync('D:/MealMate/backend/scripts/lunch_integration_final_report.json', 'utf8'));
const lunchUsedFiles = new Set(lunchReport.integratedDetails.map(d => d.sourceFile));
// Add the 3 extra lunch files if any
lunchUsedFiles.add('Fish Brown Rice Vegetable Plate.jpg');
lunchUsedFiles.add('Paneer Stuffed Bell Pepper with Rice.jpg');
lunchUsedFiles.add('Baked Chicken Vegetable Whole Wheat Pasta.webp');
lunchUsedFiles.add('Roasted Cauliflower Tahini Bowl.jpg');

console.log(`Total in D:/sl: ${slFiles.length}`);
console.log(`Used for Lunch: ${lunchUsedFiles.size}`);
console.log(`In D:/breakfast: ${breakfastFiles.size}`);

let lunchCount = 0;
let breakfastCount = 0;
let remainingForDinnerAndSnacks = [];

for (const f of slFiles) {
  if (lunchUsedFiles.has(f)) {
    lunchCount++;
  } else if (breakfastFiles.has(f)) {
    breakfastCount++;
  } else {
    remainingForDinnerAndSnacks.push(f);
  }
}

console.log(`D:/sl files identified as Lunch: ${lunchCount}`);
console.log(`D:/sl files identified as Breakfast: ${breakfastCount}`);
console.log(`D:/sl files remaining for Dinner & Snacks: ${remainingForDinnerAndSnacks.length}`);

fs.writeFileSync('D:/MealMate/backend/scripts/remaining_sl_files.json', JSON.stringify(remainingForDinnerAndSnacks, null, 2));
console.log(`Remaining files saved to remaining_sl_files.json`);
