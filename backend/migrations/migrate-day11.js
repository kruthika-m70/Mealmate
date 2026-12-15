/**
 * MealMate – Day 11 Database Migration
 * 1. Creates `health_tips` table and seeds master wellness & lifestyle tips
 * 2. Creates `user_saved_health_tips` table with user ownership & foreign keys
 * 3. Creates `health_tip_feedback` table for helpful / unhelpful rating
 */
require('dotenv').config();
const { pool } = require('../config/db');

async function runMigration() {
  console.log('====================================================');
  console.log(' MealMate Day 11 – Personalized Health Tips Migration');
  console.log('====================================================');

  try {
    // 1. health_tips table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS health_tips (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tip_key VARCHAR(100) NOT NULL UNIQUE,
        title VARCHAR(150) NOT NULL,
        description TEXT NOT NULL,
        category ENUM('Nutrition', 'Hydration', 'Physical Activity', 'Meal Planning', 'Healthy Cooking', 'General Wellness') NOT NULL,
        recommendation_type VARCHAR(50) NOT NULL DEFAULT 'general',
        action_link VARCHAR(255) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_health_tips_category (category)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('  ✓ health_tips table ready');

    // 2. user_saved_health_tips table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_saved_health_tips (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        health_tip_id INT NOT NULL,
        saved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_user_saved_tip (user_id, health_tip_id),
        INDEX idx_user_saved_tips (user_id),
        CONSTRAINT fk_saved_tip_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        CONSTRAINT fk_saved_tip_ref FOREIGN KEY (health_tip_id) REFERENCES health_tips(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('  ✓ user_saved_health_tips table ready');

    // 3. health_tip_feedback table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS health_tip_feedback (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        health_tip_id INT NOT NULL,
        is_helpful TINYINT(1) NOT NULL DEFAULT 1,
        feedback_text VARCHAR(255) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_user_tip_feedback (user_id, health_tip_id),
        INDEX idx_tip_feedback_user (user_id),
        CONSTRAINT fk_feedback_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        CONSTRAINT fk_feedback_tip FOREIGN KEY (health_tip_id) REFERENCES health_tips(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('  ✓ health_tip_feedback table ready');

    // 4. Seed master health tips across the 6 categories
    const masterTips = [
      // Nutrition
      {
        tip_key: 'nut_protein_distribution',
        title: 'Even Protein Distribution',
        description: 'Distribute your daily protein across breakfast, lunch, and dinner rather than in one heavy meal to support sustained muscle repair and satiety.',
        category: 'Nutrition',
        recommendation_type: 'protein',
        action_link: '/nutrition',
      },
      {
        tip_key: 'nut_fiber_variety',
        title: 'Embrace Whole Grains & Legumes',
        description: 'Pairing lentils with brown rice, millets, or whole wheat chapati provides complete amino acid profiles and keeps dietary fiber intake above 28g daily.',
        category: 'Nutrition',
        recommendation_type: 'fiber',
        action_link: '/recipes',
      },
      {
        tip_key: 'nut_moderate_sodium',
        title: 'Mindful Seasoning with Herbs',
        description: 'Enhance flavors with roasted cumin, turmeric, coriander, and fresh lemon juice to naturally moderate salt and sodium intake below 2,000 mg.',
        category: 'Nutrition',
        recommendation_type: 'sodium',
        action_link: '/nutrition',
      },
      {
        tip_key: 'nut_color_plate',
        title: 'Add Color Diversity to Meals',
        description: 'Incorporate at least two differently colored vegetables into every main meal to obtain a broad spectrum of protective antioxidants and micronutrients.',
        category: 'Nutrition',
        recommendation_type: 'general',
        action_link: '/recipes',
      },

      // Hydration
      {
        tip_key: 'hyd_morning_glass',
        title: 'Start with Morning Hydration',
        description: 'Drink a glass of water right after waking up to rehydrate your system and stimulate gentle morning digestion before your first meal.',
        category: 'Hydration',
        recommendation_type: 'hydration',
        action_link: '/health-dashboard',
      },
      {
        tip_key: 'hyd_meal_spacing',
        title: 'Hydrate Between Meals',
        description: 'Sip water 30 minutes before or after meals rather than chugging large amounts during eating to optimize natural digestive enzyme activity.',
        category: 'Hydration',
        recommendation_type: 'hydration',
        action_link: '/health-dashboard',
      },
      {
        tip_key: 'hyd_listen_to_thirst',
        title: 'Monitor Hydration Consistency',
        description: 'Keep a water bottle nearby at your desk or workstation. Regular sips throughout the day make reaching your daily hydration goal effortless.',
        category: 'Hydration',
        recommendation_type: 'hydration',
        action_link: '/health-dashboard',
      },

      // Physical Activity
      {
        tip_key: 'act_post_meal_stroll',
        title: 'Post-Meal 10-Minute Stroll',
        description: 'A light 10 to 15 minute stroll after lunch or dinner supports healthy glucose regulation and aids comfortable digestion.',
        category: 'Physical Activity',
        recommendation_type: 'activity',
        action_link: '/health-dashboard',
      },
      {
        tip_key: 'act_break_sitting',
        title: 'Periodic Standing Breaks',
        description: 'For every hour of sedentary desk work, stand up and stretch or walk for 2 minutes to keep your circulation and daily step count moving.',
        category: 'Physical Activity',
        recommendation_type: 'activity',
        action_link: '/health-dashboard',
      },
      {
        tip_key: 'act_consistent_pace',
        title: 'Build Sustainable Step Habits',
        description: 'Aiming for consistent daily movement is more beneficial than intense exertion followed by days of inactivity. Small daily habits create lasting health.',
        category: 'Physical Activity',
        recommendation_type: 'activity',
        action_link: '/health-dashboard',
      },

      // Meal Planning
      {
        tip_key: 'plan_smart_prep',
        title: 'Plan Meals Ahead of the Week',
        description: 'Planning weekly meals in advance reduces impulsive dining choices, minimizes food waste, and keeps grocery expenditures well within budget.',
        category: 'Meal Planning',
        recommendation_type: 'planning',
        action_link: '/meal-planner',
      },
      {
        tip_key: 'plan_balanced_ratio',
        title: 'The Balanced Plate Framework',
        description: 'Aim for half your plate filled with fresh vegetables, one quarter with lean protein or dal, and one quarter with complex whole grains.',
        category: 'Meal Planning',
        recommendation_type: 'planning',
        action_link: '/meal-planner',
      },

      // Healthy Cooking
      {
        tip_key: 'cook_oil_measurement',
        title: 'Measure Cooking Oils Consciously',
        description: 'Pouring oil with a teaspoon instead of directly from the bottle helps control hidden calorie surpluses while preserving authentic traditional aromas.',
        category: 'Healthy Cooking',
        recommendation_type: 'cooking',
        action_link: '/cooking-assistant',
      },
      {
        tip_key: 'cook_steam_saute',
        title: 'Nutrient-Preserving Cooking',
        description: 'Steaming or light pan-sautéing vegetables retains water-soluble vitamins A & C far better than deep boiling or prolonged frying.',
        category: 'Healthy Cooking',
        recommendation_type: 'cooking',
        action_link: '/cooking-assistant',
      },

      // General Wellness
      {
        tip_key: 'well_mindful_eating',
        title: 'Practice Mindful Eating',
        description: 'Chewing thoroughly and eating without screens allows natural satiety hormones to signal when you are comfortably satisfied.',
        category: 'General Wellness',
        recommendation_type: 'general',
        action_link: '/dashboard',
      },
      {
        tip_key: 'well_sleep_nutrition',
        title: 'Prioritize Consistent Sleep',
        description: 'Quality restful sleep regulates hunger-controlling hormones (ghrelin and leptin), making balanced food choices naturally easier the following day.',
        category: 'General Wellness',
        recommendation_type: 'general',
        action_link: '/dashboard',
      },
    ];

    for (const tip of masterTips) {
      await pool.query(
        `INSERT INTO health_tips (tip_key, title, description, category, recommendation_type, action_link)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           description = VALUES(description),
           category = VALUES(category),
           recommendation_type = VALUES(recommendation_type),
           action_link = VALUES(action_link)`,
        [tip.tip_key, tip.title, tip.description, tip.category, tip.recommendation_type, tip.action_link]
      );
    }
    console.log(`  ✓ Seeded ${masterTips.length} master wellness tips across 6 categories`);

    console.log('====================================================');
    console.log(' Day 11 Migration Completed Successfully!');
    console.log('====================================================');
    process.exit(0);
  } catch (err) {
    console.error('Day 11 Migration error:', err);
    process.exit(1);
  }
}

runMigration();
