/**
 * NutritionBalance – Rule-based observational nutritional balance cards.
 */
import React from 'react';

export default function NutritionBalance({ balanceData }) {
  const observations = balanceData?.observations || [];

  if (observations.length === 0) return null;

  return (
    <div className="nutrition-card">
      <div className="nutrition-card-header">
        <h2 className="nutrition-card-title">
          <span>🧠</span> Nutritional Balance Observations
        </h2>
        <span style={{ fontSize: '0.8rem', color: '#718096' }}>
          *Personalized data-driven guidance
        </span>
      </div>

      <div className="balance-grid">
        {observations.map((item, index) => (
          <div key={index} className={`balance-item-card ${item.type || 'neutral'}`}>
            <span className="balance-icon">
              {item.type === 'success' ? '✅' : item.type === 'warning' ? '⚠️' : item.type === 'info' ? 'ℹ️' : '🍽️'}
            </span>
            <div className="balance-text">
              <h4>{item.title}</h4>
              <p>{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
