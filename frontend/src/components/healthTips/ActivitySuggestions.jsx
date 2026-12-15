import React from 'react';
import { Link } from 'react-router-dom';

export default function ActivitySuggestions({ activityData = {}, loading = false }) {
  if (loading) {
    return (
      <div className="empty-state-box">
        <div className="empty-icon">👟</div>
        <h3>Checking your daily movement activity...</h3>
      </div>
    );
  }

  const {
    step_goal = 8000,
    completed_steps = 0,
    remaining_steps = 8000,
    percentage = 0,
    suggestion = 'Aim for regular movement breaks today.',
    weekly_history = [],
  } = activityData;

  return (
    <div className="activity-suggestions-section">
      <div className="progress-card-large">
        <div className="progress-header">
          <div>
            <h3>Daily Physical Activity Guidance</h3>
            <p style={{ margin: '4px 0 0', color: '#718096', fontSize: '0.9rem' }}>
              Tracks your daily steps and recommends sustainable, non-exercise movement.
            </p>
          </div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2E7D32' }}>
            {percentage}%
          </div>
        </div>

        <div className="progress-bar-container">
          <div
            className="progress-bar-fill activity"
            style={{ width: `${Math.min(100, percentage)}%` }}
          />
        </div>

        <div className="progress-stats-row">
          <span>Logged: {completed_steps.toLocaleString()} steps</span>
          <span>Goal: {step_goal.toLocaleString()} steps</span>
          <span>Remaining: {remaining_steps.toLocaleString()} steps</span>
        </div>

        <div className="guidance-box" style={{ background: '#E8F5E9', borderLeftColor: '#2E7D32' }}>
          👟 <strong>Activity Suggestion:</strong> {suggestion}
        </div>

        {/* 7-Day Steps Trend */}
        <div style={{ marginTop: '24px' }}>
          <h4 style={{ margin: '0 0 12px', fontSize: '0.98rem', color: '#2D3748' }}>
            Last 7 Days Step Activity
          </h4>
          {weekly_history.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: '#A0AEC0' }}>No daily steps logged in the last 7 days.</p>
          ) : (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', height: '90px', padding: '10px 0' }}>
              {weekly_history.map((day) => {
                const dayPct = Math.min(100, Math.round((day.steps / step_goal) * 100));
                return (
                  <div key={day.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                    <div
                      style={{
                        width: '100%',
                        maxWidth: '24px',
                        height: `${Math.max(8, dayPct)}%`,
                        background: dayPct >= 100 ? '#2E7D32' : '#81C784',
                        borderRadius: '4px 4px 0 0',
                        transition: 'height 0.3s ease',
                      }}
                      title={`${day.date}: ${day.steps.toLocaleString()} steps (${dayPct}%)`}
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
            Log Steps in Health Dashboard &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
