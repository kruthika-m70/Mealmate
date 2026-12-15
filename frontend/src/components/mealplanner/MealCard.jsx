/**
 * MealCard.jsx
 * Displays an individual meal slot (Breakfast, Lunch, Evening Snacks, Dinner) in the meal plan.
 * Shows image, title, short description, macros, prep time, View Recipe link, and Replace button.
 */
import React from 'react';
import { Link } from 'react-router-dom';

const MealCard = ({ mealType, recipe, onReplace }) => {
  if (!recipe) {
    return (
      <div className="meal-card">
        <div className="meal-card-body">
          <span className="meal-type-badge">{mealType}</span>
          <p className="meal-card-desc">No meal selected for this slot.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="meal-card">
      <div className="meal-card-image-wrapper">
        {recipe.image_url ? (
          <img
            src={recipe.image_url}
            alt={recipe.name}
            className="meal-card-image"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div
          className="meal-card-image-placeholder"
          style={{ display: recipe.image_url ? 'none' : 'flex' }}
        >
          🍽️
        </div>
        <span className="meal-type-badge">{mealType}</span>
      </div>

      <div className="meal-card-body">
        <h3 className="meal-card-name" title={recipe.name}>
          {recipe.name}
        </h3>
        <p className="meal-card-desc" title={recipe.description}>
          {recipe.description || 'Nutritious and balanced meal option tailored to your profile.'}
        </p>

        <div className="meal-card-meta">
          <span className="meal-meta-chip">🥗 {recipe.dietary_type || 'Healthy'}</span>
          {recipe.preparation_time ? (
            <span className="meal-meta-chip time">⏱️ {recipe.preparation_time}m</span>
          ) : null}
        </div>

        <div className="meal-card-nutrition">
          <div className="meal-nutr-item">
            <span className="meal-nutr-value">{Math.round(recipe.calories || 0)}</span>
            <span className="meal-nutr-label">kcal</span>
          </div>
          <div className="meal-nutr-item">
            <span className="meal-nutr-value">{recipe.protein || 0}g</span>
            <span className="meal-nutr-label">Protein</span>
          </div>
          <div className="meal-nutr-item">
            <span className="meal-nutr-value">{recipe.carbohydrates || 0}g</span>
            <span className="meal-nutr-label">Carbs</span>
          </div>
          <div className="meal-nutr-item">
            <span className="meal-nutr-value">{recipe.fiber || 0}g</span>
            <span className="meal-nutr-label">Fiber</span>
          </div>
          <div className="meal-nutr-item">
            <span className="meal-nutr-value">{recipe.fat || 0}g</span>
            <span className="meal-nutr-label">Fat</span>
          </div>
        </div>

        <div className="meal-card-actions">
          <Link
            to={`/recipes/${recipe.id || recipe.recipe_id}`}
            className="planner-btn planner-btn-secondary"
            title="View complete recipe instructions and ingredients"
          >
            View
          </Link>
          <Link
            to={`/recipes/${recipe.id || recipe.recipe_id}/cook`}
            className="planner-btn planner-btn-primary"
            style={{ textDecoration: 'none' }}
            title="Open interactive cooking guide with step checklist and timer"
          >
            👨‍🍳 Cook
          </Link>
          {onReplace && (
            <button
              type="button"
              className="planner-btn planner-btn-outline-sm"
              onClick={() => onReplace(mealType, recipe)}
              title="Replace this meal with an alternative compatible dish"
            >
              🔄
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MealCard;

