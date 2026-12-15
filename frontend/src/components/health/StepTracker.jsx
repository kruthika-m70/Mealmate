/**
 * StepTracker – Manual Daily Step Tracking with goal progress.
 */
import React, { useState, useEffect } from 'react';

export default function StepTracker({ currentSteps = 0, stepGoal = 8000, onSaveSteps }) {
  const [stepsInput, setStepsInput] = useState(currentSteps);

  useEffect(() => {
    setStepsInput(currentSteps);
  }, [currentSteps]);

  const pct = Math.min(100, Math.round((currentSteps / stepGoal) * 100));
  const remaining = Math.max(0, stepGoal - currentSteps);

  const handleSubmit = (e) => {
    e.preventDefault();
    const count = parseInt(stepsInput, 10);
    if (!isNaN(count) && count >= 0) {
      onSaveSteps(count);
    }
  };

  return (
    <div className="health-section">
      <div className="health-section-header">
        <h2 className="health-section-title">
          <span>👟</span> Daily Steps Tracker
        </h2>
        <span style={{ fontSize: '0.8rem', color: '#718096' }}>
          *Manually logged activity
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' }}>
        <span><strong>{currentSteps.toLocaleString()}</strong> / {stepGoal.toLocaleString()} steps ({pct}%)</span>
        <span style={{ color: remaining === 0 ? '#2E7D32' : '#718096', fontWeight: 600 }}>
          {remaining === 0 ? '🎉 Goal Achieved!' : `${remaining.toLocaleString()} steps remaining`}
        </span>
      </div>

      <div className="overview-progress-bar" style={{ height: 10, marginBottom: 18 }}>
        <div
          className="overview-progress-fill fill-orange"
          style={{ width: `${pct}%` }}
        />
      </div>

      <form onSubmit={handleSubmit} className="steps-form">
        <label style={{ fontSize: '0.88rem', fontWeight: 600, color: '#4A5568' }}>
          Log Steps:
        </label>
        <input
          type="number"
          className="steps-input"
          value={stepsInput}
          onChange={(e) => setStepsInput(e.target.value)}
          min="0"
          max="150000"
          placeholder="e.g. 7500"
        />
        <button
          type="submit"
          className="btn-meal-status btn-mark-eaten"
          style={{ padding: '8px 16px' }}
        >
          Save Steps
        </button>
      </form>
    </div>
  );
}
