/**
 * LoadingIndicator Component
 * Reusable animated spinner with customizable size, label, and full-screen mode.
 */
import React from 'react';

const LoadingIndicator = ({
  size = 'md', // 'sm' | 'md' | 'lg'
  text = 'Loading...',
  fullScreen = false,
}) => {
  const content = (
    <div className={`loading-indicator-box size-${size}`}>
      <div className="spinner-ring" aria-hidden="true">
        <div></div>
        <div></div>
        <div></div>
        <div></div>
      </div>
      {text && <p className="loading-indicator-text">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="loading-fullscreen-overlay" role="status" aria-live="polite">
        {content}
      </div>
    );
  }

  return (
    <div className="loading-inline-wrapper" role="status" aria-live="polite">
      {content}
    </div>
  );
};

export default LoadingIndicator;
