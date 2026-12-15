/**
 * WeeklyNutritionReport – 7-Day Aggregated Nutrition Progress and Trends.
 */
import React from 'react';

export default function WeeklyNutritionReport({ weeklyReportData }) {
  const {
    start_date,
    end_date,
    tracked_days = 0,
    targets = {},
    weekly_averages = {},
    daily_trends = [],
  } = weeklyReportData || {};

  return (
    <div className="nutrition-card">
      <div className="nutrition-card-header">
        <h2 className="nutrition-card-title">
          <span>📅</span> 7-Day Weekly Nutrition Report ({start_date} to {end_date})
        </h2>
        <span style={{ fontSize: '0.82rem', color: '#718096' }}>
          Days with logged meals: <strong>{tracked_days} / 7 days</strong>
        </span>
      </div>

      {/* Averages Row */}
      <div className="macro-cards-grid" style={{ marginBottom: 20 }}>
        <div className="macro-status-card">
          <div className="macro-header-row">
            <span className="macro-label">Avg Daily Calories</span>
          </div>
          <div className="macro-values-row">{weekly_averages.avg_daily_calories || 0} kcal</div>
          <div className="macro-target-text">Target: {targets.calories || 2000} kcal</div>
        </div>

        <div className="macro-status-card">
          <div className="macro-header-row">
            <span className="macro-label">Avg Daily Protein</span>
          </div>
          <div className="macro-values-row">{weekly_averages.avg_daily_protein || 0}g</div>
          <div className="macro-target-text">Target: {targets.protein || 0}g</div>
        </div>

        <div className="macro-status-card">
          <div className="macro-header-row">
            <span className="macro-label">Avg Daily Carbs</span>
          </div>
          <div className="macro-values-row">{weekly_averages.avg_daily_carbohydrates || 0}g</div>
          <div className="macro-target-text">Target: {targets.carbohydrates || 0}g</div>
        </div>

        <div className="macro-status-card">
          <div className="macro-header-row">
            <span className="macro-label">Avg Daily Fat</span>
          </div>
          <div className="macro-values-row">{weekly_averages.avg_daily_fat || 0}g</div>
          <div className="macro-target-text">Target: {targets.fat || 0}g</div>
        </div>

        <div className="macro-status-card">
          <div className="macro-header-row">
            <span className="macro-label">Avg Daily Fiber</span>
          </div>
          <div className="macro-values-row">{weekly_averages.avg_daily_fiber || 0}g</div>
          <div className="macro-target-text">Target: {targets.fiber || 28}g</div>
        </div>
      </div>

      {/* Daily Breakdown Table */}
      <h3 style={{ fontSize: '0.95rem', color: '#2D3748', marginBottom: 12 }}>
        📆 Daily Intake Across the Past 7 Days
      </h3>

      <div style={{ overflowX: 'auto' }}>
        <table className="weight-history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Day</th>
              <th>Calories</th>
              <th>Protein</th>
              <th>Carbohydrates</th>
              <th>Fat</th>
              <th>Fiber</th>
              <th>Meals Logged</th>
            </tr>
          </thead>
          <tbody>
            {daily_trends.map((row) => (
              <tr key={row.date} style={{ opacity: row.is_tracked ? 1 : 0.5 }}>
                <td><strong>{row.date}</strong></td>
                <td>{row.day_name}</td>
                <td>{row.calories} kcal</td>
                <td>{row.protein}g</td>
                <td>{row.carbohydrates}g</td>
                <td>{row.fat}g</td>
                <td>{row.fiber}g</td>
                <td>
                  {row.is_tracked ? (
                    <span style={{ color: '#2E7D32', fontWeight: 600 }}>
                      ✓ {row.meals_logged} meal{row.meals_logged > 1 ? 's' : ''}
                    </span>
                  ) : (
                    <span style={{ color: '#A0AEC0' }}>No logs</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
