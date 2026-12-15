/**
 * BudgetCharts.jsx
 * Day 7 – Smart Food Budget Management (Modules E & F)
 *
 * Lightweight, zero-dependency responsive SVG charts:
 * 1. Estimated vs Actual Spending comparison
 * 2. Weekly & Monthly Spending Trends
 * 3. Grocery Category Distribution with percentage contribution
 */
import React, { useState } from 'react';

const CATEGORY_COLORS = {
  Vegetables: '#10B981',
  Fruits: '#F59E0B',
  'Grains and Cereals': '#D97706',
  'Dairy Products': '#3B82F6',
  'Pulses and Legumes': '#8B5CF6',
  'Spices and Seasonings': '#EC4899',
  'Oils and Condiments': '#14B8A6',
  'Nuts and Seeds': '#84CC16',
  'Other Items': '#64748B',
};

const BudgetCharts = ({
  estimatedCost = 0,
  actualSpent = 0,
  trends = { weekly: [], monthly: [] },
  categories = [],
}) => {
  const [trendView, setTrendView] = useState('monthly');

  const currentTrendData = trendView === 'weekly' ? trends.weekly || [] : trends.monthly || [];
  const maxTrendVal = Math.max(...currentTrendData.map((d) => d.total || 0), 100);

  // Comparison Max
  const maxComp = Math.max(estimatedCost, actualSpent, 100);
  const estPct = Math.round((estimatedCost / maxComp) * 100);
  const actPct = Math.round((actualSpent / maxComp) * 100);

  return (
    <div className="budget-section-card">
      <div className="section-title-row">
        <div className="section-title">
          <span>📈</span> Expense Analytics &amp; Trends
        </div>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <button
            type="button"
            className={`period-tab-btn ${trendView === 'monthly' ? 'active' : ''}`}
            style={{
              padding: '0.3rem 0.8rem',
              fontSize: '0.82rem',
              background: trendView === 'monthly' ? '#2E7D32' : '#F1F5F9',
              color: trendView === 'monthly' ? '#fff' : '#334155',
            }}
            onClick={() => setTrendView('monthly')}
          >
            Monthly Trend
          </button>
          <button
            type="button"
            className={`period-tab-btn ${trendView === 'weekly' ? 'active' : ''}`}
            style={{
              padding: '0.3rem 0.8rem',
              fontSize: '0.82rem',
              background: trendView === 'weekly' ? '#2E7D32' : '#F1F5F9',
              color: trendView === 'weekly' ? '#fff' : '#334155',
            }}
            onClick={() => setTrendView('weekly')}
          >
            Weekly Trend
          </button>
        </div>
      </div>

      <div className="chart-container-grid">
        {/* 1. Estimated vs Actual Comparison Chart */}
        <div className="chart-card-box">
          <h4><span>⚖️</span> Estimated vs. Actual Spending</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '0.5rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                <span style={{ color: '#059669' }}>Estimated Grocery Cost</span>
                <span>₹{estimatedCost.toLocaleString('en-IN')}</span>
              </div>
              <div className="category-track" style={{ height: '14px' }}>
                <div
                  className="category-fill"
                  style={{ width: `${estPct}%`, background: 'linear-gradient(90deg, #34D399, #059669)' }}
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                <span style={{ color: '#2563EB' }}>Actual Grocery Spend</span>
                <span>₹{actualSpent.toLocaleString('en-IN')}</span>
              </div>
              <div className="category-track" style={{ height: '14px' }}>
                <div
                  className="category-fill"
                  style={{ width: `${actPct}%`, background: 'linear-gradient(90deg, #60A5FA, #2563EB)' }}
                />
              </div>
            </div>

            <div style={{ fontSize: '0.82rem', color: '#64748B', lineHeight: 1.4, borderTop: '1px solid #E2E8F0', paddingTop: '0.75rem' }}>
              {actualSpent > estimatedCost ? (
                <span style={{ color: '#DC2626' }}>
                  ⚠️ Actual expenditure is ₹{(actualSpent - estimatedCost).toFixed(2)} higher than planned estimate.
                </span>
              ) : (
                <span style={{ color: '#059669' }}>
                  ✓ Actual expenditure is currently within planned grocery estimate.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 2. Spending Trends Chart (SVG Bar Chart) */}
        <div className="chart-card-box">
          <h4>
            <span>📊</span> {trendView === 'weekly' ? 'Weekly' : 'Monthly'} Spending Trend
          </h4>

          {currentTrendData.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#64748B', fontSize: '0.9rem' }}>
              No historical data available for {trendView} view yet. Log expenses to view trends.
            </div>
          ) : (
            <div className="svg-chart-wrapper">
              <svg width="100%" height="160" viewBox="0 0 320 160" style={{ overflow: 'visible' }}>
                {/* Horizontal baseline */}
                <line x1="10" y1="130" x2="310" y2="130" stroke="#CBD5E1" strokeWidth="1.5" />

                {currentTrendData.map((d, idx) => {
                  const barWidth = Math.max(16, Math.min(36, 260 / currentTrendData.length - 8));
                  const spacing = 300 / currentTrendData.length;
                  const x = 20 + idx * spacing;
                  const barHeight = Math.max(6, (d.total / maxTrendVal) * 105);
                  const y = 130 - barHeight;

                  return (
                    <g key={idx}>
                      {/* Bar */}
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={barHeight}
                        rx="4"
                        fill="#2E7D32"
                        className="chart-bar-rect"
                      />
                      {/* Value label */}
                      <text
                        x={x + barWidth / 2}
                        y={y - 5}
                        fontSize="10"
                        fontWeight="700"
                        fill="#1E293B"
                        textAnchor="middle"
                      >
                        ₹{d.total}
                      </text>
                      {/* Period Label */}
                      <text
                        x={x + barWidth / 2}
                        y="146"
                        fontSize="9.5"
                        fill="#64748B"
                        textAnchor="middle"
                      >
                        {d.label.replace('Week of ', '')}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* 3. Category Breakdown (Module F) */}
        <div className="chart-card-box" style={{ gridColumn: '1 / -1' }}>
          <h4><span>🗂️</span> Expense Distribution by Grocery Category</h4>

          {categories.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#64748B' }}>
              No category breakdown recorded yet. Add itemized purchases to monitor department spending.
            </div>
          ) : (
            <div className="category-bars-list">
              {categories.map((cat) => {
                const color = CATEGORY_COLORS[cat.category] || '#64748B';
                return (
                  <div key={cat.category} className="category-bar-item">
                    <div className="category-bar-label-row">
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: color }} />
                        <strong>{cat.category}</strong> ({cat.item_count} items)
                      </span>
                      <span>
                        ₹{cat.amount_spent.toFixed(2)}{' '}
                        <strong style={{ color: '#475569' }}>({cat.percentage}%)</strong>
                      </span>
                    </div>

                    <div className="category-track">
                      <div
                        className="category-fill"
                        style={{ width: `${cat.percentage}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BudgetCharts;
