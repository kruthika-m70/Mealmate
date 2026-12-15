/**
 * BudgetAlerts.jsx
 * Day 7 – Smart Food Budget Management (Module G)
 *
 * Displays:
 * 1. Proactive budget utilization alerts & warnings
 * 2. Health-aligned, dietary-respectful budget-saving suggestions
 */
import React from 'react';

const BudgetAlerts = ({ alerts = [], suggestions = [], dietaryPreference = '' }) => {
  return (
    <div className="budget-section-card">
      <div className="section-title-row">
        <div className="section-title">
          <span>💡</span> Budget Alerts &amp; Smart Suggestions
        </div>
        {dietaryPreference && (
          <span style={{ fontSize: '0.82rem', background: '#DCFCE7', color: '#166534', padding: '0.2rem 0.6rem', borderRadius: '999px', fontWeight: 700 }}>
            {dietaryPreference} Safe
          </span>
        )}
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="alerts-list-wrapper">
          {alerts.map((al, idx) => (
            <div key={idx} className={`budget-alert-box ${al.type}`}>
              <span style={{ fontSize: '1.25rem' }}>
                {al.type === 'danger' && '🚨'}
                {al.type === 'warning' && '⚠️'}
                {al.type === 'info' && 'ℹ️'}
                {al.type === 'success' && '✅'}
              </span>
              <div>
                <strong>{al.title}</strong>
                <p style={{ margin: '0.15rem 0 0', opacity: 0.95 }}>{al.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Savings Suggestions */}
      <div>
        <h4 style={{ margin: '0.5rem 0 0.85rem', fontSize: '0.96rem', fontWeight: 700, color: '#1E293B' }}>
          Smart Food Cost-Saving Tips
        </h4>

        <div className="suggestions-grid">
          {suggestions.map((s, idx) => (
            <div key={idx} className="suggestion-card">
              <span className="suggestion-icon">{s.icon}</span>
              <div>
                <div className="suggestion-title">{s.title}</div>
                <div className="suggestion-text">{s.tip}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BudgetAlerts;
