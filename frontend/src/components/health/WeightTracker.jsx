/**
 * WeightTracker – Weight history logging with delta calculations over time.
 */
import React, { useState } from 'react';

export default function WeightTracker({ weightHistory = [], onLogWeight, onDeleteWeight }) {
  const [weightInput, setWeightInput] = useState('');
  const [notesInput, setNotesInput] = useState('');

  const currentEntry = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1] : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(weightInput);
    if (!isNaN(val) && val > 10) {
      onLogWeight(val, notesInput);
      setWeightInput('');
      setNotesInput('');
    }
  };

  return (
    <div className="health-section">
      <div className="health-section-header">
        <h2 className="health-section-title">
          <span>⚖️</span> Weight Tracking History
        </h2>
        {currentEntry && (
          <span style={{ fontSize: '0.92rem', fontWeight: 700, color: '#2D3748' }}>
            Current: {currentEntry.weight} kg
          </span>
        )}
      </div>

      <div className="weight-row">
        {/* Form Box */}
        <div className="weight-form-box">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Record New Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                className="form-control"
                placeholder="e.g. 68.5"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                min="15"
                max="350"
                required
              />
            </div>
            <div className="form-group">
              <label>Notes (optional)</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Morning, after workout"
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn-meal-status btn-mark-eaten"
              style={{ width: '100%', padding: '10px' }}
            >
              Log Weight
            </button>
          </form>
        </div>

        {/* History Table Box */}
        <div className="weight-history-box">
          {weightHistory.length === 0 ? (
            <p style={{ color: '#A0AEC0', fontSize: '0.88rem', fontStyle: 'italic', margin: 0 }}>
              No weight records logged yet. Enter your current weight on the left to begin tracking your progress.
            </p>
          ) : (
            <table className="weight-history-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Weight</th>
                  <th>Change</th>
                  <th>Notes</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {[...weightHistory].reverse().map((item) => {
                  const delta = item.change_from_previous || 0;
                  const deltaClass = delta > 0 ? 'delta-up' : delta < 0 ? 'delta-down' : 'delta-zero';
                  const deltaSign = delta > 0 ? `+${delta}` : `${delta}`;

                  return (
                    <tr key={item.id || item.recorded_date}>
                      <td>{item.recorded_date}</td>
                      <td><strong>{item.weight} kg</strong></td>
                      <td>
                        <span className={`weight-delta ${deltaClass}`}>
                          {deltaSign} kg
                        </span>
                      </td>
                      <td style={{ color: '#718096', fontSize: '0.8rem' }}>{item.notes || '—'}</td>
                      <td>
                        {item.id > 0 && (
                          <button
                            className="btn-del-pill"
                            onClick={() => onDeleteWeight(item.id)}
                            title="Delete entry"
                          >
                            ✕
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
