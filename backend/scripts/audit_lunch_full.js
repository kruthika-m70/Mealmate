const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

async function auditLunch() {
  const [rows] = await pool.query(
    'SELECT id, name, category, dietary_type, image_url FROM recipes WHERE category = "Lunch" ORDER BY id'
  );
  const destDir = path.join(__dirname, '..', '..', 'frontend', 'public', 'images', 'recipes', 'lunch');
  const result = rows.map(r => {
    let diskStatus = 'no_url';
    let diskPath = null;
    if (r.image_url) {
      const rel = r.image_url.replace(/^\//, '');
      diskPath = path.join(__dirname, '..', '..', 'frontend', 'public', rel);
      diskStatus = fs.existsSync(diskPath) && fs.statSync(diskPath).size > 0 ? 'ok' : 'missing';
    }
    return { id: r.id, name: r.name, dietary_type: r.dietary_type, image_url: r.image_url, diskStatus };
  });

  const ok = result.filter(r => r.diskStatus === 'ok');
  const missing = result.filter(r => r.diskStatus !== 'ok');
  console.log('Total Lunch recipes:', rows.length);
  console.log('With valid image on disk:', ok.length);
  console.log('Missing image:', missing.length);
  console.log('Missing IDs:', JSON.stringify(missing.map(r => r.id)));
  fs.writeFileSync(path.join(__dirname, 'lunch_audit.json'), JSON.stringify({ ok, missing }, null, 2));
  await pool.end();
}
auditLunch().catch(console.error);
