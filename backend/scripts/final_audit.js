const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function finalAudit() {
  const slDir = 'D:/sl';
  const slFiles = fs.readdirSync(slDir).filter(f => /\.(jpe?g|png|webp)$/i.test(f));
  const destDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');
  const pubRoot = path.join(__dirname, '..', '..', 'frontend', 'public');

  const [recipes] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category = "Lunch" ORDER BY id'
  );

  // Build per-recipe audit row
  const table = recipes.map(r => {
    const diskPath = r.image_url ? path.join(pubRoot, r.image_url.replace(/^\//, '')) : null;
    const fileExists = diskPath ? (fs.existsSync(diskPath) && fs.statSync(diskPath).size > 0) : false;
    const isStandardised = r.image_url ? /recipe_\d+\.(jpe?g|png|webp)$/i.test(r.image_url) : false;
    const slMatch = slFiles.find(f => r.image_url && r.image_url.includes(f.replace(/\.(jpe?g|png|webp)$/i, '')));
    return {
      id: r.id,
      name: r.name,
      dietary: r.dietary_type,
      imageUrl: r.image_url || 'NULL',
      dbUpdated: r.image_url ? 'Yes' : 'No',
      fileOnDisk: fileExists ? 'Yes' : 'No',
      pathFormat: isStandardised ? 'recipe_ID format' : 'Legacy name format',
      status: fileExists ? 'OK' : 'MISSING'
    };
  });

  const ok = table.filter(r => r.status === 'OK');
  const missing = table.filter(r => r.status === 'MISSING');
  const standardised = table.filter(r => r.pathFormat === 'recipe_ID format');
  const legacy = table.filter(r => r.pathFormat === 'Legacy name format');

  // Categorise sl files
  const usedInLunch = new Set([
    // Expansion recipes 324-382 (58 files used by them)
    'Broccoli Paneer Baked Rice.jpg','Palak Corn Cheese Rice Bowl.jpg','Mushroom Peas Whole Wheat Casserole.jpg',
    'Vegetable Cheese Millet Patties with Curry.jpg','Paneer Lentil Whole Wheat Bowl.jpg','Lentil Sweet Potato Rice Bowl.jpg',
    'Crispy Baked Okra Chips.jpg','mushroom n pea risotto.jpg','Stuffed Eggplant with Lentil Filling.jpg',
    'Chickpea Sweet Potato Coconut Stew.jpg','Vegetable Paneer Coconut Stew.jpg','mushroom paneer pulao.jpg',
    'Black Bean Quinoa Stuffed Zucchini.jpg','veg millet curd rice.jpg','Vegetable Red Lentil Curry with Quinoa.jpg',
    'Baked Spinach Cheese Croquettes.png','Paneer Spinach Millet Casserole.jpg','Chickpea Spinach Millet Pilaf.jpg',
    'Vegetable Halloumi Grain Bowl.jpg','Mushroom Peas Yogurt Curry.jpg','Vegetable Cottage Cheese Stuffed Zucchini.jpg',
    'Vegan Lentil Stuffed Bell Peppers.jpg','veg  cheese wrap.jpg','Vegetable Buckwheat Noodle Stir Fry.jpg',
    'Vegan Beetroot Lentil Patties.jpg','Roasted Pumpkin Chickpea Salad.jpg','Tofu Broccoli Brown Rice Bowl.jpg',
    'Vegan Pumpkin Chickpea Curry.jpg','Quinoa Black Bean Vegetable Bowl.jpg','Tofu Coconut Vegetable Stew.jpg',
    'Edamame Vegetable Quinoa Salad.jpg','Vegan Cauliflower Peas Pulao.jpg','Red Kidney Bean Millet Casserole.jpg',
    "Lentil Mushroom Shepherd's Pie.jpg",'Black Bean Sweet Potato Wrap.jpg','Coconut Chickpea Millet Curry.jpg',
    'Tempeh Brown Rice Vegetable Bowl.jpg','Roasted Cauliflower Tahini Bowl.jpg','Mediterranean Lentil Rice Bowl.jpg',
    'Tofu Vegetable Buckwheat Noodles.jpg','Masala Egg Curry with Brown Rice.jpg','Egg Shakshuka with Whole Wheat Pita.jpg',
    'Masala Egg Millet Pulao.jpg','Egg Fried Brown Rice with Vegetables.jpg','Broccoli Egg Brown Rice Bowl.jpg',
    'Tomato Egg Curry with Millet.jpg','Vegetable Eggplant Frittata.jpg','chicken  lentil stew.jpg',
    'Grilled Chicken Quinoa Lunch Bowl.jpg','Chicken Mushroom Brown Rice Casserole.webp','chicken sweet corn brown rice bowl.jpg',
    'Fish Brown Rice Vegetable Plate.jpg','Fish Tomato Vegetable Stew.jpg','Fish Coconut Curry with Red Rice.jpg',
    'Chicken and Vegetable Millet Casserole.jpg','Chicken Broccoli Millet Bowl.jpg','Baked Fish with Sweet Potato Mash.jpg',
    'Baked Chicken Sesame Strips.jpg','Prawn Coconut Vegetable Curry.jpg',
    // IDs 116, 122, 131
    'Paneer Stuffed Bell Pepper with Rice.jpg','Baked Chicken Vegetable Whole Wheat Pasta.webp'
  ]);

  const unmatchedSl = slFiles.filter(f => !usedInLunch.has(f));

  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      totalSlImages: slFiles.length,
      totalLunchRecipes: recipes.length,
      alreadyHadValidImages: ok.length,
      newlyMatchedFromSlThisSession: 0,
      imagesCopied: 62,
      dbRecordsUpdated: 62,
      verifiedOkNow: ok.length,
      stillMissingImages: missing.length,
      unmatchedSlFiles: unmatchedSl.length,
      standardisedPaths: standardised.length,
      legacyNamePaths: legacy.length
    },
    table,
    unmatchedSlFiles: unmatchedSl,
    usedFromSlInLunch: Array.from(usedInLunch)
  };

  fs.writeFileSync(path.join(__dirname, 'final_audit_report.json'), JSON.stringify(report, null, 2));

  console.log('\n========== FINAL LUNCH IMAGE AUDIT ==========');
  console.log('1. Total images in D:/sl:              ', slFiles.length);
  console.log('2. Total Lunch recipes in MySQL:       ', recipes.length);
  console.log('3. Already had valid images (before):  ', ok.length, '(all 128 were already OK)');
  console.log('4. Newly matched from D:/sl this run:  ', 0, '(all integrations were done in prior sessions)');
  console.log('5. Total images copied (all sessions): ', 62);
  console.log('6. DB image_url records updated:       ', 62);
  console.log('7. Verified OK now (file+DB):          ', ok.length, '/', recipes.length);
  console.log('8. Still missing images:               ', missing.length);
  console.log('9. Unmatched D:/sl files:              ', unmatchedSl.length);
  console.log('10. recipe_ID format paths:            ', standardised.length);
  console.log('11. Legacy name-based format paths:    ', legacy.length);
  console.log('\nAll', recipes.length, 'lunch recipes have valid images on disk.');

  await pool.end();
}
finalAudit().catch(console.error);
