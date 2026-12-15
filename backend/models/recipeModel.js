/**
 * Recipe Model
 * Provides parameterized SQL queries for recipes, ingredients, and favorites.
 */
const { pool } = require('../config/db');

/**
 * Safely parse JSON values returned from MySQL.
 */
const safeJsonParse = (val, fallback = []) => {
  if (!val) return fallback;
  if (Array.isArray(val) || typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
};

/**
 * Formats a raw recipe row from MySQL.
 */
const formatRecipe = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    recipe_id: row.id, // alias for consistency
    name: row.name,
    description: row.description,
    category: row.category,
    dietary_type: row.dietary_type,
    image_url: row.image_url,
    preparation_time: Number(row.preparation_time),
    cooking_time: row.cooking_time !== undefined && row.cooking_time !== null ? Number(row.cooking_time) : 15,
    servings: Number(row.servings),
    calories: Number(row.calories),
    protein: parseFloat(row.protein),
    carbohydrates: parseFloat(row.carbohydrates),
    fiber: parseFloat(row.fiber),
    fat: parseFloat(row.fat),
    instructions: safeJsonParse(row.instructions, []),
    cooking_tips: safeJsonParse(row.cooking_tips, [
      'Prepare and measure all fresh ingredients beforehand for smooth cooking.',
      'Maintain the recommended heat level for consistent texture and flavor.',
      'Taste and adjust seasoning lightly toward the end of cooking.'
    ]),
    allergen_verification_status: row.allergen_verification_status || 'Unverified',
    restriction_tags: safeJsonParse(row.restriction_tags, []),
    is_active: Boolean(row.is_active),
    is_favorite: Boolean(row.is_favorite),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

/**
 * Retrieve all recipes with optional filters, search, allergen exclusions, and favorite status.
 */
const getAllRecipes = async (filters = {}, currentUserId = null) => {
  const conditions = ['r.is_active = TRUE'];
  const values = [];

  // Base SELECT clause with is_favorite check
  let favoriteSelect = 'FALSE as is_favorite';
  if (currentUserId) {
    favoriteSelect = `EXISTS(
      SELECT 1 FROM user_favorites uf 
      WHERE uf.recipe_id = r.id AND uf.user_id = ?
    ) as is_favorite`;
    values.push(currentUserId);
  }

  // 1. Category Filter
  if (filters.category && filters.category !== 'All') {
    conditions.push('r.category = ?');
    values.push(filters.category);
  }

  // 2. Dietary Preference Filter
  if (filters.dietary_type && filters.dietary_type !== 'All') {
    conditions.push('r.dietary_type = ?');
    values.push(filters.dietary_type);
  }

  // 3. Preparation Time Filter (max minutes)
  if (filters.max_prep_time && !isNaN(Number(filters.max_prep_time))) {
    conditions.push('r.preparation_time <= ?');
    values.push(Number(filters.max_prep_time));
  }

  // 4. Calories Filters
  if (filters.min_calories && !isNaN(Number(filters.min_calories))) {
    conditions.push('r.calories >= ?');
    values.push(Number(filters.min_calories));
  }
  if (filters.max_calories && !isNaN(Number(filters.max_calories))) {
    conditions.push('r.calories <= ?');
    values.push(Number(filters.max_calories));
  }

  // 5. Search Filter (by Recipe Name, Description, Category, or Ingredient Name)
  if (filters.search && filters.search.trim()) {
    const term = `%${filters.search.trim()}%`;
    conditions.push(`(
      r.name LIKE ? 
      OR r.description LIKE ? 
      OR r.category LIKE ? 
      OR EXISTS (
        SELECT 1 
        FROM recipe_ingredients ri 
        JOIN ingredients i ON ri.ingredient_id = i.id 
        WHERE ri.recipe_id = r.id AND i.name LIKE ?
      )
    )`);
    values.push(term, term, term, term);
  }

  // 6. Allergy Exclusion Filter
  // Accepts array of allergens or comma-separated string e.g. ['Peanuts', 'Milk']
  let excludedAllergies = [];
  if (Array.isArray(filters.exclude_allergies)) {
    excludedAllergies = filters.exclude_allergies.map(a => String(a).trim()).filter(Boolean);
  } else if (typeof filters.exclude_allergies === 'string' && filters.exclude_allergies.trim()) {
    try {
      const parsed = JSON.parse(filters.exclude_allergies);
      if (Array.isArray(parsed)) excludedAllergies = parsed;
    } catch {
      excludedAllergies = filters.exclude_allergies.split(',').map(a => a.trim()).filter(Boolean);
    }
  }

  // Filter out any "No Known Allergies" or "None" tags
  excludedAllergies = excludedAllergies.filter(
    a => !/no known|none|no allergy/i.test(a)
  );

  if (excludedAllergies.length > 0) {
    // Exclude recipes containing any of the specified allergens in their ingredients
    const allergenClauses = excludedAllergies.map(() => `JSON_SEARCH(LOWER(CAST(i.allergen_tags AS CHAR)), 'one', LOWER(?)) IS NOT NULL`);
    conditions.push(`r.id NOT IN (
      SELECT ri.recipe_id 
      FROM recipe_ingredients ri 
      JOIN ingredients i ON ri.ingredient_id = i.id 
      WHERE i.allergen_tags IS NOT NULL AND (${allergenClauses.join(' OR ')})
    )`);
    for (const allergen of excludedAllergies) {
      values.push(`%${allergen.toLowerCase()}%`);
    }
  }

  // 7. Food Restrictions Exclusion Filter
  let excludedRestrictions = [];
  if (Array.isArray(filters.exclude_restrictions)) {
    excludedRestrictions = filters.exclude_restrictions.map(r => String(r).trim()).filter(Boolean);
  } else if (typeof filters.exclude_restrictions === 'string' && filters.exclude_restrictions.trim()) {
    try {
      const parsed = JSON.parse(filters.exclude_restrictions);
      if (Array.isArray(parsed)) excludedRestrictions = parsed;
    } catch {
      excludedRestrictions = filters.exclude_restrictions.split(',').map(r => r.trim()).filter(Boolean);
    }
  }

  excludedRestrictions = excludedRestrictions.filter(
    r => !/no known|none|no restriction/i.test(r)
  );

  if (excludedRestrictions.length > 0) {
    const restrictionClausesInRecipe = excludedRestrictions.map(() => `JSON_SEARCH(LOWER(CAST(r.restriction_tags AS CHAR)), 'one', LOWER(?)) IS NOT NULL`);
    const restrictionClausesInIngredients = excludedRestrictions.map(() => `JSON_SEARCH(LOWER(CAST(i.restriction_tags AS CHAR)), 'one', LOWER(?)) IS NOT NULL`);

    conditions.push(`(
      (r.restriction_tags IS NULL OR NOT (${restrictionClausesInRecipe.join(' OR ')}))
      AND r.id NOT IN (
        SELECT ri.recipe_id 
        FROM recipe_ingredients ri 
        JOIN ingredients i ON ri.ingredient_id = i.id 
        WHERE i.restriction_tags IS NOT NULL AND (${restrictionClausesInIngredients.join(' OR ')})
      )
    )`);

    for (const resTag of excludedRestrictions) {
      values.push(`%${resTag.toLowerCase()}%`);
    }
    for (const resTag of excludedRestrictions) {
      values.push(`%${resTag.toLowerCase()}%`);
    }
  }

  const query = `
    SELECT 
      r.*,
      ${favoriteSelect}
    FROM recipes r
    WHERE ${conditions.join(' AND ')}
    ORDER BY r.id ASC
  `;

  const [rows] = await pool.execute(query, values);
  return rows.map(formatRecipe);
};

/**
 * Retrieve recipe details by primary key ID, including full ingredients and favorite status.
 */
const getRecipeById = async (recipeId, currentUserId = null) => {
  const values = [];
  let favoriteSelect = 'FALSE as is_favorite';

  if (currentUserId) {
    favoriteSelect = `EXISTS(
      SELECT 1 FROM user_favorites uf 
      WHERE uf.recipe_id = r.id AND uf.user_id = ?
    ) as is_favorite`;
    values.push(currentUserId);
  }

  values.push(recipeId);

  const query = `
    SELECT 
      r.*,
      ${favoriteSelect}
    FROM recipes r
    WHERE r.id = ? AND r.is_active = TRUE
    LIMIT 1
  `;

  const [rows] = await pool.execute(query, values);
  if (rows.length === 0) return null;

  const recipe = formatRecipe(rows[0]);

  // Fetch ingredients for this recipe
  const ingredientsQuery = `
    SELECT 
      i.id,
      i.name,
      ri.quantity,
      ri.unit,
      i.allergen_tags,
      i.restriction_tags
    FROM recipe_ingredients ri
    JOIN ingredients i ON ri.ingredient_id = i.id
    WHERE ri.recipe_id = ?
    ORDER BY ri.id ASC
  `;
  const [ingRows] = await pool.execute(ingredientsQuery, [recipeId]);

  const allAllergens = new Set();
  const allRestrictions = new Set(recipe.restriction_tags || []);

  const ingredients = ingRows.map((ing) => {
    const allergenTags = safeJsonParse(ing.allergen_tags, []);
    const restrictionTags = safeJsonParse(ing.restriction_tags, []);

    allergenTags.forEach(a => allAllergens.add(a));
    restrictionTags.forEach(r => allRestrictions.add(r));

    return {
      id: ing.id,
      name: ing.name,
      quantity: ing.quantity,
      unit: ing.unit,
      allergen_tags: allergenTags,
      restriction_tags: restrictionTags,
    };
  });

  return {
    ...recipe,
    ingredients,
    allergens: Array.from(allAllergens),
    restriction_tags: Array.from(allRestrictions),
  };
};

/**
 * Retrieve user's favorite recipes.
 */
const getUserFavorites = async (userId) => {
  const query = `
    SELECT 
      r.*,
      TRUE as is_favorite,
      uf.created_at as favorited_at
    FROM user_favorites uf
    JOIN recipes r ON uf.recipe_id = r.id
    WHERE uf.user_id = ? AND r.is_active = TRUE
    ORDER BY uf.created_at DESC
  `;
  const [rows] = await pool.execute(query, [userId]);
  return rows.map(formatRecipe);
};

/**
 * Add a recipe to user favorites.
 * Prevents duplicate favorites using database constraint or checking existence.
 */
const addFavorite = async (userId, recipeId) => {
  // Verify recipe exists
  const [recCheck] = await pool.execute(
    'SELECT id, name FROM recipes WHERE id = ? AND is_active = TRUE LIMIT 1',
    [recipeId]
  );
  if (recCheck.length === 0) {
    return { success: false, notFound: true, message: 'Recipe not found' };
  }

  // Insert favorite (duplicate protected)
  try {
    const [result] = await pool.execute(
      'INSERT INTO user_favorites (user_id, recipe_id) VALUES (?, ?)',
      [userId, recipeId]
    );
    return {
      success: true,
      alreadyExisted: false,
      favoriteId: result.insertId,
      message: 'Recipe added to favorites successfully',
      recipeName: recCheck[0].name,
    };
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return {
        success: true,
        alreadyExisted: true,
        message: 'Recipe is already in your favorites',
        recipeName: recCheck[0].name,
      };
    }
    throw error;
  }
};

/**
 * Remove a recipe from user favorites.
 */
const removeFavorite = async (userId, recipeId) => {
  const [result] = await pool.execute(
    'DELETE FROM user_favorites WHERE user_id = ? AND recipe_id = ?',
    [userId, recipeId]
  );
  return {
    success: true,
    affectedRows: result.affectedRows,
    removed: result.affectedRows > 0,
    message: result.affectedRows > 0 ? 'Recipe removed from favorites' : 'Recipe was not in favorites',
  };
};

/**
 * Check if a recipe is favorited by user.
 */
const isFavorite = async (userId, recipeId) => {
  const [rows] = await pool.execute(
    'SELECT id FROM user_favorites WHERE user_id = ? AND recipe_id = ? LIMIT 1',
    [userId, recipeId]
  );
  return rows.length > 0;
};

module.exports = {
  getAllRecipes,
  getRecipeById,
  getUserFavorites,
  addFavorite,
  removeFavorite,
  isFavorite,
};

