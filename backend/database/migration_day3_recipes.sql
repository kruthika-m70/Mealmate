-- ==============================================================
-- MealMate Database Migration - Day 3
-- Module: Healthy Recipe Management Module
-- Tables:
--   1. recipes
--   2. ingredients
--   3. recipe_ingredients
--   4. user_favorites
-- ==============================================================

USE mealmate;

-- 1. Create recipes table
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
    restriction_tags JSON NULL COMMENT 'Array of food restriction tags: e.g. ["Dairy products", "Gluten-containing foods"]',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_recipes_category (category),
    INDEX idx_recipes_dietary (dietary_type),
    INDEX idx_recipes_calories (calories),
    INDEX idx_recipes_prep_time (preparation_time),
    INDEX idx_recipes_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Create ingredients table
CREATE TABLE IF NOT EXISTS ingredients (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    allergen_tags JSON NULL COMMENT 'Array of allergens e.g. ["Milk"], ["Wheat"], ["Peanuts"], ["Eggs"], ["Soy"], ["Tree Nuts"], ["Fish"]',
    restriction_tags JSON NULL COMMENT 'Array of restrictions e.g. ["Dairy products", "Gluten-containing foods", "Excess sugar"]',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ingredients_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Create recipe_ingredients junction table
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

-- 4. Create user_favorites table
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

