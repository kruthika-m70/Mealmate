/**
 * RecipePreparation.jsx
 * Day 5 – Module A: Smart Recipe Preparation Guidance
 *
 * Displays:
 * - Ingredient preparation guidance (soaking, washing, dicing, room temp prep)
 * - Recommended cooking methods for the recipe
 * - Estimated preparation and cooking times
 * - Step-by-step preparation instructions
 */
import React from 'react';

const RecipePreparation = ({ guidance }) => {
  if (!guidance) return null;

  const {
    instructions = [],
    ingredient_prep_guidance = [],
    recommended_methods = [],
    preparation_time = 20,
    cooking_time = 15,
    total_time = 35,
    servings = 2,
  } = guidance;

  return (
    <div className="assistant-section-card recipe-prep-card">
      <div className="assistant-card-header">
        <div className="card-title-group">
          <span className="card-icon">👩‍🍳</span>
          <div>
            <h3 className="assistant-card-title">Smart Recipe Preparation Guidance</h3>
            <p className="assistant-card-sub">
              Step-by-step instructions and culinary recommendations for optimal nutrition.
            </p>
          </div>
        </div>
      </div>

      {/* Time & Servings Summary Strip */}
      <div className="prep-time-strip">
        <div className="time-strip-item">
          <span className="strip-label">Prep Time</span>
          <span className="strip-val">⏱️ {preparation_time} min</span>
        </div>
        <div className="time-strip-item">
          <span className="strip-label">Cooking Time</span>
          <span className="strip-val">🔥 {cooking_time} min</span>
        </div>
        <div className="time-strip-item">
          <span className="strip-label">Total Time</span>
          <span className="strip-val">⏳ {total_time} min</span>
        </div>
        <div className="time-strip-item">
          <span className="strip-label">Standard Yield</span>
          <span className="strip-val">👥 {servings} servings</span>
        </div>
      </div>

      {/* Recommended Cooking Methods */}
      {recommended_methods.length > 0 && (
        <div className="recommended-methods-box">
          <h4 className="sub-box-title">
            <span>🔥</span>
            <span>Recommended Cooking Methods</span>
          </h4>
          <div className="methods-chips-grid">
            {recommended_methods.map((method) => (
              <div key={method.id} className="method-pill-card">
                <span className="method-pill-icon">{method.icon}</span>
                <div className="method-pill-info">
                  <strong>{method.name}</strong>
                  <p>{method.meaning}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ingredient Prep Guidance */}
      {ingredient_prep_guidance.length > 0 && (
        <div className="ingredient-prep-box">
          <h4 className="sub-box-title">
            <span>🥕</span>
            <span>Ingredient Prep Techniques</span>
          </h4>
          <ul className="prep-tips-list">
            {ingredient_prep_guidance.map((tip, idx) => (
              <li key={idx} className="prep-tip-item">
                <span className="prep-tip-bullet">✓</span>
                <span className="prep-tip-text">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Preparation Instructions */}
      <div className="instructions-flow-box">
        <h4 className="sub-box-title">
          <span>📋</span>
          <span>Preparation Instructions</span>
        </h4>
        <div className="instructions-numbered-list">
          {instructions.map((step, idx) => (
            <div key={idx} className="instruction-step-card">
              <span className="step-badge">{idx + 1}</span>
              <p className="step-text">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RecipePreparation;
