/**
 * CookingProgress.jsx
 * Day 5 – Interactive Cooking Guidance Module
 *
 * Implements:
 * - Real-time visual cooking progress bar
 * - Percentage calculation based on step completion (0% to 100%)
 * - Step counters (completed vs. total)
 * - Dynamic cheering messages at milestone percentages (25%, 50%, 75%, 100%)
 * - Celebratory completion badge upon reaching 100%
 */
import React from 'react';

const CookingProgress = ({ totalSteps = 0, completedStepsCount = 0 }) => {
  const percentage =
    totalSteps > 0
      ? Math.min(100, Math.round((completedStepsCount / totalSteps) * 100))
      : 0;

  // Encouraging milestone messages
  const getProgressMessage = (pct) => {
    if (pct === 0) return 'Get ready! Check off ingredients and start with Step 1.';
    if (pct < 30) return 'Great start! Cooking is officially underway.';
    if (pct < 70) return 'Halfway through! Your kitchen smells delicious.';
    if (pct < 100) return 'Almost there! Just finishing up the final touches.';
    return '🎉 Masterfully cooked! Ready to plate and serve.';
  };

  return (
    <div className="cooking-section-card cooking-progress-card">
      <div className="progress-card-header">
        <div className="progress-title-group">
          <span className="progress-card-icon">📊</span>
          <div>
            <h4 className="progress-card-title">Cooking Progress</h4>
            <p className="progress-card-sub">
              {completedStepsCount} of {totalSteps} steps completed
            </p>
          </div>
        </div>
        <div className="progress-percentage-pill">
          <span className="progress-percentage-number">{percentage}%</span>
        </div>
      </div>

      {/* Visual Progress Bar */}
      <div className="progress-track" role="progressbar" aria-valuenow={percentage} aria-valuemin="0" aria-valuemax="100">
        <div
          className={`progress-fill ${percentage === 100 ? 'complete' : ''}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>

      {/* Motivational Status Message */}
      <div className="progress-status-footer">
        <span className="status-message-text">{getProgressMessage(percentage)}</span>
      </div>
    </div>
  );
};

export default CookingProgress;

