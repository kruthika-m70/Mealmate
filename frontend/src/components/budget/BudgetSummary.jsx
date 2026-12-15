/**
 * BudgetSummary.jsx
 * Day 7 – Smart Food Budget Management
 *
 * Renders high-level summary cards for:
 * 1. Allocated Food Budget
 * 2. Estimated Grocery Expenses
 * 3. Actual Food Expenses
 * 4. Remaining Budget & Utilization %
 */
import React from 'react';

const BudgetSummary = ({ summary = {} }) => {
  const {
    period = 'monthly',
    allocated_budget = 0,
    actual_spent = 0,
    remaining_budget = 0,
    utilization_percentage = 0,
    estimated_grocery_cost = 0,
    status = 'safe',
  } = summary;

  const isExceeded = utilization_percentage >= 100;
  const periodLabel = period.charAt(0).toUpperCase() + period.slice(1);

  return (
    <div className="budget-summary-grid">
      {/* 1. Allocated Budget */}
      <div className="budget-metric-card">
        <div className="metric-header">
          <span className="metric-title">{periodLabel} Allocated Budget</span>
          <span className="metric-icon">🎯</span>
        </div>
        <div className="metric-value">
          ₹{allocated_budget.toLocaleString('en-IN')}
        </div>
        <div className="metric-sub">Target spending ceiling</div>
      </div>

      {/* 2. Estimated Grocery Cost */}
      <div className="budget-metric-card">
        <div className="metric-header">
          <span className="metric-title">Estimated Grocery Cost</span>
          <span className="metric-icon">🛒</span>
        </div>
        <div className="metric-value">
          ₹{estimated_grocery_cost.toLocaleString('en-IN')}
        </div>
        <div className="metric-sub">From planned meal ingredients</div>
      </div>

      {/* 3. Actual Food Expenses */}
      <div className="budget-metric-card">
        <div className="metric-header">
          <span className="metric-title">Actual Food Expenses</span>
          <span className="metric-icon">💳</span>
        </div>
        <div className="metric-value spent">
          ₹{actual_spent.toLocaleString('en-IN')}
        </div>
        <div className="metric-sub">{utilization_percentage}% of {period} budget used</div>
      </div>

      {/* 4. Remaining Budget */}
      <div className="budget-metric-card">
        <div className="metric-header">
          <span className="metric-title">Remaining Budget</span>
          <span className="metric-icon">💰</span>
        </div>
        <div className={`metric-value ${isExceeded ? 'danger' : 'remaining'}`}>
          ₹{remaining_budget.toLocaleString('en-IN')}
        </div>
        <div className="metric-sub">
          {isExceeded ? 'Budget exceeded' : `${100 - utilization_percentage}% left to spend`}
        </div>
      </div>
    </div>
  );
};

export default BudgetSummary;
