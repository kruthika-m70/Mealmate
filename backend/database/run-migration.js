const path = require('path');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

dotenv.config({ path: path.join(__dirname, '../.env') });

async function run() {
  console.log('Running Day 2 Migration on', process.env.DB_NAME || 'mealmate');
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mealmate',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
  });

  try {
    const [existingCols] = await connection.query('DESCRIBE user_profiles');
    const colNames = existingCols.map(c => c.Field);
    console.log('Existing columns in user_profiles:', colNames);

    const columnsToAdd = [
      { name: 'gender', spec: "ENUM('Male', 'Female', 'Prefer not to say') NULL AFTER age" },
      { name: 'height_cm', spec: "DECIMAL(5,2) NULL AFTER gender" },
      { name: 'current_weight_kg', spec: "DECIMAL(5,2) NULL AFTER height_cm" },
      { name: 'target_weight_kg', spec: "DECIMAL(5,2) NULL AFTER current_weight_kg" },
      { name: 'fitness_goal', spec: "ENUM('Weight Loss', 'Weight Gain', 'Maintain Weight') NULL AFTER target_weight_kg" },
      { name: 'goal_timeline', spec: "ENUM('Gradual', 'No specific timeline') NULL AFTER fitness_goal" },
      { name: 'planner_type', spec: "ENUM('normal', 'diet') DEFAULT 'normal' AFTER goal_timeline" },
      { name: 'preferred_cuisines', spec: "JSON NULL AFTER activity_level" },
      { name: 'food_dislikes', spec: "TEXT NULL AFTER preferred_cuisines" },
      { name: 'preferred_snacks', spec: "TEXT NULL AFTER food_dislikes" },
    ];

    for (const col of columnsToAdd) {
      if (!colNames.includes(col.name)) {
        console.log(`Adding column: ${col.name}`);
        await connection.query(`ALTER TABLE user_profiles ADD COLUMN ${col.name} ${col.spec}`);
      } else {
        console.log(`Column ${col.name} already exists. Skipping.`);
      }
    }

    // Update activity_level ENUM to include 'Extra Active'
    console.log("Updating activity_level column to include 'Extra Active'...");
    await connection.query("ALTER TABLE user_profiles MODIFY COLUMN activity_level ENUM('Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active', 'Extra Active') NULL");

    console.log('Migration completed successfully!');

    const [updatedCols] = await connection.query('DESCRIBE user_profiles');
    console.log('Updated user_profiles table structure:');
    console.table(updatedCols.map(r => ({ Field: r.Field, Type: r.Type, Null: r.Null, Key: r.Key })));
  } catch (err) {
    console.error('Migration failed:', err.message);
  } finally {
    await connection.end();
  }
}

run();
