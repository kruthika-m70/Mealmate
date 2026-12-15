/**
 * NutritionSuggestions – Personalized, rule-based recipe suggestions based on logged intake.
 */
import React from 'react';
import { Link } from 'react-router-dom';

export default function NutritionSuggestions({ suggestionsData }) {
  const suggestions = suggestionsData?.suggestions || [];

  if (suggestions.length === 0) return null;

  return (
    <div className="nutrition-card">
      <div className="nutrition-card-header">
        <h2 className="nutrition-card-title">
          <span>💡</span> Personalized Nutritional Recommendations
        </h2>
        <span style={{ fontSize: '0.82rem', color: '#718096' }}>
          *Targeted healthy recipe alternatives matching your diet
        </span>
      </div>

      {suggestions.map((block, index) => (
        <div key={index} className="suggestions-block">
          <h3>🌿 {block.category}</h3>
          <p className="suggestions-reason">{block.reason}</p>

          <div className="suggested-recipes-grid">
            {block.recipes.map((r) => (
              <div key={r.id} className="suggested-recipe-card">
                <div className="suggested-recipe-name">{r.name}</div>
                <div className="suggested-recipe-meta">
                  🔥 {r.calories} kcal • 💪 {r.protein}g protein • 🌿 {r.fiber}g fiber
                </div>
                <div style={{ marginTop: 'auto', display: 'flex', gap: 8 }}>
                  <Link
                    to={`/recipes/${r.id}`}
                    className="btn-item-action"
                    style={{ textDecoration: 'none', color: '#2E7D32', borderColor: '#C8E6C9' }}
                  >
                    View Recipe
                  </Link>
                  <Link
                    to={`/cooking-assistant?recipe_id=${r.id}`}
                    className="btn-item-action"
                    style={{ textDecoration: 'none', color: '#E65100', borderColor: '#FFCC80' }}
                  >
                    Cook Dish
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
