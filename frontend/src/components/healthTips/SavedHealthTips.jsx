import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const CATEGORIES = [
  'All',
  'Nutrition',
  'Hydration',
  'Physical Activity',
  'Meal Planning',
  'Healthy Cooking',
  'General Wellness',
];

export default function SavedHealthTips({
  savedTips = [],
  selectedCategory,
  onSelectCategory,
  onRemoveTip,
  onSubmitFeedback,
  loading = false,
}) {
  const [feedbackSent, setFeedbackSent] = useState({});

  const handleFeedback = (tipId, isHelpful) => {
    onSubmitFeedback(tipId, isHelpful);
    setFeedbackSent((prev) => ({ ...prev, [tipId]: isHelpful ? 'helpful' : 'not_helpful' }));
  };

  return (
    <div className="saved-tips-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <h2 style={{ margin: '0 0 6px', color: '#1B5E20' }}>Your Saved Health Tips</h2>
          <p style={{ margin: 0, color: '#718096', fontSize: '0.92rem' }}>
            Bookmarked guidelines and recommendations you want to revisit anytime.
          </p>
        </div>

        <div className="category-filter-bar" style={{ margin: 0 }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => onSelectCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty-state-box">
          <div className="empty-icon">⭐</div>
          <h3>Loading your saved tips...</h3>
        </div>
      ) : savedTips.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-icon">⭐</div>
          <h3>No saved tips yet</h3>
          <p>Click the star icon (☆) on any health tip to save it here for easy future reference.</p>
        </div>
      ) : (
        <div className="tips-grid">
          {savedTips.map((tip) => {
            const categoryClass = (tip.category || 'General-Wellness').replace(/\s+/g, '-');
            const sentFeedback = feedbackSent[tip.health_tip_id] || (tip.user_feedback === 1 ? 'helpful' : tip.user_feedback === 0 ? 'not_helpful' : null);

            return (
              <div key={tip.saved_id || tip.health_tip_id} className="tip-card">
                <div className="tip-card-header">
                  <span className={`tip-category-badge tip-cat-${categoryClass}`}>
                    {tip.category}
                  </span>
                  <button
                    className="btn-save-tip saved"
                    title="Remove from saved tips"
                    onClick={() => onRemoveTip(tip.saved_id || tip.health_tip_id)}
                  >
                    ★
                  </button>
                </div>

                <h3 className="tip-title">{tip.title}</h3>
                <p className="tip-description">{tip.description}</p>

                {tip.action_link && (
                  <div style={{ marginBottom: '14px' }}>
                    <Link to={tip.action_link} className="tip-action-link">
                      Take Action &rarr;
                    </Link>
                  </div>
                )}

                <div className="tip-card-footer">
                  <div className="tip-feedback-actions">
                    <button
                      className={`btn-feedback ${sentFeedback === 'helpful' ? 'active-helpful' : ''}`}
                      onClick={() => handleFeedback(tip.health_tip_id, true)}
                    >
                      👍 Helpful
                    </button>
                    <button
                      className={`btn-feedback ${sentFeedback === 'not_helpful' ? 'active-not-helpful' : ''}`}
                      onClick={() => handleFeedback(tip.health_tip_id, false)}
                    >
                      👎 Not for me
                    </button>
                  </div>

                  <span style={{ fontSize: '0.74rem', color: '#A0AEC0' }}>
                    Saved {tip.saved_at ? new Date(tip.saved_at).toLocaleDateString() : ''}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
