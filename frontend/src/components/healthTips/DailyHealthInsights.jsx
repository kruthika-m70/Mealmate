import React from 'react';

export default function DailyHealthInsights({ insightsData = {}, loading = false }) {
  if (loading) {
    return (
      <div className="empty-state-box">
        <div className="empty-icon">📊</div>
        <h3>Compiling today's health insights...</h3>
      </div>
    );
  }

  const { date = '', insights = [] } = insightsData;

  return (
    <div className="daily-insights-section">
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 6px', color: '#1B5E20' }}>Today's Daily Health Insights</h2>
        <p style={{ margin: 0, color: '#718096', fontSize: '0.92rem' }}>
          Synthesized from your logged meals, water intake, daily steps, and nutritional targets for {date || 'today'}.
        </p>
      </div>

      {insights.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-icon">🌱</div>
          <h3>No activity logged yet today</h3>
          <p>As you log meals, water, and steps, real-time insights and balance alerts will populate here.</p>
        </div>
      ) : (
        <div className="insights-list">
          {insights.map((item, idx) => (
            <div key={idx} className="insight-item">
              <div className="insight-icon">{item.icon || '📌'}</div>
              <div className="insight-body">
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
