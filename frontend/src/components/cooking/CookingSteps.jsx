/**
 * CookingSteps.jsx
 * Day 5 – Interactive Cooking Guidance Module
 *
 * Implements:
 * - Step-by-step cooking instructions with individual completion tracking
 * - Highlighting of the currently active cooking step
 * - Step count summaries (e.g. "Step 3 of 7", "4 Completed, 3 Remaining")
 * - Smart timer trigger (extracts minute duration from step text to easily seed the timer)
 * - Celebratory completion alert upon completing all steps
 */
import React from 'react';

/**
 * Extracts a suggested duration in minutes from instruction text (e.g., "steam for 10-12 minutes" -> 10).
 */
const extractSuggestedMinutes = (stepText) => {
  if (!stepText) return null;
  // Match patterns like "10-12 minutes", "15 minutes", "8 mins", "for 5 minutes"
  const match = stepText.match(/(\d+)(?:\s*-\s*\d+)?\s*(?:minutes|minute|mins|min)\b/i);
  if (match && match[1]) {
    const mins = parseInt(match[1], 10);
    return mins > 0 && mins <= 180 ? mins : null;
  }
  return null;
};

const CookingSteps = ({
  steps = [],
  completedSteps = {},
  onToggleStep,
  onResetSteps,
  onSetTimerMinutes,
}) => {
  const totalSteps = steps.length;
  const completedCount = steps.filter((_, idx) => completedSteps[idx]).length;
  const remainingCount = totalSteps - completedCount;
  const allCompleted = totalSteps > 0 && remainingCount === 0;

  // Find index of current active step (the first uncompleted step)
  const activeStepIndex = steps.findIndex((_, idx) => !completedSteps[idx]);

  return (
    <div className="cooking-section-card cooking-steps-card">
      <div className="steps-header">
        <div className="steps-title-group">
          <h3 className="cooking-card-title">
            <span>👩‍🍳</span>
            <span>Step-by-Step Cooking Guide</span>
          </h3>
          <span className="steps-counter-badge">
            {completedCount} of {totalSteps} Completed
          </span>
        </div>

        <div className="steps-actions">
          {completedCount > 0 && (
            <button
              type="button"
              className="btn-text-action"
              onClick={onResetSteps}
              title="Reset all completed steps"
            >
              Reset Steps
            </button>
          )}
        </div>
      </div>

      {/* Completion Banner */}
      {allCompleted ? (
        <div className="steps-completion-banner">
          <div className="banner-celebrate-icon">🎉</div>
          <div className="banner-text">
            <h4>Cooking Complete! Bon Appétit!</h4>
            <p>You have successfully prepared this healthy recipe according to instructions. Plate and enjoy your meal!</p>
          </div>
        </div>
      ) : (
        <div className="current-step-indicator-bar">
          <span>Current Focus:</span>
          <strong>Step {activeStepIndex !== -1 ? activeStepIndex + 1 : 1} of {totalSteps}</strong>
          <span className="remaining-count-chip">({remainingCount} remaining)</span>
        </div>
      )}

      {/* Steps List */}
      <div className="cooking-steps-list">
        {steps.map((stepText, idx) => {
          const isCompleted = Boolean(completedSteps[idx]);
          const isActive = idx === activeStepIndex && !allCompleted;
          const suggestedMins = extractSuggestedMinutes(stepText);

          return (
            <div
              key={idx}
              className={`cooking-step-item ${isCompleted ? 'step-completed' : ''} ${
                isActive ? 'step-active' : ''
              }`}
            >
              <div className="step-left-gutter">
                <button
                  type="button"
                  className={`step-checkbox-btn ${isCompleted ? 'checked' : ''}`}
                  onClick={() => onToggleStep(idx)}
                  title={isCompleted ? 'Mark step as incomplete' : 'Mark step as completed'}
                  aria-label={`Toggle completion for step ${idx + 1}`}
                >
                  {isCompleted ? '✓' : idx + 1}
                </button>
              </div>

              <div className="step-body-content">
                <div className="step-top-meta">
                  <span className="step-tag">Step {idx + 1}</span>
                  {isActive && <span className="step-active-pulse">● In Progress</span>}
                  {isCompleted && <span className="step-done-tag">✓ Done</span>}
                </div>

                <p className={`step-instruction-text ${isCompleted ? 'strikethrough-subtle' : ''}`}>
                  {stepText}
                </p>

                {/* Step Action Bar */}
                <div className="step-footer-actions">
                  <button
                    type="button"
                    className={`btn-step-toggle ${isCompleted ? 'btn-step-undo' : 'btn-step-done'}`}
                    onClick={() => onToggleStep(idx)}
                  >
                    {isCompleted ? '↩ Mark Incomplete' : '✓ Mark Step as Completed'}
                  </button>

                  {/* Quick Timer trigger if minutes are detected in instruction */}
                  {suggestedMins && onSetTimerMinutes && (
                    <button
                      type="button"
                      className="btn-quick-timer"
                      onClick={() => onSetTimerMinutes(suggestedMins)}
                      title={`Load ${suggestedMins}-minute timer`}
                    >
                      ⏱️ Set {suggestedMins}m Timer
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CookingSteps;

