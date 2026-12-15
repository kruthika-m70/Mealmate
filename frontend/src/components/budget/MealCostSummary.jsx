/**
 * MealCostSummary.jsx
 * Day 7 – Smart Food Budget Management (Module H)
 *
 * Integrates with Day 4 Meal Plans:
 * - Estimates ingredient cost per recipe using user price records
 * - Displays costs for Breakfast, Lunch, Evening Snacks, and Dinner
 * - Computes cost per serving and overall meal plan total
 * - Shows pricing completeness percentage without inventing fake numbers
 */
import React, { useState, useEffect } from 'react';
import { getMealPlanCost } from '../../services/budgetService';

const MealCostSummary = ({ savedMealPlans = [] }) => {
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [costData, setCostData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (savedMealPlans.length > 0 && !selectedPlanId) {
      setSelectedPlanId(String(savedMealPlans[0].id));
    }
  }, [savedMealPlans, selectedPlanId]);

  useEffect(() => {
    if (selectedPlanId) {
      fetchMealCost(Number(selectedPlanId));
    }
  }, [selectedPlanId]);

  const fetchMealCost = async (planId) => {
    try {
      setLoading(true);
      const res = await getMealPlanCost(planId);
      if (res.success && res.data) {
        setCostData(res.data);
      }
    } catch (err) {
      console.error('Failed to load meal plan cost estimate:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="budget-section-card">
      <div className="section-title-row">
        <div className="section-title">
          <span>🍲</span> Meal Cost Estimation (Module H)
        </div>

        {savedMealPlans.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Meal Plan:</span>
            <select
              className="budget-input"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.88rem' }}
              value={selectedPlanId}
              onChange={(e) => setSelectedPlanId(e.target.value)}
            >
              {savedMealPlans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.plan_name || `${plan.plan_type} Plan`}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {savedMealPlans.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#64748B' }}>
          No saved meal plans found. Generate a plan in <strong>Meal Planner</strong> to estimate meal costs.
        </div>
      ) : loading ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748B' }}>
          Estimating recipe ingredient and serving costs...
        </div>
      ) : costData ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Header Summary */}
          <div style={{ background: '#F8FAFC', padding: '1rem 1.25rem', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <span style={{ fontSize: '0.82rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>
                Total Plan Cost Estimate
              </span>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#2E7D32' }}>
                ₹{costData.total_estimated_cost?.toLocaleString('en-IN') || 0}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <span style={{ background: costData.is_fully_priced ? '#DCFCE7' : '#FEF3C7', color: costData.is_fully_priced ? '#166534' : '#92400E', padding: '0.25rem 0.65rem', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 700 }}>
                {costData.pricing_completeness_percentage}% Pricing Completeness
              </span>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                {costData.is_fully_priced ? 'All ingredients priced' : 'Based on your saved grocery & expense prices'}
              </p>
            </div>
          </div>

          {/* Slot Cost Grid */}
          <div className="meal-cost-grid">
            {costData.slot_costs &&
              Object.entries(costData.slot_costs).map(([slot, cost]) => (
                <div key={slot} className="slot-cost-box">
                  <div className="slot-title">{slot}</div>
                  <div className="slot-price">₹{Number(cost).toFixed(2)}</div>
                </div>
              ))}
          </div>

          {/* Recipe Breakdown Table */}
          <div className="budget-table-wrapper">
            <table className="budget-data-table">
              <thead>
                <tr>
                  <th>Meal Slot</th>
                  <th>Recipe</th>
                  <th>Servings</th>
                  <th>Cost per Serving (₹)</th>
                  <th>Estimated Cost (₹)</th>
                </tr>
              </thead>
              <tbody>
                {(costData.meals || []).map((m, idx) => (
                  <tr key={idx}>
                    <td>
                      <span style={{ background: '#F1F5F9', padding: '0.2rem 0.55rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600 }}>
                        {m.meal_type}
                      </span>
                    </td>
                    <td>
                      <strong>{m.recipe_name}</strong>
                    </td>
                    <td>{m.servings} serving{m.servings !== 1 ? 's' : ''}</td>
                    <td>₹{m.cost_per_serving?.toFixed(2) || '0.00'}</td>
                    <td>
                      <strong style={{ color: '#2E7D32' }}>
                        ₹{m.cost?.toFixed(2) || '0.00'}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default MealCostSummary;
