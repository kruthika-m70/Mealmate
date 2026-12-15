/**
 * ShoppingProgress.jsx
 * Day 6 – Smart Grocery List Management System
 *
 * Displays visual shopping progress:
 * - Animated percentage progress bar
 * - Purchased, remaining, and total items counters
 * - Congratulatory alert when shopping is 100% complete
 */
import React from 'react';

const ShoppingProgress = ({ total = 0, purchased = 0 }) => {
  const remaining = Math.max(0, total - purchased);
  const percentage = total > 0 ? Math.round((purchased / total) * 100) : 0;
  const isComplete = total > 0 && purchased === total;

  return (
    <div className="grocery-progress-panel">
      <div className="progress-header">
        <div className="progress-title-block">
          <h3>
            <span>📋</span> Shopping Checklist Progress
          </h3>
        </div>
        <div className="progress-percentage">{percentage}%</div>
      </div>

      <div className="progress-bar-track">
        <div
          className={`progress-bar-fill ${isComplete ? 'complete' : ''}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="progress-stats-grid">
        <div className="progress-stat-card">
          <div className="stat-label">Total Items</div>
          <div className="stat-value">{total}</div>
        </div>

        <div className="progress-stat-card">
          <div className="stat-label">Purchased</div>
          <div className="stat-value purchased">{purchased}</div>
        </div>

        <div className="progress-stat-card">
          <div className="stat-label">Remaining</div>
          <div className="stat-value remaining">{remaining}</div>
        </div>

        <div className="progress-stat-card">
          <div className="stat-label">Status</div>
          <div className="stat-value" style={{ fontSize: '1.05rem', marginTop: '0.4rem' }}>
            {isComplete ? 'Ready! 🎉' : `${remaining} to buy`}
          </div>
        </div>
      </div>

      {isComplete && (
        <div className="complete-alert-banner">
          <span style={{ fontSize: '1.4rem' }}>🎉</span>
          <div>
            <strong>All Groceries Purchased!</strong>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.86rem', opacity: 0.95 }}>
              Your pantry is fully stocked for your meal plan. Head over to the Cooking Assistant to prepare delicious, healthy meals!
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShoppingProgress;
