/**
 * WaterTracker – Daily Water Intake Logging with quick-add buttons and configurable goal.
 */
import React, { useState } from 'react';

export default function WaterTracker({ waterData, targetGoal = 2500, onAddWater, onDeleteWater }) {
  const [customMl, setCustomMl] = useState('');
  const totalWater = waterData?.total_water_ml || 0;
  const entries = waterData?.entries || [];

  const pct = Math.min(100, Math.round((totalWater / targetGoal) * 100));

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const qty = parseInt(customMl, 10);
    if (qty > 0) {
      onAddWater(qty);
      setCustomMl('');
    }
  };

  return (
    <div className="health-section">
      <div className="health-section-header">
        <h2 className="health-section-title">
          <span>💧</span> Water Consumption
        </h2>
        <span style={{ fontSize: '0.85rem', color: '#1565C0', fontWeight: 600 }}>
          {totalWater} ml / {targetGoal} ml ({pct}%)
        </span>
      </div>

      {/* Progress Bar */}
      <div className="overview-progress-bar" style={{ height: 10, marginBottom: 18 }}>
        <div
          className="overview-progress-fill fill-blue"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Controls */}
      <div className="water-controls">
        <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#4A5568' }}>Quick Add:</span>
        <button className="btn-quick-water" onClick={() => onAddWater(100)}>+100 ml</button>
        <button className="btn-quick-water" onClick={() => onAddWater(250)}>+250 ml</button>
        <button className="btn-quick-water" onClick={() => onAddWater(500)}>+500 ml</button>

        <form onSubmit={handleCustomSubmit} className="water-custom-form">
          <input
            type="number"
            className="water-input"
            placeholder="Custom ml"
            value={customMl}
            onChange={(e) => setCustomMl(e.target.value)}
            min="1"
            max="5000"
          />
          <button type="submit" className="btn-quick-water" style={{ background: '#2E7D32', color: '#fff', borderColor: '#2E7D32' }}>
            Add
          </button>
        </form>
      </div>

      {/* Entry History */}
      {entries.length > 0 && (
        <div>
          <div style={{ fontSize: '0.82rem', color: '#718096', marginBottom: 6 }}>Logged Entries:</div>
          <div className="water-entries-list">
            {entries.map((item) => (
              <span key={item.id} className="water-entry-pill">
                💧 {item.quantity_ml} ml
                <button
                  className="btn-del-pill"
                  onClick={() => onDeleteWater(item.id)}
                  title="Remove entry"
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
