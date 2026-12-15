-- ============================================================
-- MealMate Day 6 Migration: Smart Grocery List & Shopping Integration
-- Creates grocery_lists and grocery_list_items tables
-- ============================================================
USE mealmate;

-- Table: grocery_lists
-- Stores user grocery list headers linked to meal plans
CREATE TABLE IF NOT EXISTS grocery_lists (
  id            INT PRIMARY KEY AUTO_INCREMENT,
  user_id       INT NOT NULL,
  meal_plan_id  INT NULL,
  list_name     VARCHAR(150) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_gl_user
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_gl_plan
    FOREIGN KEY (meal_plan_id) REFERENCES meal_plans(id) ON DELETE SET NULL,
  INDEX idx_gl_user (user_id),
  INDEX idx_gl_plan (meal_plan_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: grocery_list_items
-- Stores individual combined grocery items, checked status, categories and quantities
CREATE TABLE IF NOT EXISTS grocery_list_items (
  id               INT PRIMARY KEY AUTO_INCREMENT,
  grocery_list_id  INT NOT NULL,
  ingredient_name  VARCHAR(150) NOT NULL,
  quantity         VARCHAR(50) NOT NULL,
  unit             VARCHAR(50) NULL,
  category         VARCHAR(100) NOT NULL DEFAULT 'Other Items',
  is_purchased     TINYINT(1) DEFAULT 0,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_gli_list
    FOREIGN KEY (grocery_list_id) REFERENCES grocery_lists(id) ON DELETE CASCADE,
  INDEX idx_gli_list (grocery_list_id),
  INDEX idx_gli_category (category),
  INDEX idx_gli_purchased (is_purchased)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
