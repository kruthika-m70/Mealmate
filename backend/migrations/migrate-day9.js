/**
 * MealMate – Day 9 Database Migration
 * Creates the 5 normalized tracking tables:
 * - health_goals
 * - meal_consumption
 * - water_intake
 * - daily_steps
 * - weight_history
 */
require('dotenv').config();
const { pool } = require('../config/db');

async function runMigration() {
  console.log('==================================================');
  console.log(' MealMate Day 9 – Health Tracking Migration');
  console.log('==================================================');

  try {
    // 1. health_goals
    await pool.query(`
      CREATE TABLE IF NOT EXISTS health_goals (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        water_goal_ml INT NOT NULL DEFAULT 2500,
        step_goal INT NOT NULL DEFAULT 8000,
        custom_calorie_target INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_health_goals_user (user_id),
        CONSTRAINT fk_health_goals_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('  ✓ health_goals table created');

    // 2. meal_consumption
    await pool.query(`
      CREATE TABLE IF NOT EXISTS meal_consumption (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        meal_plan_item_id INT NULL,
        recipe_id INT NOT NULL,
        consumed_date DATE NOT NULL,
        consumption_status ENUM('consumed', 'skipped') NOT NULL DEFAULT 'consumed',
        meal_type VARCHAR(50) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_meal_cons_user_date (user_id, consumed_date),
        CONSTRAINT fk_meal_cons_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        CONSTRAINT fk_meal_cons_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
        CONSTRAINT fk_meal_cons_item FOREIGN KEY (meal_plan_item_id) REFERENCES meal_plan_items(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('  ✓ meal_consumption table created');

    // 3. water_intake
    await pool.query(`
      CREATE TABLE IF NOT EXISTS water_intake (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        quantity_ml INT NOT NULL,
        recorded_date DATE NOT NULL,
        recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_water_user_date (user_id, recorded_date),
        CONSTRAINT fk_water_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('  ✓ water_intake table created');

    // 4. daily_steps
    await pool.query(`
      CREATE TABLE IF NOT EXISTS daily_steps (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        step_count INT NOT NULL DEFAULT 0,
        recorded_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_steps_user_date (user_id, recorded_date),
        INDEX idx_steps_user_date (user_id, recorded_date),
        CONSTRAINT fk_steps_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('  ✓ daily_steps table created');

    // 5. weight_history
    await pool.query(`
      CREATE TABLE IF NOT EXISTS weight_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        weight DECIMAL(5,2) NOT NULL,
        recorded_date DATE NOT NULL,
        notes VARCHAR(255) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_weight_user_date (user_id, recorded_date),
        CONSTRAINT fk_weight_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('  ✓ weight_history table created');

    console.log('==================================================');
    console.log(' Day 9 Migration Completed Successfully!');
    console.log('==================================================');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
