import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const MEAL_FILTERS = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack'];

export default function RecommendedRecipes({
  recipes = [],
  selectedCategory,
  onFilterCategory,
  loading = false,
}) {
  return (
    <div className="recommended-recipes-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h2 style={{ margin: '0 0 6px', color: '#1B5E20' }}>Allergy-Safe Healthy Recipes</h2>
          <p style={{ margin: 0, color: '#718096', fontSize: '0.92rem' }}>
            Curated from real recipes in your database, strictly excluding your registered allergens and dietary restrictions.
          </p>
        </div>

        <div className="category-filter-bar" style={{ margin: 0 }}>
          {MEAL_FILTERS.map((cat) => (
            <button
              key={cat}
              className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => onFilterCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty-state-box">
          <div className="empty-icon">🍳</div>
          <h3>Finding recipes matching your nutritional profile...</h3>
        </div>
      ) : recipes.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-icon">🥗</div>
          <h3>No matching recipes found</h3>
          <p>Try switching categories or check back after exploring recipe manager.</p>
        </div>
      ) : (
        <div className="tips-grid">
          {recipes.map((recipe) => (
            <div key={recipe.id} className="recipe-card-tips">
              <div className="recipe-img-container">
                <img
                  src={recipe.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80'}
                  alt={recipe.name}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600&auto=format&fit=crop&q=80';
                  }}
                />
                <span className="recipe-dietary-badge">
                  {recipe.dietary_type || 'Healthy'}
                </span>
              </div>

              <div className="recipe-tips-content">
                <h3 className="recipe-tips-title">{recipe.name}</h3>

                <div className="recipe-tips-macros">
                  <span className="recipe-macro-pill">🔥 {recipe.calories} kcal</span>
                  <span className="recipe-macro-pill">🥩 {recipe.protein}g P</span>
                  <span className="recipe-macro-pill">🌾 {recipe.fiber}g Fib</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#718096', marginBottom: '14px' }}>
                  <span>⏱️ { (recipe.preparation_time || 0) + (recipe.cooking_time || 0) } mins</span>
                  <span>🍽️ {recipe.servings || 1} serving(s)</span>
                </div>

                <Link to={`/recipes/${recipe.id}`} className="recipe-tips-btn">
                  View Recipe & Guide &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
