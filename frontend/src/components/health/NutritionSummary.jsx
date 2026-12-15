/**
 * NutritionSummary – Displays consumed nutrition vs daily estimated targets.
 * Shows meals planned/logged for the day with Mark as Eaten / Mark as Skipped actions.
 */
import React from 'react';

export default function NutritionSummary({ dailyData, onUpdateMealStatus }) {
  const { consumed = {}, targets = {}, meals = [] } = dailyData || {};

  const cal = consumed.calories || 0;
  const targetCal = targets.target_calories || 2000;
  const calPct = Math.min(100, Math.round((cal / targetCal) * 100));

  return (
    <div className="health-section">
      <div className="health-section-header">
        <h2 className="health-section-title">
          <span>🥗</span> Daily Nutrition &amp; Meal Tracking
        </h2>
        <span style={{ fontSize: '0.82rem', color: '#718096' }}>
          *Only meals marked as <strong>Eaten</strong> count towards totals
        </span>
      </div>

      {/* Energy & Calorie Progress */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.9rem' }}>
          <span><strong>Calories Consumed:</strong> {cal} kcal</span>
          <span style={{ color: '#718096' }}>Estimated Target: {targetCal} kcal ({calPct}%)</span>
        </div>
        <div className="overview-progress-bar" style={{ height: 12 }}>
          <div
            className="overview-progress-fill fill-green"
            style={{ width: `${calPct}%` }}
          />
        </div>
      </div>

      {/* Macronutrient Breakdown */}
      <div className="nutrition-macros-row">
        <div className="macro-box">
          <div className="macro-name">Protein</div>
          <div className="macro-amount">{consumed.protein || 0}g</div>
          <div className="macro-target">Target: {targets.target_protein || 0}g</div>
        </div>
        <div className="macro-box">
          <div className="macro-name">Carbs</div>
          <div className="macro-amount">{consumed.carbohydrates || 0}g</div>
          <div className="macro-target">Target: {targets.target_carbohydrates || 0}g</div>
        </div>
        <div className="macro-box">
          <div className="macro-name">Fat</div>
          <div className="macro-amount">{consumed.fat || 0}g</div>
          <div className="macro-target">Target: {targets.target_fat || 0}g</div>
        </div>
        <div className="macro-box">
          <div className="macro-name">Fiber</div>
          <div className="macro-amount">{consumed.fiber || 0}g</div>
          <div className="macro-target">Target: {targets.target_fiber || 28}g</div>
        </div>
      </div>

      {/* Day's Meals */}
      <h3 style={{ fontSize: '0.95rem', color: '#2D3748', marginBottom: 12 }}>
        🍽️ Today's Meals ({meals.length})
      </h3>

      {meals.length === 0 ? (
        <p style={{ color: '#A0AEC0', fontSize: '0.88rem', fontStyle: 'italic', margin: 0 }}>
          No meals planned or recorded for this date. Visit the <strong>Meal Planner</strong> to schedule dishes or log meals below.
        </p>
      ) : (
        <div className="meals-list">
          {meals.map((m, idx) => {
            const isConsumed = m.consumption_status === 'consumed';
            const isSkipped = m.consumption_status === 'skipped';

            return (
              <div
                key={m.consumption_id || m.meal_plan_item_id || idx}
                className={`meal-item-card ${isConsumed ? 'consumed' : isSkipped ? 'skipped' : ''}`}
              >
                <div className="meal-info">
                  <div className="meal-name">
                    {m.recipe_name}
                    <span style={{ fontSize: '0.78rem', marginLeft: 8, color: '#718096', fontWeight: 'normal' }}>
                      ({m.meal_type})
                    </span>
                  </div>
                  <div className="meal-meta">
                    🔥 {m.calories} kcal &nbsp;•&nbsp; 💪 {m.protein}g protein &nbsp;•&nbsp; 🌾 {m.carbohydrates}g carbs &nbsp;•&nbsp; 🥑 {m.fat}g fat
                  </div>
                </div>

                <div className="meal-actions">
                  {!isConsumed ? (
                    <button
                      className="btn-meal-status btn-mark-eaten"
                      onClick={() => onUpdateMealStatus(m, 'consumed')}
                    >
                      ✓ Mark as Eaten
                    </button>
                  ) : (
                    <span style={{ fontSize: '0.85rem', color: '#2E7D32', fontWeight: 700 }}>
                      ✅ Eaten
                    </span>
                  )}

                  {!isSkipped ? (
                    <button
                      className="btn-meal-status btn-mark-skipped"
                      onClick={() => onUpdateMealStatus(m, 'skipped')}
                    >
                      ✕ Skip
                    </button>
                  ) : (
                    <span style={{ fontSize: '0.85rem', color: '#718096', fontWeight: 600 }}>
                      ⏭️ Skipped
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
