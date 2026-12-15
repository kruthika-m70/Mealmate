/**
 * MealNutritionAnalysis – Meal-wise nutritional breakdown (Breakfast, Lunch, Snacks, Dinner, Other).
 */
import React, { useState } from 'react';

export default function MealNutritionAnalysis({ mealAnalysisData, onDeleteItem }) {
  const meals = mealAnalysisData?.meals || [];
  const totalCalories = mealAnalysisData?.total_calories || 0;
  const [expandedSlot, setExpandedSlot] = useState(null);

  const toggleSlot = (cat) => {
    setExpandedSlot(expandedSlot === cat ? null : cat);
  };

  return (
    <div className="nutrition-card">
      <div className="nutrition-card-header">
        <h2 className="nutrition-card-title">
          <span>🍴</span> Meal-Wise Nutritional Breakdown
        </h2>
        <span style={{ fontSize: '0.82rem', color: '#718096' }}>
          Day Total: {totalCalories} kcal
        </span>
      </div>

      {meals.map((slot) => {
        const isExpanded = expandedSlot === slot.meal_category;

        return (
          <div key={slot.meal_category} className="meal-slot-card">
            <div className="meal-slot-header" onClick={() => toggleSlot(slot.meal_category)}>
              <div className="meal-slot-title">
                <span>{slot.meal_category === 'Breakfast' ? '🌅' : slot.meal_category === 'Lunch' ? '☀️' : slot.meal_category === 'Evening Snacks' ? '☕' : slot.meal_category === 'Dinner' ? '🌙' : '🍲'}</span>
                <strong>{slot.meal_category}</strong>
                <span style={{ fontSize: '0.78rem', color: '#718096', fontWeight: 'normal' }}>
                  ({slot.items_count} items)
                </span>
              </div>

              <div className="meal-slot-stats">
                <span><strong>{slot.calories}</strong> kcal ({slot.contribution_percentage}%)</span>
                <span>💪 {slot.protein}g P</span>
                <span>🌾 {slot.carbohydrates}g C</span>
                <span>🥑 {slot.fat}g F</span>
                <span style={{ color: '#2E7D32', fontWeight: 600 }}>{isExpanded ? '▲' : '▼'}</span>
              </div>
            </div>

            {isExpanded && (
              <div className="meal-slot-body">
                {slot.items.length === 0 ? (
                  <p style={{ color: '#A0AEC0', fontSize: '0.85rem', fontStyle: 'italic', margin: 0 }}>
                    No food items logged for this meal category.
                  </p>
                ) : (
                  <div>
                    {slot.items.map((item) => (
                      <div key={item.id} className="consumed-item-row">
                        <div className="item-name-part">
                          {item.recipe_name}
                          <span style={{ fontSize: '0.78rem', color: '#718096', marginLeft: 6 }}>
                            ({item.servings} serving{item.servings > 1 ? 's' : ''})
                          </span>
                          {item.consumed_time && (
                            <span style={{ fontSize: '0.75rem', color: '#A0AEC0', marginLeft: 6 }}>
                              • {item.consumed_time}
                            </span>
                          )}
                        </div>

                        <div className="item-macro-chips">
                          <span>🔥 {item.nutrients.calories} kcal</span>
                          <span>💪 {item.nutrients.protein}g</span>
                          <span>🌾 {item.nutrients.carbohydrates}g</span>
                          <span>🥑 {item.nutrients.fat}g</span>
                        </div>

                        <button
                          className="btn-item-action delete"
                          onClick={() => onDeleteItem(item.id)}
                          title="Remove item"
                        >
                          ✕ Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
