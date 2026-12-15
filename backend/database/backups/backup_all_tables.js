const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });
const { pool } = require('../../config/db');

async function backupAll() {
  console.log('=== STARTING DATABASE BACKUP ===');
  const [tables] = await pool.query('SHOW TABLES');
  const tableNames = tables.map(t => Object.values(t)[0]);

  const backupData = {};
  for (const table of tableNames) {
    const [rows] = await pool.query(`SELECT * FROM \`${table}\``);
    backupData[table] = rows;
    console.log(`Table [${table}]: ${rows.length} rows backed up.`);
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(__dirname);
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
  const backupFilePath = path.join(backupDir, `backup_mealmate_master_improvement_${timestamp}.json`);

  fs.writeFileSync(backupFilePath, JSON.stringify(backupData, null, 2));
  console.log(`\nSuccessfully saved full database backup to:\n${backupFilePath}`);

  await pool.end();
}

backupAll().catch(console.error);
