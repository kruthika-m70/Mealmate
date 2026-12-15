/**
 * CookingTimer.jsx
 * Day 5 – Interactive Cooking Guidance Module
 *
 * Implements:
 * - Dedicated digital cooking countdown timer
 * - Custom input for Minutes & Seconds
 * - Instant one-tap preset timers (1m, 3m, 5m, 10m, 15m)
 * - Controls: Start, Pause, Resume, Reset
 * - High-visibility MM:SS countdown display
 * - Web Audio API synthesized chime (zero external file dependency)
 * - Visual celebratory completion notification and dismiss action
 */
import React, { useState, useEffect, useRef } from 'react';

/**
 * Plays a pleasant culinary chime tone using browser Web Audio API.
 * Gracefully ignores errors if user has not interacted with page yet.
 */
const playCookingChime = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    // 3 pleasant harmonic notes (C5 -> E5 -> G5)
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.15);

      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + i * 0.15 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime + i * 0.15);
      osc.stop(ctx.currentTime + i * 0.15 + 0.45);
    });
  } catch (err) {
    console.warn('AudioContext chime notice:', err);
  }
};

const CookingTimer = ({ externalMinutes = null }) => {
  // Input fields for custom time
  const [inputMinutes, setInputMinutes] = useState(5);
  const [inputSeconds, setInputSeconds] = useState(0);

  // Countdown state in total seconds
  const [totalSeconds, setTotalSeconds] = useState(300); // 5 minutes default
  const [initialSeconds, setInitialSeconds] = useState(300);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const timerRef = useRef(null);

  // Sync with external minute trigger (e.g. user clicked "Set 10m Timer" in a step)
  useEffect(() => {
    if (externalMinutes && typeof externalMinutes === 'number' && externalMinutes > 0) {
      const secs = externalMinutes * 60;
      setInputMinutes(externalMinutes);
      setInputSeconds(0);
      setTotalSeconds(secs);
      setInitialSeconds(secs);
      setIsActive(false);
      setIsPaused(false);
      setIsFinished(false);
    }
  }, [externalMinutes]);

  // Main countdown effect
  useEffect(() => {
    if (isActive && !isPaused) {
      timerRef.current = setInterval(() => {
        setTotalSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsActive(false);
            setIsPaused(false);
            setIsFinished(true);
            playCookingChime();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, isPaused]);

  // Timer controls
  const handleStart = () => {
    if (totalSeconds <= 0) {
      const calculated = Math.max(1, inputMinutes * 60 + inputSeconds);
      setTotalSeconds(calculated);
      setInitialSeconds(calculated);
    }
    setIsActive(true);
    setIsPaused(false);
    setIsFinished(false);
  };

  const handlePause = () => {
    setIsPaused(true);
  };

  const handleResume = () => {
    setIsPaused(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setIsPaused(false);
    setIsFinished(false);
    if (timerRef.current) clearInterval(timerRef.current);
    const calculated = inputMinutes * 60 + inputSeconds;
    setTotalSeconds(calculated > 0 ? calculated : 300);
  };

  const setPreset = (mins) => {
    setInputMinutes(mins);
    setInputSeconds(0);
    const secs = mins * 60;
    setTotalSeconds(secs);
    setInitialSeconds(secs);
    setIsActive(false);
    setIsPaused(false);
    setIsFinished(false);
  };

  // Format MM:SS
  const displayMinutes = Math.floor(totalSeconds / 60);
  const displaySeconds = totalSeconds % 60;
  const pad = (num) => String(num).padStart(2, '0');

  // Progress percentage of timer
  const progressPercent =
    initialSeconds > 0
      ? Math.round(((initialSeconds - totalSeconds) / initialSeconds) * 100)
      : 0;

  return (
    <div className="cooking-section-card cooking-timer-card">
      <div className="timer-header">
        <h3 className="cooking-card-title">
          <span>⏱️</span>
          <span>Cooking Timer</span>
        </h3>
        <span className="timer-status-badge">
          {isFinished
            ? '🔔 Completed!'
            : isActive
            ? isPaused
              ? '⏸️ Paused'
              : '⚡ Running'
            : 'Ready'}
        </span>
      </div>

      {/* Timer Finished Alert */}
      {isFinished && (
        <div className="timer-alert-box">
          <span className="alert-bell-anim">🔔</span>
          <div className="alert-text">
            <strong>Time's Up!</strong>
            <p>Your cooking timer reached 0:00. Check on your meal!</p>
          </div>
          <button
            type="button"
            className="btn-dismiss-alert"
            onClick={() => setIsFinished(false)}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Large Digital Clock Display */}
      <div className={`timer-clock-display ${isActive && !isPaused ? 'clock-running' : ''} ${isFinished ? 'clock-finished' : ''}`}>
        <span className="clock-digits">{pad(displayMinutes)}</span>
        <span className="clock-separator">:</span>
        <span className="clock-digits">{pad(displaySeconds)}</span>
      </div>

      {/* Timer Mini Progress Bar */}
      {isActive && (
        <div className="timer-mini-progress">
          <div
            className="timer-mini-fill"
            style={{ width: `${Math.min(100, Math.max(0, 100 - progressPercent))}%` }}
          ></div>
        </div>
      )}

      {/* Controls: Start / Pause / Resume / Reset */}
      <div className="timer-controls-row">
        {!isActive && !isPaused && (
          <button
            type="button"
            className="timer-btn timer-btn-start"
            onClick={handleStart}
          >
            ▶ Start Timer
          </button>
        )}

        {isActive && !isPaused && (
          <button
            type="button"
            className="timer-btn timer-btn-pause"
            onClick={handlePause}
          >
            ⏸ Pause
          </button>
        )}

        {isPaused && (
          <button
            type="button"
            className="timer-btn timer-btn-resume"
            onClick={handleResume}
          >
            ▶ Resume
          </button>
        )}

        <button
          type="button"
          className="timer-btn timer-btn-reset"
          onClick={handleReset}
        >
          🔄 Reset
        </button>
      </div>

      {/* Manual Input Controls */}
      <div className="timer-manual-inputs">
        <label className="input-group">
          <span className="input-label">Minutes:</span>
          <input
            type="number"
            min="0"
            max="180"
            value={inputMinutes}
            disabled={isActive}
            onChange={(e) => {
              const val = Math.max(0, Math.min(180, parseInt(e.target.value, 10) || 0));
              setInputMinutes(val);
              if (!isActive) {
                const s = val * 60 + inputSeconds;
                setTotalSeconds(s);
                setInitialSeconds(s);
              }
            }}
            className="timer-number-input"
          />
        </label>
        <span className="input-unit-sep">:</span>
        <label className="input-group">
          <span className="input-label">Seconds:</span>
          <input
            type="number"
            min="0"
            max="59"
            value={inputSeconds}
            disabled={isActive}
            onChange={(e) => {
              const val = Math.max(0, Math.min(59, parseInt(e.target.value, 10) || 0));
              setInputSeconds(val);
              if (!isActive) {
                const s = inputMinutes * 60 + val;
                setTotalSeconds(s);
                setInitialSeconds(s);
              }
            }}
            className="timer-number-input"
          />
        </label>
      </div>

      {/* Quick Presets */}
      <div className="timer-presets-row">
        <span className="presets-label">Quick Presets:</span>
        <div className="presets-chips">
          {[1, 2, 3, 5, 10, 15].map((mins) => (
            <button
              key={mins}
              type="button"
              className={`preset-chip ${inputMinutes === mins && inputSeconds === 0 ? 'active' : ''}`}
              onClick={() => setPreset(mins)}
              disabled={isActive}
            >
              {mins}m
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CookingTimer;

