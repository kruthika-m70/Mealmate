/**
 * NutritionSummary – Daily Macronutrient Summary Cards with Target Comparisons.
 */
import React from 'react';

export default function NutritionSummary({ summaryData }) {
  const macros = summaryData?.macros || {};

  const macroList = [
    { key: 'calories', label: 'Calories', icon: '🔥', meterColor: 'meter-green' },
    { key: 'protein', label: 'Protein', icon: '💪', meterColor: 'meter-orange' },
    { key: 'carbohydrates', label: 'Carbohydrates', icon: '🌾', meterColor: 'meter-green' },
    { key: 'fat', label: 'Total Fat', icon: '🥑', meterColor: 'meter-blue' },
    { key: 'fiber', label: 'Dietary Fiber', icon: '🌿', meterColor: 'meter-purple' },
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'within_target':
        return <span className="status-badge status-within">Within Target</span>;
      case 'below_target':
        return <span className="status-badge status-below">Below Target</span>;
      case 'above_target':
        return <span className="status-badge status-above">Above Target</span>;
      default:
        return <span className="status-badge status-nodata">No Target</span>;
    }
  };

  return (
    <div className="macro-cards-grid">
      {macroList.map((m) => {
        const item = macros[m.key] || { consumed: 0, target: 0, unit: '', percentage: 0, status: 'nodata' };
        const pct = Math.min(100, item.percentage || 0);

        return (
          <div key={m.key} className="macro-status-card">
            <div className="macro-header-row">
              <span className="macro-label">
                {m.icon} {m.label}
              </span>
              {getStatusBadge(item.status)}
            </div>

            <div className="macro-values-row">
              {item.consumed} <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.unit}</span>
            </div>

            <div className="macro-target-text">
              Target: {item.target} {item.unit} ({item.percentage || 0}%)
            </div>

            <div className="macro-meter-track">
              <div
                className={`macro-meter-fill ${m.meterColor}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
