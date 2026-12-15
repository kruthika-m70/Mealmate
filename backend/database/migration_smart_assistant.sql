-- Migration: MealMate Smart Nutrition Assistant
-- Creates persistent conversation and message history tables for the integrated AI chatbot.
-- Safe and idempotent: does NOT modify or drop any existing tables.

CREATE TABLE IF NOT EXISTS assistant_conversations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL DEFAULT 'Smart Nutrition Chat',
  language VARCHAR(20) NOT NULL DEFAULT 'en',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_assistant_conv_user (user_id, updated_at),
  CONSTRAINT fk_assistant_conv_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS assistant_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  conversation_id INT NOT NULL,
  sender ENUM('user', 'assistant') NOT NULL,
  message TEXT NOT NULL,
  intent VARCHAR(60) NULL,
  metadata JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_assistant_msg_conv (conversation_id, created_at),
  CONSTRAINT fk_assistant_msg_conv
    FOREIGN KEY (conversation_id) REFERENCES assistant_conversations(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
