/**
 * BudgetProgress.jsx
 * Day 7 – Smart Food Budget Management
 *
 * Visual progress bar showing budget utilization and threshold alerts:
 * - Below 75%: Budget is under control (Safe / Green)
 * - 75%–89%: Budget is getting close (Warning / Amber)
 * - 90%–99%: Budget is almost exhausted (Critical / Orange)
 * - 100% or more: Budget exceeded (Exceeded / Red)
 */
import React from 'react';

const BudgetProgress = ({
  allocatedBudget = 0,
  actualSpent = 0,
  utilizationPercentage = 0,
  status = 'safe',
  warningMessage = '',
  period = 'monthly',
}) => {
  const displayPercentage = Math.min(utilizationPercentage, 100);

  const getStatusClass = () => {
    if (utilizationPercentage >= 100) return 'exceeded';
    if (utilizationPercentage >= 90) return 'critical';
    if (utilizationPercentage >= 75) return 'warning';
    return 'safe';
  };

  const statusClass = getStatusClass();

  return (
    <div className="budget-progress-card">
      <div className="progress-card-header">
        <div>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#1E293B', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <span>📊</span> {period.charAt(0).toUpperCase() + period.slice(1)} Budget Monitoring
          </h3>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.86rem', color: '#64748B' }}>
            ₹{actualSpent.toLocaleString('en-IN')} spent of ₹{allocatedBudget.toLocaleString('en-IN')} allocated ({utilizationPercentage}%)
          </p>
        </div>

        <div className={`progress-status-badge ${statusClass}`}>
          <span>
            {statusClass === 'safe' && '🟢'}
            {statusClass === 'warning' && '🟡'}
            {statusClass === 'critical' && '🟠'}
            {statusClass === 'exceeded' && '🔴'}
          </span>
          <span>{warningMessage || 'Budget monitored in real-time.'}</span>
        </div>
      </div>

      {/* Progress Track */}
      <div className="budget-track">
        <div
          className={`budget-fill ${statusClass}`}
          style={{ width: `${displayPercentage}%` }}
        />
      </div>

      {/* Legend & Threshold Markers */}
      <div className="threshold-markers-legend">
        <span>0%</span>
        <span>75% (Getting Close)</span>
        <span>90% (Almost Exhausted)</span>
        <span>100% (Ceiling)</span>
      </div>
    </div>
  );
};

export default BudgetProgress;
