/**
 * HealthyCookingTips.jsx
 * Day 5 – Module C: Healthy Cooking Recommendations
 *
 * Displays:
 * - Recipe-tailored recommendations to make dishes healthier
 * - Oil cutting, sodium reduction, fiber boosts, steaming over frying
 * - Nutritional benefits and culinary rationale
 * - Clear non-prescriptive health guidance notice
 */
import React from 'react';

const HealthyCookingTips = ({ tips = [] }) => {
  if (!tips || tips.length === 0) return null;

  return (
    <div className="assistant-section-card healthy-tips-card">
      <div className="assistant-card-header">
        <div className="card-title-group">
          <span className="card-icon">🥗</span>
          <div>
            <h3 className="assistant-card-title">Healthy Cooking Recommendations</h3>
            <p className="assistant-card-sub">
              Evidence-based culinary adaptations to maximize nutritional value and reduce excess calories.
            </p>
          </div>
        </div>
      </div>

      <div className="healthy-tips-grid">
        {tips.map((item, idx) => (
          <div key={idx} className="healthy-tip-card">
            <div className="healthy-tip-top">
              <span className="healthy-tip-icon">{item.icon || '✨'}</span>
              <h4 className="healthy-tip-title">{item.title}</h4>
            </div>

            <p className="healthy-tip-desc">{item.tip}</p>

            {item.benefit && (
              <div className="healthy-tip-benefit">
                <span className="benefit-badge">Nutritional Benefit</span>
                <span className="benefit-text">{item.benefit}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="healthy-tips-disclaimer">
        <span>ℹ️</span>
        <p>
          Recommendations are practical culinary guides designed to promote whole-food nutrition. They are not medical prescriptions. Always adjust according to personal dietary requirements.
        </p>
      </div>
    </div>
  );
};

export default HealthyCookingTips;
