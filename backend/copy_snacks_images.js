const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
require('dotenv').config();
const { pool } = require('./config/db');

const SOURCE_DIR = 'C:\\Users\\KRUTHIKA M\\OneDrive\\文档';
const DEST_DIR = path.join(__dirname, '..', 'frontend', 'public', 'images', 'recipes', 'snacks');

function getHash(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

// 41 verified source files mapped to Snacks recipe IDs
const SOURCE_COPIES = [
  { id: 23,  name: 'Yogurt with Fruits',             file: 'yogurt-with-fruit.jpg' },
  { id: 217, name: 'Apple Peanut Butter Bites',       file: 'apple-peanut-bites.jpg' },
  { id: 218, name: 'Cucumber Hummus Sticks',          file: 'cucumber-hummus-sticks.png' },
  { id: 219, name: 'Banana Oat Energy Balls',         file: 'Banana -Oat -Energy-balls.jpg' },
  { id: 220, name: 'Masala Sweet Corn',               file: 'masala-corn-sweet-corn.jpg' },
  { id: 221, name: 'Carrot Cucumber Salad',           file: 'carrot-cucumber-salad.jpg' },
  { id: 222, name: 'Roasted Pumpkin Seeds',           file: 'roasted-pumpkin-seeds.jpg' },
  { id: 223, name: 'Greek Yogurt Berry Bowl',         file: 'greek-yogurt-berry-bowl.png' },
  { id: 224, name: 'Spiced Roasted Makhana',          file: 'Spiced -Roasted -Makhana.jpg' },
  { id: 225, name: 'Boiled Chana Chaat',              file: 'Boiled -Chana -Chaat.jpg' },
  { id: 226, name: 'Avocado Whole Wheat Toast',       file: 'Avocado -Whole -Wheat -Toast.jpg' },
  { id: 227, name: 'Sprouted Moong Salad',            file: 'moongdal-salad.jpg' },
  { id: 228, name: 'Sweet Potato Chaat',              file: 'Sweet-Potato-Chaat.jpg' },
  { id: 230, name: 'Baked Vegetable Cutlets',         file: 'Baked -Vegetable -Cutlets.jpg' },
  { id: 232, name: 'Besan Vegetable Pancakes',        file: 'basen-veg-pancake.png' },
  { id: 233, name: 'Date Almond Snack Balls',         file: 'Date -Almond -Snack -Balls.jpg' },
  { id: 234, name: 'Tomato Cucumber Bruschetta',      file: 'tomato-cucumber-bruschetta.png' },
  { id: 235, name: 'Steamed Corn Peas Chaat',         file: 'Steamed -Corn -Peas -Chaat.jpg' },
  { id: 236, name: 'Egg Vegetable Muffins',           file: 'egg-vegetable-muffins.jpg' },
  { id: 237, name: 'Steamed Vegetable Dhokla',        file: 'Steamed- Vegetable -Dhokla.jpg' },
  { id: 238, name: 'Ragi Banana Mini Pancakes',       file: 'Ragi-Banana-Pancakes.jpg' },
  { id: 239, name: 'Mint Yogurt Cucumber Dip',        file: 'cucumber-mint-yoghurt-dip.jpg' },
  { id: 240, name: 'Baked Cinnamon Apple',            file: 'Baked -Cinnamon -Apple.jpg' },
  { id: 241, name: 'Tofu Vegetable Lettuce Cups',     file: 'tofu-vegetable-lettuce-cups.jpg' },
  { id: 242, name: 'Roasted Spiced Chickpeas',        file: 'Roasted -Spiced -Chickpeas.jpeg' },
  { id: 244, name: 'Spinach Corn Mini Pancakes',      file: 'Corn-Spinach-Pancakes.jpg' },
  { id: 246, name: 'Baked Beetroot Chips',            file: 'Baked -Beetroot -Chips.png' },
  { id: 247, name: 'Cucumber Hummus Bites',           file: 'cucumber-hummus-bites.png' },
  { id: 248, name: 'Baked Sweet Potato Wedges',       file: 'Baked -Sweet -Potato -Wedges.jpg' },
  { id: 249, name: 'Steamed Corn Chaat',              file: 'Steamed -Corn -Chaat.jpg' },
  { id: 250, name: 'Green Moong Sprout Tikki',        file: 'Green -Moong -Sprout -Tikki.jpg' },
  { id: 251, name: 'Apple Cinnamon Rice Cakes',       file: 'apple-ricecake.png' },
  { id: 252, name: 'Carrot Cucumber Yogurt Dip',      file: 'carrot-cucumber-yogurt-dip.jpg' },
  { id: 253, name: 'Roasted Makhana Masala',          file: 'spicy-masala-makhana.jpg' },
  { id: 255, name: 'Tomato Avocado Toast Bites',      file: 'tomato-avocado-toast.jpg' },
  { id: 256, name: 'Steamed Vegetable Rice Balls',    file: 'Steamed -Vegetable -Rice -Balls.jpg' },
  { id: 258, name: 'Baked Chickpea Crunch',           file: 'Baked -Chickpea -Crunch.jpg' },
  { id: 260, name: 'Paneer Cucumber Skewers',         file: 'Paneer -Cucumber -Skewers.jpg' },
  { id: 261, name: 'Savory Oats Vegetable Cups',      file: 'Savory-Oats -Vegetable -Cups.jpeg' },
  { id: 262, name: 'Roasted Pumpkin Seeds Trail Mix', file: 'pumpkin-seed-trail-mix.jpg' },
  { id: 263, name: 'Lentil Cucumber Salad Cups',      file: 'Lentil -Cucumber -Salad -Cups.jpeg' },
];

// 5 pre-existing verified destination files
const EXISTING_DEST = [
  { id: 19, name: 'Fruit Salad',    file: 'fruit-salad.jpg' },
  { id: 20, name: 'Sprouts Salad',  file: 'Sprout-Salad.jpg' },
  { id: 21, name: 'Roasted Chana',  file: 'roasted-chana.jpg' },
  { id: 22, name: 'Mixed Nuts',     file: 'mixed-nuts.jpg' },
  { id: 24, name: 'Boiled Egg Chaat', file: 'boiled-egg-chart.jpg' },
];

async function run() {
  console.log('=============================================================');
  console.log(' MEALMATE SNACKS RECIPE IMAGE COPY & MYSQL UPDATE');
  console.log('=============================================================\n');

  // Step 1: Pre-update Database Backup
  console.log('--- Step 1: Taking Pre-Update Database Backup ---');
  const backupDir = path.join(__dirname, 'database', 'backups');
  fs.mkdirSync(backupDir, { recursive: true });

  const [allSnacks] = await pool.query(
    `SELECT id, name, category, image_url
     FROM recipes
     WHERE category = 'Snacks' AND is_active = 1
     ORDER BY id ASC`
  );

  const backupJson = path.join(backupDir, `snacks_backup_${Date.now()}.json`);
  fs.writeFileSync(backupJson, JSON.stringify(allSnacks, null, 2), 'utf8');
  console.log(`✓ Backed up ${allSnacks.length} Snacks recipes to: ${backupJson}\n`);

  // Step 2: Copy Files
  console.log('--- Step 2: Copying Verified Files to Frontend Directory ---');
  fs.mkdirSync(DEST_DIR, { recursive: true });

  let copiedCount = 0;
  let alreadyExistingCount = 0;

  for (const item of SOURCE_COPIES) {
    const src = path.join(SOURCE_DIR, item.file);
    const dest = path.join(DEST_DIR, item.file);

    if (!fs.existsSync(src)) {
      throw new Error(`Source file missing: ${src}`);
    }

    if (fs.existsSync(dest)) {
      const srcHash = getHash(src);
      const destHash = getHash(dest);
      if (srcHash === destHash) {
        console.log(`[EXISTING IDENTICAL] ${item.file} already in destination.`);
        alreadyExistingCount++;
      } else {
        console.log(`[EXISTING DIFFERENT] Preserving existing destination file: ${dest}`);
        alreadyExistingCount++;
      }
    } else {
      fs.copyFileSync(src, dest);
      copiedCount++;
      console.log(`[COPIED] ${item.file} (${(fs.statSync(dest).size / 1024).toFixed(1)} KB)`);
    }
  }

  console.log(`\nFiles copied: ${copiedCount}`);
  console.log(`Already existing in destination: ${alreadyExistingCount}`);
  console.log(`Pre-existing destination items: ${EXISTING_DEST.length}\n`);

  // Step 3: MySQL Database Transaction Update
  console.log('--- Step 3: Updating MySQL Database (Transaction) ---');
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    let updatedCount = 0;

    // Update the 41 newly copied items
    for (const item of SOURCE_COPIES) {
      const dbPath = `/images/recipes/snacks/${item.file}`;
      const [res] = await conn.query(
        `UPDATE recipes
         SET image_url = ?
         WHERE id = ? AND category = 'Snacks' AND is_active = 1`,
        [dbPath, item.id]
      );
      if (res.affectedRows > 0) {
        updatedCount++;
      }
    }

    // Ensure the 5 pre-existing items have correct case-exact paths
    for (const item of EXISTING_DEST) {
      const dbPath = `/images/recipes/snacks/${item.file}`;
      const [res] = await conn.query(
        `UPDATE recipes
         SET image_url = ?
         WHERE id = ? AND category = 'Snacks' AND is_active = 1`,
        [dbPath, item.id]
      );
      if (res.affectedRows > 0) {
        console.log(`Updated pre-existing exact path: ID ${item.id} -> ${dbPath}`);
      }
    }

    await conn.commit();
    console.log(`\n✓ Transaction committed successfully!`);
    console.log(`Total Snacks records updated in MySQL: ${updatedCount}`);
  } catch (err) {
    await conn.rollback();
    console.error('Database update failed, transaction rolled back:', err);
    throw err;
  } finally {
    conn.release();
  }

  // Step 4: Verification of Updated Records
  console.log('\n--- Step 4: Verification of Database Records ---');
  const [verifiedSnacks] = await pool.query(
    `SELECT id, name, category, image_url
     FROM recipes
     WHERE category = 'Snacks' AND is_active = 1
     ORDER BY id ASC`
  );

  let validImageFilesOnDisk = 0;
  let missingImageFilesOnDisk = 0;
  const missingOnDiskList = [];

  const publicRoot = path.join(__dirname, '..', 'frontend', 'public');

  verifiedSnacks.forEach(r => {
    const rel = r.image_url.startsWith('/') ? r.image_url.slice(1) : r.image_url;
    const full = path.join(publicRoot, rel.replace(/\//g, path.sep));
    const exists = fs.existsSync(full);
    if (exists) {
      validImageFilesOnDisk++;
    } else {
      missingImageFilesOnDisk++;
      missingOnDiskList.push({ id: r.id, name: r.name, url: r.image_url });
    }
  });

  console.log(`Total Snacks Recipes:          ${verifiedSnacks.length}`);
  console.log(`Snacks with verified files:    ${validImageFilesOnDisk}`);
  console.log(`Snacks without file on disk:   ${missingImageFilesOnDisk}`);

  if (missingOnDiskList.length > 0) {
    console.log('\nRecipes without image file on disk (protected by fallback):');
    missingOnDiskList.forEach(m => console.log(`   ID ${m.id}: ${m.name} -> "${m.url}"`));
  }

  await pool.end();
}

run().catch(err => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
