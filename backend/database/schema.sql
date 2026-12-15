-- ==============================================================
-- MealMate Database Schema
-- Modules:
--   - Day 1: User Authentication Module
--   - Day 2: User Profile & Personalization Module
--   - Day 3: Healthy Recipe Management Module
-- Database: mealmate
-- ==============================================================

-- 1. Create the Database if it does not already exist
CREATE DATABASE IF NOT EXISTS mealmate
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

-- 2. Switch to mealmate
USE mealmate;

-- 3. Create the users table
-- Stores user credentials and basic account information
CREATE TABLE IF NOT EXISTS users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Create user_profiles table for Day 2
CREATE TABLE IF NOT EXISTS user_profiles (
    profile_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    age INT NULL,
    gender ENUM('Male', 'Female', 'Prefer not to say') NULL,
    height_cm DECIMAL(5,2) NULL,
    current_weight_kg DECIMAL(5,2) NULL,
    target_weight_kg DECIMAL(5,2) NULL,
    fitness_goal ENUM('Weight Loss', 'Weight Gain', 'Maintain Weight') NULL,
    goal_timeline ENUM('Gradual', 'No specific timeline') NULL,
    planner_type ENUM('normal', 'diet') DEFAULT 'normal',
    dietary_preference ENUM('Vegetarian', 'Non-Vegetarian', 'Vegan', 'Eggetarian') NULL,
    food_allergies JSON NULL,
    food_restrictions JSON NULL,
    health_goal ENUM('Weight Management', 'Balanced Nutrition', 'Fitness') NULL,
    activity_level ENUM('Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active', 'Extra Active') NULL,
    preferred_cuisines JSON NULL,
    food_dislikes TEXT NULL,
    preferred_snacks TEXT NULL,
    preferred_breakfast TEXT NULL,
    preferred_lunch TEXT NULL,
    preferred_dinner TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_profile_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    UNIQUE KEY uniq_user_profile (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Create recipes table for Day 3
CREATE TABLE IF NOT EXISTS recipes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    category ENUM('Breakfast', 'Lunch', 'Dinner', 'Snacks') NOT NULL,
    dietary_type ENUM('Vegetarian', 'Non-Vegetarian', 'Vegan', 'Eggetarian') NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    preparation_time INT NOT NULL COMMENT 'Preparation time in minutes',
    servings INT DEFAULT 1 NOT NULL,
    calories INT NOT NULL COMMENT 'Calories in kcal per serving',
    protein DECIMAL(5,2) NOT NULL COMMENT 'Protein in grams',
    carbohydrates DECIMAL(5,2) NOT NULL COMMENT 'Carbohydrates in grams',
    fiber DECIMAL(5,2) NOT NULL COMMENT 'Fiber in grams',
    fat DECIMAL(5,2) NOT NULL COMMENT 'Fat in grams',
    instructions JSON NOT NULL COMMENT 'Array of step strings',
    allergen_verification_status ENUM('Verified', 'Unverified') DEFAULT 'Verified',
    restriction_tags JSON NULL COMMENT 'Array of food restriction tags',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_recipes_category (category),
    INDEX idx_recipes_dietary (dietary_type),
    INDEX idx_recipes_calories (calories),
    INDEX idx_recipes_prep_time (preparation_time),
    INDEX idx_recipes_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Create ingredients table for Day 3
CREATE TABLE IF NOT EXISTS ingredients (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    allergen_tags JSON NULL,
    restriction_tags JSON NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ingredients_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Create recipe_ingredients junction table for Day 3
CREATE TABLE IF NOT EXISTS recipe_ingredients (
    id INT PRIMARY KEY AUTO_INCREMENT,
    recipe_id INT NOT NULL,
    ingredient_id INT NOT NULL,
    quantity VARCHAR(50) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    CONSTRAINT fk_recipe_ingredients_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
    CONSTRAINT fk_recipe_ingredients_ingredient FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE CASCADE,
    UNIQUE KEY uniq_recipe_ingredient (recipe_id, ingredient_id),
    INDEX idx_recipe_ingredients_recipe (recipe_id),
    INDEX idx_recipe_ingredients_ingredient (ingredient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Create user_favorites table for Day 3
CREATE TABLE IF NOT EXISTS user_favorites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    recipe_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_favorites_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_user_favorites_recipe FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
    UNIQUE KEY uniq_user_recipe_fav (user_id, recipe_id),
    INDEX idx_user_favorites_user (user_id),
    INDEX idx_user_favorites_recipe (recipe_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- Day 4: Personalized Meal Planning Tables
-- ============================================================

-- Table: meal_plans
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


-- ============================================================
-- Day 5: Interactive Cooking Guidance Schema Additions
-- ============================================================

-- Add cooking_time and cooking_tips to recipes table
-- ALTER TABLE recipes ADD COLUMN cooking_time INT DEFAULT 15 AFTER preparation_time;
-- ALTER TABLE recipes ADD COLUMN cooking_tips JSON NULL AFTER instructions;


-- ============================================================
-- Day 6: Smart Grocery List & Shopping Integration Schema
-- ============================================================

-- Table: grocery_lists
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
CREATE TABLE IF NOT EXISTS grocery_list_items (
  id               INT PRIMARY KEY AUTO_INCREMENT,
  grocery_list_id  INT NOT NULL,
  ingredient_name  VARCHAR(150) NOT NULL,
  quantity         VARCHAR(50) NOT NULL,
  unit             VARCHAR(50) NULL,
  category         VARCHAR(100) NOT NULL DEFAULT 'Other Items',
  is_purchased     TINYINT(1) DEFAULT 0,
  estimated_unit_price DECIMAL(10, 2) DEFAULT NULL,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_gli_list
    FOREIGN KEY (grocery_list_id) REFERENCES grocery_lists(id) ON DELETE CASCADE,
  INDEX idx_gli_list (grocery_list_id),
  INDEX idx_gli_category (category),
  INDEX idx_gli_purchased (is_purchased)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==============================================================
-- Day 7: Smart Food Budget Management
-- ==============================================================

-- Table: food_budgets
CREATE TABLE IF NOT EXISTS food_budgets (
  id               INT PRIMARY KEY AUTO_INCREMENT,
  user_id          INT NOT NULL,
  budget_period    ENUM('daily', 'weekly', 'monthly') NOT NULL,
  budget_amount    DECIMAL(10, 2) NOT NULL,
  start_date       DATE DEFAULT NULL,
  end_date         DATE DEFAULT NULL,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_period (user_id, budget_period),
  INDEX idx_user_budget (user_id, budget_period),
  CONSTRAINT fk_food_budgets_user
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: grocery_expenses
CREATE TABLE IF NOT EXISTS grocery_expenses (
  id               INT PRIMARY KEY AUTO_INCREMENT,
  user_id          INT NOT NULL,
  grocery_list_id  INT DEFAULT NULL,
  expense_date     DATE NOT NULL,
  total_amount     DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  notes            TEXT DEFAULT NULL,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_expense_user_date (user_id, expense_date),
  CONSTRAINT fk_grocery_expenses_user
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_grocery_expenses_list
    FOREIGN KEY (grocery_list_id) REFERENCES grocery_lists(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: grocery_expense_items
CREATE TABLE IF NOT EXISTS grocery_expense_items (
  id               INT PRIMARY KEY AUTO_INCREMENT,
  expense_id       INT NOT NULL,
  grocery_item_id  INT DEFAULT NULL,
  item_name        VARCHAR(255) NOT NULL,
  category         VARCHAR(100) NOT NULL DEFAULT 'Other Items',
  quantity         VARCHAR(50) NOT NULL DEFAULT '1',
  unit             VARCHAR(50) DEFAULT '',
  unit_price       DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  total_price      DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_expense_items_cat (category),
  INDEX idx_expense_items_expense (expense_id),
  CONSTRAINT fk_expense_items_parent
    FOREIGN KEY (expense_id) REFERENCES grocery_expenses(id) ON DELETE CASCADE,
  CONSTRAINT fk_expense_items_grocery_item
    FOREIGN KEY (grocery_item_id) REFERENCES grocery_list_items(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
