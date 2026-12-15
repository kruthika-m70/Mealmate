-- ==============================================================
-- MealMate Day 2 Migration
-- Adds height_cm and weight_kg columns to user_profiles table
-- Run this ONLY if user_profiles table already exists from Day 2.
-- ==============================================================
USE mealmate;

ALTER TABLE user_profiles
  ADD COLUMN IF NOT EXISTS height_cm DECIMAL(5,2) NULL AFTER age,
  ADD COLUMN IF NOT EXISTS weight_kg DECIMAL(5,2) NULL AFTER height_cm;

