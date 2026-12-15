const fs = require('fs');
const path = require('path');

const slFiles = JSON.parse(fs.readFileSync('D:/MealMate/backend/scripts/remaining_sl_files.json', 'utf8'));

// Classification heuristic based on culinary dish characteristics:
// Snacks: bites, balls, bars, nuggets, chips, crackers, dips, snack, parfait, cups, rolls, toast bites, trail mix, energy bites, fritters, cutlets, etc.
// Dinner: casserole, lasagna, risotto, bake, stew, curry, dinner plate, soup, stuffed peppers, zucchini boats, skillet, pasta, skillet, etc.

const snacksKeywords = /bites|balls|bars|nuggets|chips|crackers|dip|snack|parfait|cups|toast bites|trail mix|energy bites|fritters|cutlets|fingers|tartlets|croquettes|pinwheels|chaat|popcorn/i;

const dinnerKeywords = /casserole|lasagna|risotto|bake|stew|curry|dinner|soup|stuffed|boats|pasta|skillet|pilaf|curd rice|rolls|pie|roast|asparagus|wrap/i;

const classified = slFiles.map(f => {
  let category = 'Uncertain';
  if (snacksKeywords.test(f)) {
    category = 'Snacks';
  } else if (dinnerKeywords.test(f)) {
    category = 'Dinner';
  } else {
    // Check specific dish names
    if (/salad/i.test(f)) {
      category = 'Dinner'; // or snack salad
    } else if (/edamame|seed|almond/i.test(f)) {
      category = 'Snacks';
    } else {
      category = 'Dinner'; // default main meal dish
    }
  }
  return { file: f, category };
});

const dinnerFiles = classified.filter(c => c.category === 'Dinner').map(c => c.file);
const snacksFiles = classified.filter(c => c.category === 'Snacks').map(c => c.file);
const uncertainFiles = classified.filter(c => c.category === 'Uncertain').map(c => c.file);

console.log(`Classified 115 remaining files:`);
console.log(`- Dinner images: ${dinnerFiles.length}`);
console.log(`- Snacks images: ${snacksFiles.length}`);
console.log(`- Uncertain images: ${uncertainFiles.length}`);

fs.writeFileSync('D:/MealMate/backend/scripts/classified_dinner_files.json', JSON.stringify(dinnerFiles, null, 2));
fs.writeFileSync('D:/MealMate/backend/scripts/classified_snacks_files.json', JSON.stringify(snacksFiles, null, 2));

console.log('\nSample Dinner files (10):', dinnerFiles.slice(0, 10));
console.log('\nSample Snacks files (10):', snacksFiles.slice(0, 10));
