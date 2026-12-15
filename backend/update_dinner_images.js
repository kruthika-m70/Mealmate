
const fs = require('fs');
const path = require('path');
const { pool } = require('./config/db');

const imageFolder = path.join(
  __dirname,
  '../frontend/public/images/recipes/dinner'
);

function normalize(value) {
  return value
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]/g, '');
}

async function updateDinnerImages() {
  const connection = await pool.getConnection();

  try {
    const [recipes] = await connection.query(
      `SELECT id, name
       FROM recipes
       WHERE category = 'Dinner' AND is_active = 1`
    );

    const files = fs.readdirSync(imageFolder)
      .filter(file => /\.(jpg|jpeg|png|webp)$/i.test(file));

    const imageMap = new Map(
      files.map(file => [normalize(file), file])
    );

    const matched = recipes
      .map(recipe => ({
        ...recipe,
        image: imageMap.get(normalize(recipe.name))
      }))
      .filter(recipe => recipe.image);

    console.log('Matched dinner recipes:', matched.length);

    await connection.beginTransaction();

    let updated = 0;

    for (const recipe of matched) {
      const imageUrl =
        `/images/recipes/dinner/${recipe.image}`;

      await connection.query(
        'UPDATE recipes SET image_url = ? WHERE id = ?',
        [imageUrl, recipe.id]
      );

      updated++;
    }

    await connection.commit();

    console.log('Successfully updated:', updated);

    const [verification] = await connection.query(
      `SELECT id, name, image_url
       FROM recipes
       WHERE category = 'Dinner'
         AND is_active = 1
         AND image_url IS NOT NULL
       ORDER BY id`
    );

    console.log('\nUpdated dinner image records:');
    verification.forEach(recipe => {
      console.log(
        `${recipe.id}. ${recipe.name} -> ${recipe.image_url}`
      );
    });

    console.log('\nDatabase update completed.');
    console.log('Tomato Lentil Millet Soup was left unchanged.');
  } catch (error) {
    await connection.rollback();
    console.error('UPDATE FAILED:', error.message);
  } finally {
    connection.release();
    await pool.end();
  }
}

updateDinnerImages();
