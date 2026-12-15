/**
 * Recipe Routes
 * Maps recipe endpoints and applies authentication middlewares.
 */
const express = require('express');
const router = express.Router();
const { verifyToken, optionalVerifyToken } = require('../middleware/authMiddleware');
const {
  getRecipes,
  getRecipeById,
  getFavorites,
  addFavorite,
  removeFavorite,
} = require('../controllers/recipeController');

// Favorites list (Private - strictly requires authentication)
// Note: Must be declared before /:id to prevent matching 'favorites' as an ID parameter
router.get('/favorites', verifyToken, getFavorites);

// Recipe listing & filtering (Public / enhanced when authenticated)
router.get('/', optionalVerifyToken, getRecipes);

// Recipe details (Public / enhanced when authenticated)
router.get('/:id', optionalVerifyToken, getRecipeById);

// Favorite toggle actions (Private - strictly requires authentication)
router.post('/:id/favorite', verifyToken, addFavorite);
router.delete('/:id/favorite', verifyToken, removeFavorite);

module.exports = router;

