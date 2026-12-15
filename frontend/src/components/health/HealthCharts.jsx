/**
 * HealthCharts – Responsive pure SVG charts for calories, water, steps, macros & weight trends.
 * No external charting library needed — lightweight, zero dependency conflicts, highly responsive.
 */
import React, { useState } from 'react';

export default function HealthCharts({ breakdown = [] }) {
  const [activeChart, setActiveChart] = useState('calories'); // calories | water | steps | macros | weight

  if (!breakdown || breakdown.length === 0) {
    return (
      <div className="health-section">
        <h2 className="health-section-title">📊 Health Trends &amp; Visualizations</h2>
        <p style={{ color: '#A0AEC0', fontSize: '0.88rem', fontStyle: 'italic', margin: 0 }}>
          No activity records found to render charts. Log meals, water, or steps to view trend graphs.
        </p>
      </div>
    );
  }

  // Dimensions
  const svgWidth = 600;
  const svgHeight = 220;
  const padding = { top: 20, right: 30, bottom: 40, left: 50 };
  const chartWidth = svgWidth - padding.left - padding.right;
  const chartHeight = svgHeight - padding.top - padding.bottom;

  const n = breakdown.length;
  const slotWidth = chartWidth / n;
  const barWidth = Math.min(36, slotWidth * 0.6);

  // Helper to render Bar Chart (e.g. Calories, Water, Steps)
  const renderBarChart = (valKey, targetKey, unit, barColor, targetColor = '#E53E3E') => {
    const maxVal = Math.max(
      ...breakdown.map((d) => Math.max(d[valKey] || 0, d[targetKey] || 0)),
      100
    );

    const targetVal = breakdown[0]?.[targetKey] || 0;
    const targetY = padding.top + chartHeight - (targetVal / maxVal) * chartHeight;

    return (
      <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="chart-svg">
        {/* Background grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((pct, idx) => {
          const y = padding.top + chartHeight * (1 - pct);
          const labelVal = Math.round(maxVal * pct);
          return (
            <g key={idx}>
              <line
                x1={padding.left}
                y1={y}
                x2={svgWidth - padding.right}
                y2={y}
                stroke="#EDF2F7"
                strokeDasharray="4 4"
              />
              <text x={padding.left - 8} y={y + 4} fontSize="10" fill="#A0AEC0" textAnchor="end">
                {labelVal}
              </text>
            </g>
          );
        })}

        {/* Target Guideline */}
        {targetVal > 0 && targetY >= padding.top && (
          <g>
            <line
              x1={padding.left}
              y1={targetY}
              x2={svgWidth - padding.right}
              y2={targetY}
              stroke={targetColor}
              strokeWidth="1.5"
              strokeDasharray="5 3"
            />
            <text
              x={svgWidth - padding.right}
              y={targetY - 5}
              fontSize="9"
              fill={targetColor}
              textAnchor="end"
              fontWeight="600"
            >
              Goal: {targetVal} {unit}
            </text>
          </g>
        )}

        {/* Bars */}
        {breakdown.map((d, i) => {
          const val = d[valKey] || 0;
          const h = (val / maxVal) * chartHeight;
          const x = padding.left + i * slotWidth + (slotWidth - barWidth) / 2;
          const y = padding.top + chartHeight - h;

          return (
            <g key={d.date}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={h}
                fill={barColor}
                rx="4"
              />
              {val > 0 && (
                <text
                  x={x + barWidth / 2}
                  y={Math.max(padding.top + 12, y - 4)}
                  fontSize="9"
                  fill="#4A5568"
                  textAnchor="middle"
                  fontWeight="600"
                >
                  {val}
                </text>
              )}
              {/* Day label */}
              <text
                x={x + barWidth / 2}
                y={padding.top + chartHeight + 16}
                fontSize="11"
                fill="#4A5568"
                textAnchor="middle"
                fontWeight="600"
              >
                {d.day_name}
              </text>
              <text
                x={x + barWidth / 2}
                y={padding.top + chartHeight + 28}
                fontSize="9"
                fill="#A0AEC0"
                textAnchor="middle"
              >
                {d.date.slice(5)}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  // Helper to render Multi-Macro Bar Chart
  const renderMacroChart = () => {
    const maxVal = Math.max(
      ...breakdown.map((d) => (d.protein || 0) + (d.carbohydrates || 0) + (d.fat || 0)),
      50
    );

    return (
      <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="chart-svg">
        {/* Day bars grouped */}
        {breakdown.map((d, i) => {
          const x = padding.left + i * slotWidth + (slotWidth - barWidth) / 2;
          const p = d.protein || 0;
          const c = d.carbohydrates || 0;
          const f = d.fat || 0;

          const hp = (p / maxVal) * chartHeight;
          const hc = (c / maxVal) * chartHeight;
          const hf = (f / maxVal) * chartHeight;

          const yp = padding.top + chartHeight - hp;
          const yc = yp - hc;
          const yf = yc - hf;

          return (
            <g key={d.date}>
              {/* Stacked Macro Segments */}
              {p > 0 && <rect x={x} y={yp} width={barWidth} height={hp} fill="#F57C00" rx="2" />}
              {c > 0 && <rect x={x} y={yc} width={barWidth} height={hc} fill="#2E7D32" rx="2" />}
              {f > 0 && <rect x={x} y={yf} width={barWidth} height={hf} fill="#1976D2" rx="2" />}

              {/* Day label */}
              <text
                x={x + barWidth / 2}
                y={padding.top + chartHeight + 16}
                fontSize="11"
                fill="#4A5568"
                textAnchor="middle"
                fontWeight="600"
              >
                {d.day_name}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  // Helper to render Weight Line Chart
  const renderWeightChart = () => {
    const pointsWithWeight = breakdown
      .map((d, i) => ({ ...d, idx: i }))
      .filter((d) => d.weight !== null && d.weight !== undefined);

    if (pointsWithWeight.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#A0AEC0' }}>
          No weight entries logged during this 7-day period. Record your weight to see trend lines.
        </div>
      );
    }

    const minW = Math.min(...pointsWithWeight.map((p) => p.weight)) - 1;
    const maxW = Math.max(...pointsWithWeight.map((p) => p.weight)) + 1;
    const rangeW = maxW - minW || 2;

    const coords = pointsWithWeight.map((p) => {
      const cx = padding.left + p.idx * slotWidth + slotWidth / 2;
      const cy = padding.top + chartHeight - ((p.weight - minW) / rangeW) * chartHeight;
      return { cx, cy, weight: p.weight, day: p.day_name };
    });

    const pathD = coords.reduce(
      (acc, curr, i) => (i === 0 ? `M ${curr.cx} ${curr.cy}` : `${acc} L ${curr.cx} ${curr.cy}`),
      ''
    );

    return (
      <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="chart-svg">
        {/* Line */}
        <path d={pathD} fill="none" stroke="#2E7D32" strokeWidth="2.5" />

        {/* Dots & Labels */}
        {coords.map((c, i) => (
          <g key={i}>
            <circle cx={c.cx} cy={c.cy} r="5" fill="#2E7D32" stroke="#ffffff" strokeWidth="2" />
            <text x={c.cx} y={c.cy - 10} fontSize="10" fill="#2D3748" textAnchor="middle" fontWeight="700">
              {c.weight} kg
            </text>
            <text x={c.cx} y={padding.top + chartHeight + 16} fontSize="11" fill="#4A5568" textAnchor="middle">
              {c.day}
            </text>
          </g>
        ))}
      </svg>
    );
  };

  return (
    <div className="health-section">
      <div className="health-section-header">
        <h2 className="health-section-title">
          <span>📈</span> Activity &amp; Health Visualizations
        </h2>
        <div className="report-tabs" style={{ margin: 0 }}>
          <button
            className={`btn-report-tab ${activeChart === 'calories' ? 'active' : ''}`}
            onClick={() => setActiveChart('calories')}
          >
            🔥 Calories
          </button>
          <button
            className={`btn-report-tab ${activeChart === 'water' ? 'active' : ''}`}
            onClick={() => setActiveChart('water')}
          >
            💧 Water
          </button>
          <button
            className={`btn-report-tab ${activeChart === 'steps' ? 'active' : ''}`}
            onClick={() => setActiveChart('steps')}
          >
            👟 Steps
          </button>
          <button
            className={`btn-report-tab ${activeChart === 'macros' ? 'active' : ''}`}
            onClick={() => setActiveChart('macros')}
          >
            🥑 Macros
          </button>
          <button
            className={`btn-report-tab ${activeChart === 'weight' ? 'active' : ''}`}
            onClick={() => setActiveChart('weight')}
          >
            ⚖️ Weight
          </button>
        </div>
      </div>

      <div className="chart-container">
        {activeChart === 'calories' && renderBarChart('calories', 'target_calories', 'kcal', '#2E7D32')}
        {activeChart === 'water' && renderBarChart('water_ml', 'water_goal_ml', 'ml', '#1976D2', '#0288D1')}
        {activeChart === 'steps' && renderBarChart('steps', 'step_goal', 'steps', '#F57C00', '#E65100')}
        {activeChart === 'macros' && (
          <div>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginBottom: 8, fontSize: '0.8rem' }}>
              <span style={{ color: '#F57C00', fontWeight: 600 }}>■ Protein</span>
              <span style={{ color: '#2E7D32', fontWeight: 600 }}>■ Carbohydrates</span>
              <span style={{ color: '#1976D2', fontWeight: 600 }}>■ Fat</span>
            </div>
            {renderMacroChart()}
          </div>
        )}
        {activeChart === 'weight' && renderWeightChart()}
      </div>
    </div>
  );
}
