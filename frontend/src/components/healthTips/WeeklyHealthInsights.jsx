import React from 'react';

export default function WeeklyHealthInsights({ weeklyData = {}, loading = false }) {
  if (loading) {
    return (
      <div className="empty-state-box">
        <div className="empty-icon">📈</div>
        <h3>Compiling 7-day health trend analysis...</h3>
      </div>
    );
  }

  const {
    end_date = '',
    tracked_meal_days = 0,
    weekly_averages = {},
    observations = [],
  } = weeklyData;

  const {
    avg_daily_calories = 0,
    avg_daily_protein = 0,
    avg_daily_fiber = 0,
    total_weekly_water_ml = 0,
    avg_daily_steps = 0,
  } = weekly_averages;

  return (
    <div className="weekly-insights-section">
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 6px', color: '#1B5E20' }}>7-Day Health Trend Analysis</h2>
        <p style={{ margin: 0, color: '#718096', fontSize: '0.92rem' }}>
          Aggregated observations across the past 7 days ending {end_date || 'today'}.
        </p>
      </div>

      {/* 5 Stats Tiles */}
      <div className="weekly-stats-grid">
        <div className="weekly-stat-tile">
          <div className="stat-label">Tracked Days</div>
          <div className="stat-value">{tracked_meal_days} / 7</div>
        </div>
        <div className="weekly-stat-tile">
          <div className="stat-label">Avg Daily Calories</div>
          <div className="stat-value">{avg_daily_calories} <span style={{ fontSize: '0.9rem', color: '#718096' }}>kcal</span></div>
        </div>
        <div className="weekly-stat-tile">
          <div className="stat-label">Avg Daily Protein</div>
          <div className="stat-value">{avg_daily_protein} <span style={{ fontSize: '0.9rem', color: '#718096' }}>g</span></div>
        </div>
        <div className="weekly-stat-tile">
          <div className="stat-label">Avg Daily Fiber</div>
          <div className="stat-value">{avg_daily_fiber} <span style={{ fontSize: '0.9rem', color: '#718096' }}>g</span></div>
        </div>
        <div className="weekly-stat-tile">
          <div className="stat-label">Avg Daily Steps</div>
          <div className="stat-value">{avg_daily_steps.toLocaleString()}</div>
        </div>
      </div>

      {/* Observations */}
      <div className="progress-card-large">
        <h3 style={{ margin: '0 0 16px', color: '#1B5E20' }}>Weekly Observations & Patterns</h3>
        {observations.length === 0 ? (
          <p style={{ color: '#718096', fontSize: '0.92rem' }}>
            No weekly patterns detected yet. Log meals and water across multiple days to unlock deep behavioral insights.
          </p>
        ) : (
          <div className="insights-list">
            {observations.map((text, idx) => (
              <div key={idx} className="insight-item" style={{ background: '#F9FBF7' }}>
                <div className="insight-icon">🔍</div>
                <div className="insight-body">
                  <p style={{ margin: 0, color: '#2D3748', fontWeight: 500 }}>{text}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
