/**
 * MealMate – Day 10 Database Migration
 * 1. Creates `nutrition_goals` table
 * 2. Adds micronutrient columns to `recipes`
 * 3. Adds `servings` and `consumed_time` to `meal_consumption`
 * 4. Seeds realistic ICMR-NIN nutritional values for the 24 recipes
 */
require('dotenv').config();
const { pool } = require('../config/db');

async function runMigration() {
  console.log('====================================================');
  console.log(' MealMate Day 10 – Advanced Nutrition Migration');
  console.log('====================================================');

  try {
    // 1. Create nutrition_goals table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS nutrition_goals (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        calories_target INT NOT NULL,
        protein_target DECIMAL(5,1) NOT NULL,
        carbohydrates_target DECIMAL(5,1) NOT NULL,
        fat_target DECIMAL(5,1) NOT NULL,
        fiber_target DECIMAL(5,1) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_nutrition_goals_user (user_id),
        CONSTRAINT fk_nutrition_goals_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('  ✓ nutrition_goals table ready');

    // 2. Add columns to recipes if they do not exist
    const [recCols] = await pool.query('DESCRIBE recipes');
    const existingRecCols = new Set(recCols.map(c => c.Field));

    const recColsToAdd = [
      { name: 'saturated_fat', type: 'DECIMAL(5,2) NULL' },
      { name: 'sugar', type: 'DECIMAL(5,2) NULL' },
      { name: 'sodium', type: 'DECIMAL(6,2) NULL' },
      { name: 'calcium', type: 'DECIMAL(6,2) NULL' },
      { name: 'iron', type: 'DECIMAL(5,2) NULL' },
      { name: 'potassium', type: 'DECIMAL(6,2) NULL' },
      { name: 'vitamin_a', type: 'DECIMAL(6,2) NULL' },
      { name: 'vitamin_c', type: 'DECIMAL(6,2) NULL' },
    ];

    for (const col of recColsToAdd) {
      if (!existingRecCols.has(col.name)) {
        await pool.query(`ALTER TABLE recipes ADD COLUMN ${col.name} ${col.type}`);
        console.log(`  ✓ recipes.${col.name} added`);
      }
    }

    // 3. Add columns to meal_consumption if they do not exist
    const [mcCols] = await pool.query('DESCRIBE meal_consumption');
    const existingMcCols = new Set(mcCols.map(c => c.Field));

    if (!existingMcCols.has('servings')) {
      await pool.query('ALTER TABLE meal_consumption ADD COLUMN servings DECIMAL(4,2) NOT NULL DEFAULT 1.00');
      console.log('  ✓ meal_consumption.servings added');
    }

    if (!existingMcCols.has('consumed_time')) {
      await pool.query('ALTER TABLE meal_consumption ADD COLUMN consumed_time TIME NULL');
      console.log('  ✓ meal_consumption.consumed_time added');
    }

    // 4. Seed micronutrient data for existing 24 recipes based on standard ICMR-NIN food composition guidelines
    // All values are per serving
    const recipeNutrients = {
      1: { saturated_fat: 0.1, sugar: 0.4, sodium: 180, calcium: 28, iron: 1.2, potassium: 110, vitamin_a: 5, vitamin_c: 0.5 }, // Idli
      2: { saturated_fat: 0.8, sugar: 1.2, sodium: 260, calcium: 42, iron: 1.8, potassium: 220, vitamin_a: 140, vitamin_c: 6.5 }, // Vegetable Dosa
      3: { saturated_fat: 0.9, sugar: 1.5, sodium: 290, calcium: 35, iron: 1.9, potassium: 195, vitamin_a: 110, vitamin_c: 5.2 }, // Vegetable Upma
      4: { saturated_fat: 0.9, sugar: 4.5, sodium: 95, calcium: 120, iron: 2.5, potassium: 240, vitamin_a: 45, vitamin_c: 1.2 }, // Oats Porridge
      5: { saturated_fat: 0.7, sugar: 1.8, sodium: 220, calcium: 30, iron: 2.8, potassium: 180, vitamin_a: 85, vitamin_c: 9.0 }, // Poha
      6: { saturated_fat: 3.8, sugar: 1.5, sodium: 380, calcium: 85, iron: 2.9, potassium: 260, vitamin_a: 160, vitamin_c: 4.5 }, // Masala Egg Omelette
      7: { saturated_fat: 0.6, sugar: 2.0, sodium: 280, calcium: 45, iron: 1.6, potassium: 240, vitamin_a: 210, vitamin_c: 11.0 }, // Vegetable Rice
      8: { saturated_fat: 0.7, sugar: 1.2, sodium: 310, calcium: 55, iron: 3.2, potassium: 380, vitamin_a: 25, vitamin_c: 3.0 }, // Dal Rice
      9: { saturated_fat: 1.5, sugar: 2.2, sodium: 340, calcium: 60, iron: 2.4, potassium: 310, vitamin_a: 180, vitamin_c: 8.5 }, // Vegetable Pulao
      10: { saturated_fat: 0.6, sugar: 1.0, sodium: 290, calcium: 70, iron: 3.8, potassium: 360, vitamin_a: 30, vitamin_c: 2.5 }, // Chapati with Dal
      11: { saturated_fat: 2.8, sugar: 3.5, sodium: 420, calcium: 110, iron: 2.8, potassium: 420, vitamin_a: 95, vitamin_c: 7.0 }, // Rajma Chawal
      12: { saturated_fat: 3.2, sugar: 3.0, sodium: 450, calcium: 130, iron: 3.5, potassium: 440, vitamin_a: 110, vitamin_c: 8.0 }, // Chole with Brown Rice
      13: { saturated_fat: 2.1, sugar: 2.5, sodium: 380, calcium: 95, iron: 3.1, potassium: 390, vitamin_a: 140, vitamin_c: 12.0 }, // Sambar Rice
      14: { saturated_fat: 1.8, sugar: 1.5, sodium: 310, calcium: 140, iron: 1.5, potassium: 280, vitamin_a: 60, vitamin_c: 1.5 }, // Curd Rice
      15: { saturated_fat: 2.2, sugar: 2.0, sodium: 440, calcium: 80, iron: 3.6, potassium: 410, vitamin_a: 80, vitamin_c: 14.0 }, // Chicken Curry with Rice
      16: { saturated_fat: 1.5, sugar: 1.8, sodium: 360, calcium: 65, iron: 2.2, potassium: 380, vitamin_a: 75, vitamin_c: 10.0 }, // Grilled Fish with Steamed Veggies
      17: { saturated_fat: 4.8, sugar: 2.8, sodium: 390, calcium: 290, iron: 4.5, potassium: 510, vitamin_a: 690, vitamin_c: 22.0 }, // Palak Paneer with Roti
      18: { saturated_fat: 1.2, sugar: 2.5, sodium: 340, calcium: 90, iron: 2.8, potassium: 340, vitamin_a: 240, vitamin_c: 16.0 }, // Mixed Vegetable Khichdi
      19: { saturated_fat: 0.5, sugar: 1.8, sodium: 320, calcium: 75, iron: 3.4, potassium: 360, vitamin_a: 50, vitamin_c: 6.0 }, // Moong Dal Khichdi
      20: { saturated_fat: 1.6, sugar: 1.2, sodium: 270, calcium: 110, iron: 2.2, potassium: 290, vitamin_a: 70, vitamin_c: 4.5 }, // Ragi Roti with Chutney
      21: { saturated_fat: 0.5, sugar: 3.2, sodium: 180, calcium: 40, iron: 2.1, potassium: 250, vitamin_a: 40, vitamin_c: 8.0 }, // Sprouted Moong Salad
      22: { saturated_fat: 1.2, sugar: 8.5, sodium: 45, calcium: 70, iron: 1.2, potassium: 320, vitamin_a: 190, vitamin_c: 35.0 }, // Fresh Fruit & Nut Bowl
      23: { saturated_fat: 0.4, sugar: 2.1, sodium: 210, calcium: 60, iron: 3.1, potassium: 280, vitamin_a: 35, vitamin_c: 4.0 }, // Roasted Chana
      24: { saturated_fat: 2.5, sugar: 2.8, sodium: 310, calcium: 180, iron: 1.4, potassium: 240, vitamin_a: 95, vitamin_c: 2.0 }, // Paneer Tikka (Grilled)
    };

    for (const [recipeId, nutrients] of Object.entries(recipeNutrients)) {
      await pool.query(
        `UPDATE recipes
         SET saturated_fat = ?, sugar = ?, sodium = ?, calcium = ?, iron = ?, potassium = ?, vitamin_a = ?, vitamin_c = ?
         WHERE id = ?`,
        [
          nutrients.saturated_fat,
          nutrients.sugar,
          nutrients.sodium,
          nutrients.calcium,
          nutrients.iron,
          nutrients.potassium,
          nutrients.vitamin_a,
          nutrients.vitamin_c,
          recipeId,
        ]
      );
    }
    console.log('  ✓ Seeded ICMR-NIN micronutrient data for all 24 recipes');

    console.log('====================================================');
    console.log(' Day 10 Migration Completed Successfully!');
    console.log('====================================================');
    process.exit(0);
  } catch (err) {
    console.error('Migration error:', err);
    process.exit(1);
  }
}

runMigration();
