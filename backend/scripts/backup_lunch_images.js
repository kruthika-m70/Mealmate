/**
 * backup_lunch_images.js
 * Creates a JSON snapshot backup of all Lunch recipe image_url values before updating.
 */

const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function backupLunchImages() {
  const backupDir = path.join(__dirname, '..', 'database', 'backups');
  fs.mkdirSync(backupDir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = path.join(backupDir, `lunch_images_backup_${timestamp}.json`);

  console.log('[Backup] Querying all Lunch recipes...');
  const [rows] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url, is_active FROM recipes WHERE category = "Lunch" ORDER BY id'
  );

  const backupData = {
    timestamp: new Date().toISOString(),
    totalLunchRecipes: rows.length,
    recipes: rows
  };

  fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2), 'utf8');

  console.log(`[Backup] Successfully saved ${rows.length} Lunch recipes to:`);
  console.log(`  ${backupFile}`);

  await pool.end();
  return backupFile;
}

backupLunchImages().catch(err => {
  console.error('[Backup Error]', err);
  process.exit(1);
});
