/**
 * DailyMealPlan.jsx
 * Renders the 4 meal slots (Breakfast, Lunch, Evening Snacks, Dinner) in a responsive grid
 * followed by the daily nutrition summary.
 */
import React from 'react';
import MealCard from './MealCard';
import NutritionSummary from './NutritionSummary';

const MEAL_ORDER = ['Breakfast', 'Lunch', 'Evening Snacks', 'Dinner'];

const DailyMealPlan = ({ day, onReplaceMeal }) => {
  if (!day || !day.meals) return null;

  return (
    <div className="daily-meal-plan-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="day-plan-grid">
        {MEAL_ORDER.map((slot) => (
          <MealCard
            key={slot}
            mealType={slot}
            recipe={day.meals[slot]}
            onReplace={onReplaceMeal ? (mealType, recipe) => onReplaceMeal(day.date, mealType, recipe) : null}
          />
        ))}
      </div>

      <NutritionSummary
        nutrition={day.nutrition}
        title={`Estimated Nutrition for ${day.day_label || day.date || 'Today'}`}
      />
    </div>
  );
};

export default DailyMealPlan;

