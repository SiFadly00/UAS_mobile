USE resep_app;

CREATE TABLE IF NOT EXISTS recipe_favorites (
  user_id INT NOT NULL,
  recipe_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, recipe_id),
  INDEX idx_recipe_favorites_recipe (recipe_id),
  CONSTRAINT fk_recipe_favorites_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_recipe_favorites_recipe
    FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO recipe_favorites (user_id, recipe_id)
SELECT user_id, id FROM recipes WHERE is_favorite = TRUE;
