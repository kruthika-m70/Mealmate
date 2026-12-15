-- ==============================================================
-- MealMate - Google Authentication Migration
-- Adds google_id, auth_provider, and avatar_url to users table
-- Modifies password to allow NULL for OAuth-authenticated users
-- ==============================================================

-- 1. Modify password to be nullable
ALTER TABLE users MODIFY password VARCHAR(255) NULL;

-- 2. Add google_id with unique constraint if not present
-- Note: Handled idempotently in the migration runner script
