const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
const { pool } = require('../config/db');

const updates = [
  {
    id: 231,
    category: 'Snacks',
    name: 'Papaya Lime Fruit Bowl',
    oldUrl: '/images/recipes/snacks/papaya-lime-fruit-bowl.jpg',
    newUrl: '/images/recipes/snacks/Papaya Lime Fruit Bowl.jpeg'
  },
  {
    id: 243,
    category: 'Snacks',
    name: 'Watermelon Mint Bowl',
    oldUrl: '/images/recipes/snacks/watermelon-mint-bowl.jpg',
    newUrl: '/images/recipes/snacks/Watermelon Mint Bowl.jpg'
  },
  {
    id: 257,
    category: 'Snacks',
    name: 'Papaya Lime Fruit Cups',
    oldUrl: '/images/recipes/snacks/papaya-lime-fruit-cups.jpg',
    newUrl: '/images/recipes/snacks/Papaya Lime Fruit Cups.jpg'
  },
  {
    id: 259,
    category: 'Snacks',
    name: 'Guava Chaat with Chia Seeds',
    oldUrl: '/images/recipes/snacks/guava-chaat-chia-seeds.jpg',
    newUrl: '/images/recipes/snacks/Guava Chaat with Chia Seeds.jpg'
  },
  {
    id: 264,
    category: 'Snacks',
    name: 'Mango Coconut Chia Cups',
    oldUrl: '/images/recipes/snacks/mango-coconut-chia-cups.jpg',
    newUrl: '/images/recipes/snacks/Mango Coconut Chia Cups.jpg'
  }
];

async function applyUpdates() {
  const connection = await pool.getConnection();
  try {
    console.log('Starting safe database update transaction...');
    await connection.beginTransaction();

    for (const u of updates) {
      console.log(`Updating [${u.id}] "${u.name}":\n  ${u.oldUrl} -> ${u.newUrl}`);
      const [result] = await connection.query(
        'UPDATE recipes SET image_url = ? WHERE id = ? AND category = ?',
        [u.newUrl, u.id, u.category]
      );
      if (result.affectedRows !== 1) {
        throw new Error(`Failed to update recipe ID ${u.id}: affectedRows = ${result.affectedRows}`);
      }
    }

    // Verify back from DB
    const ids = updates.map(u => u.id);
    const [rows] = await connection.query(
      'SELECT id, name, category, image_url FROM recipes WHERE id IN (?)',
      [ids]
    );

    console.log('\nVerification of updated rows:');
    for (const r of rows) {
      const expected = updates.find(u => u.id === r.id);
      console.log(`[${r.id}] ${r.name}: ${r.image_url} (Matches expected: ${r.image_url === expected.newUrl})`);
      if (r.image_url !== expected.newUrl) {
        throw new Error(`Verification mismatch for ID ${r.id}`);
      }
    }

    await connection.commit();
    console.log('\nTransaction committed successfully. All 5 records updated and verified.');
  } catch (err) {
    console.error('Error occurred, rolling back transaction:', err);
    await connection.rollback();
  } finally {
    connection.release();
    await pool.end();
  }
}

// Do not auto-run if required via require
if (require.main === module) {
  applyUpdates().catch(console.error);
}

module.exports = { updates, applyUpdates };
