/**
 * WeeklyMealPlan.jsx
 * Displays a 7-day meal plan with intuitive day-by-day tabs (e.g., Monday through Sunday),
 * viewing the selected day's 4 meals, and weekly aggregate nutritional breakdown.
 */
import React, { useState } from 'react';
import DailyMealPlan from './DailyMealPlan';
import NutritionSummary from './NutritionSummary';

const WeeklyMealPlan = ({ plan, onReplaceMeal }) => {
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  if (!plan || !plan.days || plan.days.length === 0) return null;

  const activeDay = plan.days[selectedDayIndex] || plan.days[0];

  return (
    <div className="weekly-meal-plan-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* 7-Day Tab Selector */}
      <div className="weekly-tabs" role="tablist" aria-label="Select day of the week">
        {plan.days.map((day, idx) => {
          const isActive = idx === selectedDayIndex;
          return (
            <button
              key={day.date || idx}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`weekly-tab-btn ${isActive ? 'active' : ''}`}
              onClick={() => setSelectedDayIndex(idx)}
            >
              <span className="weekly-tab-day">{day.day_label || `Day ${idx + 1}`}</span>
              <span className="weekly-tab-date">{day.date}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Day View */}
      <div className="weekly-day-panel">
        <DailyMealPlan
          day={activeDay}
          onReplaceMeal={onReplaceMeal}
        />
      </div>

      {/* 7-Day Cumulative Nutrition Overview */}
      {plan.total_nutrition && (
        <NutritionSummary
          nutrition={plan.total_nutrition}
          title="7-Day Cumulative Nutritional Total (Entire Week)"
        />
      )}
    </div>
  );
};

export default WeeklyMealPlan;

