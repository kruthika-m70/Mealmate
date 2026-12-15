-- ============================================================
-- MealMate Day 4 Migration: Personalized Meal Planning System
-- Creates meal_plans and meal_plan_items tables
-- ============================================================
USE mealmate;

-- Table: meal_plans
-- Stores the top-level meal plan record for each user (Daily or Weekly)
CREATE TABLE IF NOT EXISTS meal_plans (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  user_id     INT NOT NULL,
  plan_type   ENUM('Daily','Weekly') NOT NULL,
  plan_name   VARCHAR(150) NULL,
  start_date  DATE NOT NULL,
  end_date    DATE NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_meal_plans_user
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  INDEX idx_meal_plans_user (user_id),
  INDEX idx_meal_plans_dates (start_date, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: meal_plan_items
-- Stores individual recipe slots within a meal plan (one row per meal slot per day)
CREATE TABLE IF NOT EXISTS meal_plan_items (
  id            INT PRIMARY KEY AUTO_INCREMENT,
  meal_plan_id  INT NOT NULL,
  recipe_id     INT NOT NULL,
  plan_date     DATE NOT NULL,
  meal_type     ENUM('Breakfast','Lunch','Evening Snacks','Dinner') NOT NULL,
  servings      INT DEFAULT 1,
  CONSTRAINT fk_mpi_plan
    FOREIGN KEY (meal_plan_id) REFERENCES meal_plans(id) ON DELETE CASCADE,
  CONSTRAINT fk_mpi_recipe
    FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
  INDEX idx_mpi_plan (meal_plan_id),
  INDEX idx_mpi_date (plan_date),
  INDEX idx_mpi_type (meal_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

