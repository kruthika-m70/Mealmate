const fs = require('fs');
const path = require('path');
const { pool } = require('./config/db');

async function backup() {
  try {
    const [recipes] = await pool.query(
      `SELECT id, name, category, image_url, is_active
       FROM recipes
       ORDER BY id ASC`
    );

    const backupDir = path.join(__dirname, 'database', 'backups');
    fs.mkdirSync(backupDir, { recursive: true });

    const jsonPath = path.join(backupDir, 'recipes_backup_before_day11_images.json');
    fs.writeFileSync(jsonPath, JSON.stringify(recipes, null, 2), 'utf8');

    let sql = `-- Backup of recipes image_url at ${new Date().toISOString()}\n`;
    for (const r of recipes) {
      const imgVal = r.image_url ? `'${r.image_url.replace(/'/g, "\\'")}'` : 'NULL';
      sql += `UPDATE recipes SET image_url = ${imgVal} WHERE id = ${r.id};\n`;
    }
    const sqlPath = path.join(backupDir, 'recipes_restore_image_url.sql');
    fs.writeFileSync(sqlPath, sql, 'utf8');

    console.log(`Successfully backed up ${recipes.length} recipes:`);
    console.log(`- JSON: ${jsonPath}`);
    console.log(`- SQL:  ${sqlPath}`);
  } catch (err) {
    console.error('Backup failed:', err);
  } finally {
    await pool.end();
  }
}

backup();
