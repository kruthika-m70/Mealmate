import React from 'react';

export default function GoalBasedRecommendations({ goalData = {}, loading = false }) {
  if (loading) {
    return (
      <div className="empty-state-box">
        <div className="empty-icon">⏳</div>
        <h3>Loading your goal recommendations...</h3>
      </div>
    );
  }

  const {
    user_goal = 'Balanced Nutrition',
    dietary_preference = 'Vegetarian',
    activity_level = 'Moderately Active',
    disclaimer = 'All recommendations are non-medical lifestyle and nutritional guidelines.',
    strategies = [],
  } = goalData;

  return (
    <div className="goal-recommendations-section">
      <div className="goal-banner">
        <div className="goal-banner-header">
          <div>
            <h2 style={{ margin: '0 0 6px', color: '#1B5E20' }}>Personalized Goal Alignment</h2>
            <p style={{ margin: 0, color: '#718096', fontSize: '0.92rem' }}>
              Actionable lifestyle guidance structured specifically around your profile goal.
            </p>
          </div>
          <div className="goal-badge">
            🎯 {user_goal}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '20px', fontSize: '0.88rem', color: '#4A5568' }}>
          <span><strong>Dietary Preference:</strong> {dietary_preference}</span>
          <span>•</span>
          <span><strong>Activity Level:</strong> {activity_level}</span>
        </div>

        <div className="goal-strategy-grid">
          {strategies.map((strategy, idx) => (
            <div key={idx} className="goal-strategy-card">
              <div className="strategy-icon">{strategy.icon || '🌱'}</div>
              <div className="strategy-body">
                <h4>{strategy.title}</h4>
                <p>{strategy.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '20px', fontSize: '0.82rem', color: '#718096', fontStyle: 'italic' }}>
          ℹ️ {disclaimer}
        </div>
      </div>
    </div>
  );
}
