-- ============================================================
-- MealMate Day 5: Hybrid Smart Cooking Assistant
-- Table: cooking_chat_messages
-- Stores persistent cooking assistant conversations linked to recipes and users
-- ============================================================
USE mealmate;

CREATE TABLE IF NOT EXISTS cooking_chat_messages (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  user_id     INT NOT NULL,
  recipe_id   INT NULL,
  role        ENUM('user', 'assistant') NOT NULL,
  message     TEXT NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ccm_user
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_ccm_recipe
    FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE SET NULL,
  INDEX idx_ccm_user_recipe (user_id, recipe_id),
  INDEX idx_ccm_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
