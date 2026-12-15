const fs = require('fs');
const files = JSON.parse(fs.readFileSync('D:/MealMate/backend/scripts/remaining_sl_files.json', 'utf8'));

console.log('Total remaining files:', files.length);
files.sort().forEach((f, i) => {
  console.log(`${i+1}: ${f}`);
});
