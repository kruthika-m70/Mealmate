const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { pool } = require('./config/db');

const PUBLIC_ROOT = path.join(__dirname, '..', 'frontend', 'public');

async function validate() {
  console.log('=============================================================');
  console.log(' SECTION 7: VALIDATION OF SNACKS RECIPE IMAGES');
  console.log('=============================================================\n');

  // Query 1: snacks_total
  const [totalRows] = await pool.query(
    `SELECT COUNT(*) AS snacks_total FROM recipes WHERE category = 'Snacks' AND is_active = 1;`
  );
  console.log(`Query 1: snacks_total = ${totalRows[0].snacks_total}`);

  // Query 2: snacks_with_images
  const [withImagesRows] = await pool.query(
    `SELECT COUNT(*) AS snacks_with_images FROM recipes WHERE category = 'Snacks' AND is_active = 1 AND image_url LIKE '/images/recipes/snacks/%';`
  );
  console.log(`Query 2: snacks_with_images (/images/recipes/snacks/%) = ${withImagesRows[0].snacks_with_images}`);

  // Query 3: empty or missing image paths
  const [emptyPaths] = await pool.query(
    `SELECT id, name, category, image_url
     FROM recipes
     WHERE category = 'Snacks' AND is_active = 1 AND (image_url IS NULL OR image_url = '');`
  );
  console.log(`Query 3: Snacks with NULL or empty image_url = ${emptyPaths.length}`);

  // Check all 54 snacks against filesystem
  const [allSnacks] = await pool.query(
    `SELECT id, name, category, image_url
     FROM recipes
     WHERE category = 'Snacks' AND is_active = 1
     ORDER BY id ASC;`
  );

  let verifiedFiles = 0;
  let missingFiles = [];

  allSnacks.forEach(r => {
    if (!r.image_url) {
      missingFiles.push({ id: r.id, name: r.name, reason: 'NULL/empty image_url' });
      return;
    }
    const rel = r.image_url.startsWith('/') ? r.image_url.slice(1) : r.image_url;
    const full = path.join(PUBLIC_ROOT, rel.replace(/\//g, path.sep));
    if (fs.existsSync(full)) {
      verifiedFiles++;
    } else {
      missingFiles.push({ id: r.id, name: r.name, image_url: r.image_url, expectedPath: full });
    }
  });

  console.log(`\nFilesystem Verification:`);
  console.log(`  Snacks with confirmed existing file on disk: ${verifiedFiles} / ${allSnacks.length}`);
  console.log(`  Snacks without confirmed file on disk:       ${missingFiles.length}`);

  if (missingFiles.length > 0) {
    console.log(`\nList of Snacks recipes missing physical image file:`);
    missingFiles.forEach(m => {
      console.log(`  - [ID ${m.id}] ${m.name} -> "${m.image_url}"`);
    });
  }

  // Cross-category check to confirm other categories were NOT touched
  console.log('\n--- Cross-Category Integrity Check ---');
  const [catCounts] = await pool.query(
    `SELECT category, COUNT(*) as total,
            COUNT(CASE WHEN image_url IS NOT NULL AND image_url != '' THEN 1 END) as with_url
     FROM recipes
     WHERE is_active = 1
     GROUP BY category
     ORDER BY category;`
  );
  console.table(catCounts);

  await pool.end();
}

validate().catch(err => {
  console.error(err);
  process.exit(1);
});
