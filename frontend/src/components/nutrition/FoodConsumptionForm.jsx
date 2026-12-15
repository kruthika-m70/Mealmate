/**
 * FoodConsumptionForm – Form to log actual food intake with recipe selection and servings.
 */
import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const MEAL_CATEGORIES = ['Breakfast', 'Lunch', 'Evening Snacks', 'Dinner', 'Other'];

export default function FoodConsumptionForm({ selectedDate, onLogSuccess }) {
  const [recipes, setRecipes] = useState([]);
  const [recipeId, setRecipeId] = useState('');
  const [mealCategory, setMealCategory] = useState('Breakfast');
  const [servings, setServings] = useState(1);
  const [consumedTime, setConsumedTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load recipes list for dropdown
  useEffect(() => {
    setLoading(true);
    api.get('/recipes')
      .then((res) => {
        const list = res.data?.data || res.data || [];
        setRecipes(Array.isArray(list) ? list : []);
        if (list.length > 0) setRecipeId(list[0].id);
      })
      .catch(() => setRecipes([]))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!recipeId) return;

    setSubmitting(true);
    try {
      await onLogSuccess({
        recipe_id: Number(recipeId),
        meal_category: mealCategory,
        servings: Number(servings),
        consumed_date: selectedDate,
        consumed_time: consumedTime || null,
      });
      setServings(1);
      setConsumedTime('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="nutrition-card">
      <div className="nutrition-card-header">
        <h2 className="nutrition-card-title">
          <span>🍽️</span> Record Food Intake
        </h2>
        <span style={{ fontSize: '0.82rem', color: '#718096' }}>
          *Only consumed food counts toward daily totals
        </span>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="consumption-form-grid">
          {/* Recipe Select */}
          <div className="form-group-custom" style={{ gridColumn: 'span 2' }}>
            <label>Select Recipe / Dish</label>
            <select
              className="form-control-custom"
              value={recipeId}
              onChange={(e) => setRecipeId(e.target.value)}
              required
            >
              {loading ? (
                <option value="">Loading recipes...</option>
              ) : (
                recipes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.calories} kcal/serving • {r.dietary_type})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Meal Category */}
          <div className="form-group-custom">
            <label>Meal Category</label>
            <select
              className="form-control-custom"
              value={mealCategory}
              onChange={(e) => setMealCategory(e.target.value)}
            >
              {MEAL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Servings */}
          <div className="form-group-custom">
            <label>Servings Consumed</label>
            <input
              type="number"
              step="0.25"
              min="0.25"
              max="20"
              className="form-control-custom"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              required
            />
          </div>

          {/* Time */}
          <div className="form-group-custom">
            <label>Time (optional)</label>
            <input
              type="time"
              className="form-control-custom"
              value={consumedTime}
              onChange={(e) => setConsumedTime(e.target.value)}
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn-nav-date"
          style={{ background: '#2E7D32', color: '#ffffff', borderColor: '#2E7D32', padding: '9px 20px' }}
          disabled={submitting || recipes.length === 0}
        >
          {submitting ? 'Logging...' : '+ Log Food Intake'}
        </button>
      </form>
    </div>
  );
}
