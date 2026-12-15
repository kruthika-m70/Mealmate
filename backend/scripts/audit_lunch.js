const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function audit() {
  const [rows] = await pool.query('SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category = "Lunch" ORDER BY id');
  const pubDir = path.join(__dirname, '..', '..', 'frontend', 'public');
  
  let existingOnDisk = 0;
  let missingOnDisk = 0;
  const missingList = [];
  
  for (const r of rows) {
    if (!r.image_url) {
      missingOnDisk++;
      missingList.push({ id: r.id, name: r.name, reason: 'null image_url' });
      continue;
    }
    const cleanRelPath = r.image_url.replace(/^\//, '');
    const fullPath = path.join(pubDir, cleanRelPath);
    if (fs.existsSync(fullPath)) {
      existingOnDisk++;
    } else {
      missingOnDisk++;
      missingList.push({ id: r.id, name: r.name, image_url: r.image_url, reason: 'file not found' });
    }
  }
  
  console.log(`Total Lunch recipes in DB: ${rows.length}`);
  console.log(`Existing valid images on disk: ${existingOnDisk}`);
  console.log(`Missing images on disk: ${missingOnDisk}`);
  if (missingList.length > 0) {
    console.log(`Missing count: ${missingList.length}`);
    console.log('Sample missing:', JSON.stringify(missingList.slice(0, 5), null, 2));
  }
  await pool.end();
}

audit().catch(console.error);
