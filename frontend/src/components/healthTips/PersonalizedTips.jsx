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

export default function PersonalizedTips({
  tips = [],
  selectedCategory,
  onSelectCategory,
  onSaveTip,
  onRemoveSavedTip,
  onSubmitFeedback,
  loading = false,
}) {
  const [feedbackNotes, setFeedbackNotes] = useState({});
  const [activeNoteTipId, setActiveNoteTipId] = useState(null);
  const [feedbackSent, setFeedbackSent] = useState({});

  const handleFeedback = (tipId, isHelpful) => {
    onSubmitFeedback(tipId, isHelpful, feedbackNotes[tipId] || '');
    setFeedbackSent((prev) => ({ ...prev, [tipId]: isHelpful ? 'helpful' : 'not_helpful' }));
    setActiveNoteTipId(null);
  };

  return (
    <div className="personalized-tips-section">
      {/* Category Filter Chips */}
      <div className="category-filter-bar">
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

      {loading ? (
        <div className="empty-state-box">
          <div className="empty-icon">⏳</div>
          <h3>Loading your personalized recommendations...</h3>
          <p>Analyzing your nutrition history and preferences.</p>
        </div>
      ) : tips.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-icon">🍃</div>
          <h3>No health tips found in this category</h3>
          <p>Try selecting another category or check back tomorrow as you log meals!</p>
        </div>
      ) : (
        <div className="tips-grid">
          {tips.map((tip) => {
            const isSaved = tip.is_saved;
            const categoryClass = (tip.category || 'General-Wellness').replace(/\s+/g, '-');
            const sentFeedback = feedbackSent[tip.id] || (tip.user_feedback === 1 ? 'helpful' : tip.user_feedback === 0 ? 'not_helpful' : null);

            return (
              <div key={tip.id || tip.tip_key} className="tip-card">
                <div className="tip-card-header">
                  <span className={`tip-category-badge tip-cat-${categoryClass}`}>
                    {tip.category}
                  </span>
                  <button
                    className={`btn-save-tip ${isSaved ? 'saved' : ''}`}
                    title={isSaved ? 'Remove from saved' : 'Save this tip'}
                    onClick={() => (isSaved ? onRemoveSavedTip(tip.id) : onSaveTip(tip.id))}
                  >
                    {isSaved ? '★' : '☆'}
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
                      onClick={() => handleFeedback(tip.id, true)}
                      title="Mark as helpful"
                    >
                      👍 Helpful
                    </button>
                    <button
                      className={`btn-feedback ${sentFeedback === 'not_helpful' ? 'active-not-helpful' : ''}`}
                      onClick={() => handleFeedback(tip.id, false)}
                      title="Not helpful for me"
                    >
                      👎 Not for me
                    </button>
                  </div>

                  {sentFeedback && (
                    <span style={{ fontSize: '0.78rem', color: '#388E3C', fontWeight: 600 }}>
                      Feedback saved!
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
