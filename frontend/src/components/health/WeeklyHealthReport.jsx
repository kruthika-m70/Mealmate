/**
 * WeeklyHealthReport – Weekly Health Progress Summary (7-day period).
 */
import React from 'react';

export default function WeeklyHealthReport({ weeklyData }) {
  const {
    start_date,
    end_date,
    weekly_totals = {},
    weekly_averages = {},
    weight_trend = {},
    daily_breakdown = [],
  } = weeklyData || {};

  return (
    <div className="health-section">
      <div className="health-section-header">
        <h2 className="health-section-title">
          <span>📅</span> Weekly Health Report ({start_date} to {end_date})
        </h2>
        <span style={{ fontSize: '0.85rem', color: '#718096' }}>
          7-Day Aggregated Performance
        </span>
      </div>

      {/* Averages & Totals Cards */}
      <div className="nutrition-macros-row" style={{ marginBottom: 20 }}>
        <div className="macro-box">
          <div className="macro-name">Avg Daily Calories</div>
          <div className="macro-amount">{weekly_averages.avg_daily_calories || 0} kcal</div>
          <div className="macro-target">Total: {(weekly_totals.total_calories || 0).toLocaleString()} kcal</div>
        </div>
        <div className="macro-box">
          <div className="macro-name">Avg Daily Protein</div>
          <div className="macro-amount">{weekly_averages.avg_daily_protein || 0}g</div>
          <div className="macro-target">Daily Average</div>
        </div>
        <div className="macro-box">
          <div className="macro-name">Total Weekly Water</div>
          <div className="macro-amount">{((weekly_totals.total_water_ml || 0) / 1000).toFixed(1)} L</div>
          <div className="macro-target">Avg: {weekly_averages.avg_daily_water_ml || 0} ml/day</div>
        </div>
        <div className="macro-box">
          <div className="macro-name">Avg Daily Steps</div>
          <div className="macro-amount">{(weekly_averages.avg_daily_steps || 0).toLocaleString()}</div>
          <div className="macro-target">Total: {(weekly_totals.total_steps || 0).toLocaleString()} steps</div>
        </div>
        <div className="macro-box">
          <div className="macro-name">Meals Consumed</div>
          <div className="macro-amount">{weekly_totals.total_meals_consumed || 0}</div>
          <div className="macro-target">Marked as eaten</div>
        </div>
        <div className="macro-box">
          <div className="macro-name">Weight Trend</div>
          <div className="macro-amount">
            {weight_trend.weight_change !== undefined
              ? `${weight_trend.weight_change > 0 ? '+' : ''}${weight_trend.weight_change} kg`
              : '—'}
          </div>
          <div className="macro-target">
            {weight_trend.start_weight && weight_trend.end_weight
              ? `${weight_trend.start_weight}kg → ${weight_trend.end_weight}kg`
              : 'Insufficient logs'}
          </div>
        </div>
      </div>

      {/* Daily Breakdown Table */}
      <h3 style={{ fontSize: '0.95rem', color: '#2D3748', marginBottom: 12 }}>
        📆 7-Day Activity &amp; Nutrition Breakdown
      </h3>

      <div style={{ overflowX: 'auto' }}>
        <table className="weight-history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Day</th>
              <th>Calories</th>
              <th>Protein</th>
              <th>Carbs</th>
              <th>Water</th>
              <th>Steps</th>
            </tr>
          </thead>
          <tbody>
            {daily_breakdown.map((row) => (
              <tr key={row.date}>
                <td><strong>{row.date}</strong></td>
                <td>{row.day_name}</td>
                <td>{row.calories} kcal</td>
                <td>{row.protein}g</td>
                <td>{row.carbohydrates}g</td>
                <td>{row.water_ml} ml</td>
                <td>{(row.steps || 0).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
