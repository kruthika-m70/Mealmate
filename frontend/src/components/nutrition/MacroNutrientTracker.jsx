/**
 * MacroNutrientTracker – Macronutrient Caloric Energy Distribution.
 */
import React from 'react';

export default function MacroNutrientTracker({ macros = {} }) {
  const p = macros.protein?.consumed || 0;
  const c = macros.carbohydrates?.consumed || 0;
  const f = macros.fat?.consumed || 0;

  const proteinKcal = p * 4;
  const carbsKcal = c * 4;
  const fatKcal = f * 9;
  const totalKcal = proteinKcal + carbsKcal + fatKcal;

  const proteinPct = totalKcal > 0 ? Math.round((proteinKcal / totalKcal) * 100) : 0;
  const carbsPct = totalKcal > 0 ? Math.round((carbsKcal / totalKcal) * 100) : 0;
  const fatPct = totalKcal > 0 ? Math.round((fatKcal / totalKcal) * 100) : 0;

  return (
    <div className="nutrition-card">
      <div className="nutrition-card-header">
        <h2 className="nutrition-card-title">
          <span>⚖️</span> Macronutrient Energy Distribution
        </h2>
        <span style={{ fontSize: '0.82rem', color: '#718096' }}>
          Total Macro Energy: {Math.round(totalKcal)} kcal
        </span>
      </div>

      {/* Distribution Bar */}
      <div className="distribution-bar">
        {carbsPct > 0 && (
          <div className="dist-segment dist-carbs" style={{ width: `${carbsPct}%` }}>
            {carbsPct > 10 ? `${carbsPct}%` : ''}
          </div>
        )}
        {proteinPct > 0 && (
          <div className="dist-segment dist-protein" style={{ width: `${proteinPct}%` }}>
            {proteinPct > 10 ? `${proteinPct}%` : ''}
          </div>
        )}
        {fatPct > 0 && (
          <div className="dist-segment dist-fat" style={{ width: `${fatPct}%` }}>
            {fatPct > 10 ? `${fatPct}%` : ''}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="dist-legend">
        <div className="dist-legend-item">
          <span className="legend-dot" style={{ background: '#2E7D32' }} />
          <span><strong>Carbohydrates:</strong> {carbsPct}% ({c}g / {Math.round(carbsKcal)} kcal)</span>
        </div>
        <div className="dist-legend-item">
          <span className="legend-dot" style={{ background: '#F57C00' }} />
          <span><strong>Protein:</strong> {proteinPct}% ({p}g / {Math.round(proteinKcal)} kcal)</span>
        </div>
        <div className="dist-legend-item">
          <span className="legend-dot" style={{ background: '#1976D2' }} />
          <span><strong>Total Fat:</strong> {fatPct}% ({f}g / {Math.round(fatKcal)} kcal)</span>
        </div>
      </div>
    </div>
  );
}
