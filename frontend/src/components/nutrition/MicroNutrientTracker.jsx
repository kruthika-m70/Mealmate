/**
 * MicroNutrientTracker – Displays tracked micronutrients and minerals with data coverage.
 */
import React from 'react';

export default function MicroNutrientTracker({ micronutrients = {} }) {
  const microList = [
    { key: 'saturated_fat', label: 'Saturated Fat', guideLabel: 'Max Limit', guideKey: 'max_recommended' },
    { key: 'sugar', label: 'Total Sugars', guideLabel: 'WHO Max Limit', guideKey: 'max_recommended' },
    { key: 'sodium', label: 'Sodium', guideLabel: 'ICMR Daily Max', guideKey: 'max_recommended' },
    { key: 'calcium', label: 'Calcium', guideLabel: 'Target RDA', guideKey: 'target' },
    { key: 'iron', label: 'Iron', guideLabel: 'Target RDA', guideKey: 'target' },
    { key: 'potassium', label: 'Potassium', guideLabel: 'Target RDA', guideKey: 'target' },
    { key: 'vitamin_a', label: 'Vitamin A', guideLabel: 'Target RDA', guideKey: 'target' },
    { key: 'vitamin_c', label: 'Vitamin C', guideLabel: 'Target RDA', guideKey: 'target' },
  ];

  return (
    <div className="nutrition-card">
      <div className="nutrition-card-header">
        <h2 className="nutrition-card-title">
          <span>🔬</span> Detailed Micronutrients &amp; Minerals
        </h2>
        <span style={{ fontSize: '0.82rem', color: '#718096' }}>
          *Actual logged nutrients from recipe database
        </span>
      </div>

      <div className="micro-grid">
        {microList.map((m) => {
          const item = micronutrients[m.key] || {};
          const isAvail = item.is_available && item.consumed !== null;
          const guideVal = item[m.guideKey];

          return (
            <div key={m.key} className="micro-card">
              <div className="micro-info">
                <h4>{m.label}</h4>
                <p>
                  {guideVal !== undefined ? `${m.guideLabel}: ${guideVal} ${item.unit || ''}` : ''}
                </p>
                <span style={{ fontSize: '0.72rem', color: isAvail ? '#2E7D32' : '#A0AEC0' }}>
                  {isAvail ? `Coverage: ${item.coverage_percentage}%` : 'Data Unavailable'}
                </span>
              </div>

              <div className="micro-amount">
                {isAvail ? (
                  <span>
                    {item.consumed} <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{item.unit}</span>
                  </span>
                ) : (
                  <span style={{ color: '#A0AEC0', fontSize: '0.85rem', fontWeight: 'normal' }}>
                    —
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
