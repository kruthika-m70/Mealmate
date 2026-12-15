/**
 * Day 3 Migration Runner
 * Executes backend/database/migration_day3_recipes.sql and runs seed_day3_recipes.js
 */
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

dotenv.config({ path: path.join(__dirname, '../.env') });

const { seed } = require('./seed_day3_recipes');

async function run() {
  console.log('====================================================');
  console.log(' MealMate Day 3 - Database Migration & Recipe Seeding');
  console.log('====================================================');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mealmate',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    multipleStatements: true,
  });

  try {
    const sqlPath = path.join(__dirname, 'migration_day3_recipes.sql');
    console.log(`Reading SQL migration file: ${sqlPath}`);
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('Executing migration DDL...');
    await connection.query(sql);
    console.log('Tables created or updated successfully: recipes, ingredients, recipe_ingredients, user_favorites');

    await connection.end();

    console.log('\nRunning sample recipe seeder...');
    await seed();

    console.log('====================================================');
    console.log(' Day 3 Migration & Seeding Finished Successfully! 🚀');
    console.log('====================================================');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

run();

