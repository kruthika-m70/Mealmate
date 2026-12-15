/**
 * HealthInsights – Non-medical observational health & activity insights based on actual tracked data.
 */
import React from 'react';

export default function HealthInsights({ insights = [] }) {
  if (!insights || insights.length === 0) {
    return null;
  }

  return (
    <div className="health-section">
      <div className="health-section-header">
        <h2 className="health-section-title">
          <span>💡</span> Personalized Health Insights
        </h2>
        <span style={{ fontSize: '0.8rem', color: '#718096' }}>
          *Data-driven observations for nutritional awareness
        </span>
      </div>

      <div className="insights-grid">
        {insights.map((item, index) => (
          <div key={index} className={`insight-card ${item.type || 'neutral'}`}>
            <span className="insight-icon">{item.icon || 'ℹ️'}</span>
            <div className="insight-content">
              <h4>{item.title}</h4>
              <p>{item.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
