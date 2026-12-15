/**
 * RecipeFilters Component
 * Allows filtering recipes by Category, Dietary Preference, Prep Time, and Calorie range.
 */
import React from 'react';

const CATEGORIES = [
  { label: 'All Meals', value: 'All', icon: '🍽️' },
  { label: 'Breakfast', value: 'Breakfast', icon: '🥞' },
  { label: 'Lunch', value: 'Lunch', icon: '🥗' },
  { label: 'Dinner', value: 'Dinner', icon: '🍲' },
  { label: 'Snacks', value: 'Snacks', icon: '🍎' },
];

const DIETARY_OPTIONS = [
  { label: 'All Diets', value: 'All' },
  { label: 'Vegetarian', value: 'Vegetarian' },
  { label: 'Vegan', value: 'Vegan' },
  { label: 'Eggetarian', value: 'Eggetarian' },
  { label: 'Non-Vegetarian', value: 'Non-Vegetarian' },
];

const PREP_TIME_OPTIONS = [
  { label: 'Any Time', value: '' },
  { label: 'Under 15 mins', value: '15' },
  { label: 'Under 25 mins', value: '25' },
  { label: 'Under 35 mins', value: '35' },
];

const CALORIE_OPTIONS = [
  { label: 'Any Calories', min: '', max: '' },
  { label: 'Low (< 200 kcal)', min: '', max: '200' },
  { label: 'Moderate (200 - 350 kcal)', min: '200', max: '350' },
  { label: 'Substantial (> 350 kcal)', min: '350', max: '' },
];

const RecipeFilters = ({
  category,
  onCategoryChange,
  dietaryType,
  onDietaryChange,
  maxPrepTime,
  onPrepTimeChange,
  calorieRange,
  onCalorieRangeChange,
  onClearFilters,
  totalResults,
}) => {
  const isFiltered = Boolean(
    (category && category !== 'All') ||
    (dietaryType && dietaryType !== 'All') ||
    maxPrepTime ||
    calorieRange.min ||
    calorieRange.max
  );

  return (
    <div className="recipe-filters-panel">
      {/* Category Tabs */}
      <div className="filter-row-categories" role="tablist" aria-label="Recipe Categories">
        {CATEGORIES.map((cat) => {
          const isActive = (category || 'All') === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`category-tab-btn ${isActive ? 'active' : ''}`}
              onClick={() => onCategoryChange(cat.value)}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Control Selectors */}
      <div className="filter-controls-row">
        <div className="filter-groups-left">
          {/* Dietary Filter */}
          <div className="filter-select-group">
            <label htmlFor="filter-dietary">Diet:</label>
            <select
              id="filter-dietary"
              className="filter-select"
              value={dietaryType || 'All'}
              onChange={(e) => onDietaryChange(e.target.value)}
            >
              {DIETARY_OPTIONS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* Prep Time Filter */}
          <div className="filter-select-group">
            <label htmlFor="filter-time">Time:</label>
            <select
              id="filter-time"
              className="filter-select"
              value={maxPrepTime || ''}
              onChange={(e) => onPrepTimeChange(e.target.value)}
            >
              {PREP_TIME_OPTIONS.map((t) => (
                <option key={t.label} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {/* Calorie Filter */}
          <div className="filter-select-group">
            <label htmlFor="filter-calories">Calories:</label>
            <select
              id="filter-calories"
              className="filter-select"
              value={`${calorieRange.min}-${calorieRange.max}`}
              onChange={(e) => {
                const opt = CALORIE_OPTIONS.find(
                  (c) => `${c.min}-${c.max}` === e.target.value
                );
                if (opt) {
                  onCalorieRangeChange(opt.min, opt.max);
                }
              }}
            >
              {CALORIE_OPTIONS.map((c) => (
                <option key={c.label} value={`${c.min}-${c.max}`}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="filter-actions-right">
          {isFiltered && (
            <button
              type="button"
              className="btn-clear-filters"
              onClick={onClearFilters}
              title="Reset all active filters"
            >
              Reset Filters
            </button>
          )}
          <span className="results-count-badge">
            {totalResults} {totalResults === 1 ? 'Recipe' : 'Recipes'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RecipeFilters;

