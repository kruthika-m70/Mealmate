/**
 * NutritionSummary.jsx
 * Displays caloric and macronutrient totals for a single day or an entire week.
 * Clearly labels all values as estimates and displays non-prescriptive disclaimers.
 */
import React from 'react';

const NutritionSummary = ({ nutrition, title = 'Estimated Daily Nutrition Summary' }) => {
  if (!nutrition) return null;

  return (
    <div className="nutrition-summary">
      <h4 className="nutrition-summary-title">
        <span>📊</span>
        <span>{title}</span>
      </h4>

      <div className="nutrition-grid">
        <div className="nutrition-item">
          <span className="nutrition-value">{nutrition.calories || 0}</span>
          <span className="nutrition-unit">kcal</span>
          <span className="nutrition-label">Total Calories</span>
        </div>
        <div className="nutrition-item">
          <span className="nutrition-value">{nutrition.protein || 0}</span>
          <span className="nutrition-unit">grams</span>
          <span className="nutrition-label">Protein</span>
        </div>
        <div className="nutrition-item">
          <span className="nutrition-value">{nutrition.carbohydrates || 0}</span>
          <span className="nutrition-unit">grams</span>
          <span className="nutrition-label">Carbohydrates</span>
        </div>
        <div className="nutrition-item">
          <span className="nutrition-value">{nutrition.fiber || 0}</span>
          <span className="nutrition-unit">grams</span>
          <span className="nutrition-label">Dietary Fiber</span>
        </div>
        <div className="nutrition-item">
          <span className="nutrition-value">{nutrition.fat || 0}</span>
          <span className="nutrition-unit">grams</span>
          <span className="nutrition-label">Total Fat</span>
        </div>
      </div>

      <p className="nutrition-disclaimer">
        * Nutritional values are estimated per serving based on database recipe data. Values may vary by preparation technique and specific brand ingredients. MealMate meal suggestions are nutritional guides, not medical advice.
      </p>
    </div>
  );
};

export default NutritionSummary;

