/**
 * SavedMealPlans.jsx
 * Displays previously saved daily and weekly meal plans with view and delete actions.
 */
import React from 'react';
import { Link } from 'react-router-dom';

const SavedMealPlans = ({ plans, onLoadPlan, onDeletePlan }) => {
  if (!plans || plans.length === 0) {
    return (
      <div className="saved-plans-section">
        <h3 className="planner-section-title">📂 Saved Meal Plans</h3>
        <p className="planner-section-sub">You have no saved meal plans yet. Generate and save a plan above!</p>
      </div>
    );
  }

  return (
    <div className="saved-plans-section">
      <div className="planner-section-header">
        <div>
          <h3 className="planner-section-title">📂 Saved Meal Plans</h3>
          <p className="planner-section-sub">Access your stored daily and weekly meal schedules.</p>
        </div>
      </div>

      <div className="saved-plan-list">
        {plans.map((plan) => (
          <div key={plan.id} className="saved-plan-item">
            <div className="saved-plan-info">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span
                  className={`saved-plan-type-badge ${
                    plan.plan_type === 'Daily' ? 'badge-daily' : 'badge-weekly'
                  }`}
                >
                  {plan.plan_type}
                </span>
                <span className="saved-plan-name">
                  {plan.plan_name || `${plan.plan_type} Plan (${plan.start_date})`}
                </span>
              </div>
              <span className="saved-plan-meta">
                Scheduled: {plan.start_date} {plan.end_date !== plan.start_date ? `to ${plan.end_date}` : ''} • Saved on {new Date(plan.created_at).toLocaleDateString()}
              </span>
            </div>

            <div className="saved-plan-actions">
              <Link
                to={`/grocery-list?planId=${plan.id}`}
                className="planner-btn planner-btn-outline-sm"
                style={{ textDecoration: 'none', color: '#2E7D32', borderColor: '#2E7D32' }}
                title="Generate smart grocery list from this plan"
              >
                🛒 Groceries
              </Link>
              <button
                type="button"
                className="planner-btn planner-btn-outline-sm"
                onClick={() => onLoadPlan(plan.id)}
              >
                View / Load
              </button>
              <button
                type="button"
                className="planner-btn planner-btn-outline-danger"
                onClick={() => onDeletePlan(plan.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SavedMealPlans;

