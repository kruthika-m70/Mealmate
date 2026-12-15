-- ==============================================================
-- MealMate Day 2 Profile Module Improvements Migration
-- Adds all new fields required by Day 2 specifications to user_profiles:
-- gender, height_cm, current_weight_kg, target_weight_kg,
-- fitness_goal, goal_timeline, planner_type, preferred_cuisines,
-- food_dislikes, preferred_snacks, and updates activity_level to include Extra Active.
-- ==============================================================

USE mealmate;

ALTER TABLE user_profiles 
  ADD COLUMN IF NOT EXISTS gender ENUM('Male', 'Female', 'Prefer not to say') NULL AFTER age,
  ADD COLUMN IF NOT EXISTS height_cm DECIMAL(5,2) NULL AFTER gender,
  ADD COLUMN IF NOT EXISTS current_weight_kg DECIMAL(5,2) NULL AFTER height_cm,
  ADD COLUMN IF NOT EXISTS target_weight_kg DECIMAL(5,2) NULL AFTER current_weight_kg,
  ADD COLUMN IF NOT EXISTS fitness_goal ENUM('Weight Loss', 'Weight Gain', 'Maintain Weight') NULL AFTER target_weight_kg,
  ADD COLUMN IF NOT EXISTS goal_timeline ENUM('Gradual', 'No specific timeline') NULL AFTER fitness_goal,
  ADD COLUMN IF NOT EXISTS planner_type ENUM('normal', 'diet') DEFAULT 'normal' AFTER goal_timeline,
  MODIFY COLUMN activity_level ENUM('Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active', 'Extra Active') NULL,
  ADD COLUMN IF NOT EXISTS preferred_cuisines JSON NULL AFTER activity_level,
  ADD COLUMN IF NOT EXISTS food_dislikes TEXT NULL AFTER preferred_cuisines,
  ADD COLUMN IF NOT EXISTS preferred_snacks TEXT NULL AFTER food_dislikes;

