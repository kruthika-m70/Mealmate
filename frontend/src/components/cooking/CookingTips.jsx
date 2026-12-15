/**
 * CookingTips.jsx
 * Day 5 – Interactive Cooking Guidance Module
 *
 * Implements:
 * - Recipe-specific chef and nutrition tips card
 * - Clean culinary presentation with bullet advice and safety notes
 */
import React from 'react';

const CookingTips = ({ tips = [], recipeName = 'Recipe' }) => {
  if (!tips || tips.length === 0) {
    return (
      <div className="cooking-section-card cooking-tips-card">
        <h4 className="cooking-card-title">
          <span>💡</span>
          <span>Chef's Cooking Tips</span>
        </h4>
        <p className="cooking-tips-empty">
          Follow the step-by-step instructions carefully for the best flavor and nutritional results.
        </p>
      </div>
    );
  }

  return (
    <div className="cooking-section-card cooking-tips-card">
      <div className="tips-card-header">
        <h4 className="cooking-card-title">
          <span>💡</span>
          <span>Chef's Tips for Perfect {recipeName}</span>
        </h4>
        <span className="tips-badge">Pro Advice</span>
      </div>

      <ul className="cooking-tips-list">
        {tips.map((tip, idx) => (
          <li key={idx} className="cooking-tip-item">
            <span className="tip-bullet">⭐</span>
            <span className="tip-text">{tip}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CookingTips;

