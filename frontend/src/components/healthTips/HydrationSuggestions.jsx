import React from 'react';
import { Link } from 'react-router-dom';

export default function HydrationSuggestions({ hydrationData = {}, loading = false }) {
  if (loading) {
    return (
      <div className="empty-state-box">
        <div className="empty-icon">💧</div>
        <h3>Checking your daily hydration stats...</h3>
      </div>
    );
  }

  const {
    water_goal_ml = 2500,
    consumed_ml = 0,
    remaining_ml = 2500,
    percentage = 0,
    reminder_message = 'Remember to hydrate consistently throughout the day.',
    weekly_history = [],
  } = hydrationData;

  return (
    <div className="hydration-suggestions-section">
      <div className="progress-card-large">
        <div className="progress-header">
          <div>
            <h3>Daily Hydration Guidance</h3>
            <p style={{ margin: '4px 0 0', color: '#718096', fontSize: '0.9rem' }}>
              Tracks today's water intake against your personalized target.
            </p>
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0288D1' }}>
            {percentage}%
          </div>
        </div>

        <div className="progress-bar-container">
          <div
            className="progress-bar-fill hydration"
            style={{ width: `${Math.min(100, percentage)}%` }}
          />
        </div>

        <div className="progress-stats-row">
          <span>Logged: {consumed_ml.toLocaleString()} ml</span>
          <span>Goal: {water_goal_ml.toLocaleString()} ml</span>
          <span>Remaining: {remaining_ml.toLocaleString()} ml</span>
        </div>

        <div className="guidance-box">
          💧 <strong>Hydration Insight:</strong> {reminder_message}
        </div>

        {/* 7-Day Hydration Trend */}
        <div style={{ marginTop: '24px' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: '0.98rem', color: '#2D3748' }}>
            Last 7 Days Hydration Intake
          </h4>
          {weekly_history.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: '#A0AEC0' }}>No water intake recorded in the last 7 days.</p>
          ) : (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', height: '90px', padding: '10px 0' }}>
              {weekly_history.map((day) => {
                const dayPct = Math.min(100, Math.round((day.total_ml / water_goal_ml) * 100));
                return (
                  <div key={day.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                    <div
                      style={{
                        width: '100%',
                        maxWidth: '24px',
                        height: `${Math.max(8, dayPct)}%`,
                        background: dayPct >= 100 ? '#0288D1' : '#81D4FA',
                        borderRadius: '4px 4px 0 0',
                        transition: 'height 0.3s ease',
                      }}
                      title={`${day.date}: ${day.total_ml} ml (${dayPct}%)`}
                    />
                    <span style={{ fontSize: '0.7rem', color: '#718096', marginTop: '6px' }}>
                      {day.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
          <Link to="/health-dashboard" className="tip-action-link" style={{ fontWeight: 700 }}>
            Log Water in Health Dashboard &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
