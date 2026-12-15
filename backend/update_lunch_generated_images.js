const { pool } = require('./config/db');

async function updateLunchImages() {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Verify existing records before update
    const [rows] = await connection.query(
      `SELECT id, name, category, image_url FROM recipes WHERE id IN (88, 112)`
    );

    console.log('Current records before update:', rows);

    // Update ID 88
    await connection.query(
      `UPDATE recipes SET image_url = ? WHERE id = ? AND category = 'Lunch'`,
      ['/images/recipes/lunch/moong-dal-vegetable-khichdi.jpg', 88]
    );

    // Update ID 112
    await connection.query(
      `UPDATE recipes SET image_url = ? WHERE id = ? AND category = 'Lunch'`,
      ['/images/recipes/lunch/cauliflower-chickpea-curry-rice.jpg', 112]
    );

    await connection.commit();
    console.log('Successfully committed updates for recipes 88 and 112.');

    const [after] = await connection.query(
      `SELECT id, name, category, image_url FROM recipes WHERE id IN (88, 112)`
    );
    console.log('Updated records:', after);
  } catch (err) {
    await connection.rollback();
    console.error('Update failed:', err);
  } finally {
    connection.release();
    await pool.end();
  }
}

updateLunchImages();
