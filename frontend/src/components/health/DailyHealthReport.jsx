/**
 * DailyHealthReport – Comprehensive Daily Summary Report.
 */
import React from 'react';

export default function DailyHealthReport({ dailyData }) {
  const { date, consumed = {}, targets = {}, percentages = {} } = dailyData || {};

  return (
    <div className="health-section">
      <div className="health-section-header">
        <h2 className="health-section-title">
          <span>📋</span> Daily Health &amp; Activity Report ({date})
        </h2>
        <span style={{ fontSize: '0.85rem', color: '#718096' }}>
          Consolidated Daily Summary
        </span>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="weight-history-table">
          <thead>
            <tr>
              <th>Health Metric</th>
              <th>Actual Consumed / Logged</th>
              <th>Daily Target / Goal</th>
              <th>Status / Progress</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>🔥 Energy (Calories)</strong></td>
              <td>{consumed.calories || 0} kcal</td>
              <td>{targets.target_calories || 2000} kcal</td>
              <td>
                <span className="weight-delta delta-down">
                  {percentages.calories || 0}% of target
                </span>
              </td>
            </tr>
            <tr>
              <td><strong>💪 Protein</strong></td>
              <td>{consumed.protein || 0}g</td>
              <td>{targets.target_protein || 0}g</td>
              <td>
                <span className="weight-delta delta-down">
                  {percentages.protein || 0}% of target
                </span>
              </td>
            </tr>
            <tr>
              <td><strong>🌾 Carbohydrates</strong></td>
              <td>{consumed.carbohydrates || 0}g</td>
              <td>{targets.target_carbohydrates || 0}g</td>
              <td style={{ color: '#718096' }}>Balanced complex carbs</td>
            </tr>
            <tr>
              <td><strong>🥑 Dietary Fat</strong></td>
              <td>{consumed.fat || 0}g</td>
              <td>{targets.target_fat || 0}g</td>
              <td style={{ color: '#718096' }}>Healthy fats</td>
            </tr>
            <tr>
              <td><strong>🌿 Dietary Fiber</strong></td>
              <td>{consumed.fiber || 0}g</td>
              <td>{targets.target_fiber || 28}g</td>
              <td style={{ color: '#718096' }}>Digestive health</td>
            </tr>
            <tr>
              <td><strong>💧 Hydration (Water)</strong></td>
              <td>{consumed.water_ml || 0} ml</td>
              <td>{targets.water_goal_ml || 2500} ml</td>
              <td>
                <span className="weight-delta delta-down">
                  {percentages.water || 0}% of goal
                </span>
              </td>
            </tr>
            <tr>
              <td><strong>👟 Activity (Steps)</strong></td>
              <td>{(consumed.steps || 0).toLocaleString()} steps</td>
              <td>{(targets.step_goal || 8000).toLocaleString()} steps</td>
              <td>
                <span className="weight-delta delta-down">
                  {percentages.steps || 0}% of goal
                </span>
              </td>
            </tr>
            <tr>
              <td><strong>🍽️ Meals Status</strong></td>
              <td>{consumed.meals_consumed_count || 0} eaten, {consumed.meals_skipped_count || 0} skipped</td>
              <td>Active meal plan</td>
              <td style={{ color: '#2E7D32' }}>Tracked</td>
            </tr>
            <tr>
              <td><strong>⚖️ Recorded Weight</strong></td>
              <td>{consumed.current_weight_kg ? `${consumed.current_weight_kg} kg` : 'Not recorded today'}</td>
              <td>Personal preference</td>
              <td style={{ color: '#718096' }}>Reference check</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
