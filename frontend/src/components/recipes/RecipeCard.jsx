/**
 * RecipeCard Component
 * Displays a recipe in a responsive card format with quick metadata,
 * favorite toggle button, allergen caution if relevant, and view details action.
 */
import React from 'react';
import { Link } from 'react-router-dom';

const FALLBACK_RECIPE_IMAGE = '/images/recipe-placeholder.jpg';

const RecipeCard = ({
  recipe,
  isFavorited,
  onToggleFavorite,
  userAllergenMatch = null,
}) => {
  const dietaryClass = (recipe.dietary_type || '').toLowerCase().replace(/\s+/g, '-');

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleFavorite(recipe.id);
  };

  return (
    <div className="recipe-card">
      <div className="recipe-card-image-wrap">
        <img
          src={recipe.image_url || FALLBACK_RECIPE_IMAGE}
          alt={recipe.name}
          className="recipe-card-img"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_RECIPE_IMAGE;
          }}
        />

        {/* Badges on Top Left */}
        <div className="recipe-card-badges">
          <span className="badge-category">{recipe.category}</span>
          <span className={`badge-dietary ${dietaryClass}`}>
            {recipe.dietary_type === 'Vegetarian' && '🌱 '}
            {recipe.dietary_type === 'Vegan' && '🌿 '}
            {recipe.dietary_type === 'Eggetarian' && '🥚 '}
            {recipe.dietary_type === 'Non-Vegetarian' && '🍗 '}
            {recipe.dietary_type}
          </span>
        </div>

        {/* Favorite Button on Top Right */}
        <button
          type="button"
          className={`btn-fav-toggle-card ${isFavorited ? 'favorited' : ''}`}
          onClick={handleFavoriteClick}
          title={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
          aria-label={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={isFavorited ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="fav-heart-icon"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      </div>

      <div className="recipe-card-body">
        <h3 className="recipe-card-title">{recipe.name}</h3>
        <p className="recipe-card-desc">{recipe.description}</p>

        {/* User Allergen Caution if matched with user's profile */}
        {userAllergenMatch && (
          <div className="allergen-warning-chip" title="Contains an ingredient on your profile allergy list">
            <span>⚠️</span>
            <span>Contains {userAllergenMatch}</span>
          </div>
        )}

        {/* Quick Nutrition & Prep Time Strip */}
        <div className="recipe-card-metrics">
          <div className="metric-pill" title="Preparation Time">
            <span className="metric-icon">⏱️</span>
            <span>{recipe.preparation_time}m</span>
          </div>
          <div className="metric-pill" title="Calories per serving">
            <span className="metric-icon">🔥</span>
            <span>{recipe.calories} kcal</span>
          </div>
          <div className="metric-pill" title="Protein per serving">
            <span className="metric-icon">💪</span>
            <span>{recipe.protein}g P</span>
          </div>
        </div>

        <div className="recipe-card-actions">
          <Link to={`/recipes/${recipe.id}`} className="btn-view-recipe">
            View Recipe
          </Link>
          <Link
            to={`/recipes/${recipe.id}/cook`}
            className="btn-cook-recipe"
            title="Start interactive step-by-step cooking guide"
          >
            👨‍🍳 Cook
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;

