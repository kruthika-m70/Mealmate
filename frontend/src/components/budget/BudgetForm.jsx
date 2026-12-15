/**
 * BudgetForm.jsx
 * Day 7 – Smart Food Budget Management
 *
 * Form component allowing users to set or update:
 * - Daily food budget
 * - Weekly food budget
 * - Monthly food budget
 * Includes quick presets and positive amount validation.
 */
import React, { useState, useEffect } from 'react';

const PRESETS = {
  daily: [250, 350, 500, 750],
  weekly: [1500, 2000, 3000, 4500],
  monthly: [6000, 8000, 10000, 15000],
};

const BudgetForm = ({ activePeriod = 'monthly', currentBudgets = [], onSaveBudget, isSaving = false }) => {
  const [period, setPeriod] = useState(activePeriod);
  const [amount, setAmount] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Sync with current budgets when period changes
  useEffect(() => {
    setPeriod(activePeriod);
    const existing = currentBudgets.find((b) => b.budget_period === activePeriod);
    if (existing) {
      setAmount(String(existing.budget_amount || ''));
      setStartDate(existing.start_date || '');
      setEndDate(existing.end_date || '');
    } else {
      setAmount('');
    }
  }, [activePeriod, currentBudgets]);

  const handlePeriodChange = (newPeriod) => {
    setPeriod(newPeriod);
    const existing = currentBudgets.find((b) => b.budget_period === newPeriod);
    if (existing) {
      setAmount(String(existing.budget_amount || ''));
      setStartDate(existing.start_date || '');
      setEndDate(existing.end_date || '');
    } else {
      setAmount('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) return;

    onSaveBudget({
      budget_period: period,
      budget_amount: val,
      start_date: startDate || null,
      end_date: endDate || null,
    });
  };

  const handlePresetClick = (presetVal) => {
    setAmount(String(presetVal));
  };

  return (
    <div className="budget-section-card">
      <div className="section-title-row">
        <div className="section-title">
          <span>⚙️</span> Set &amp; Configure Food Budget
        </div>
        <span style={{ fontSize: '0.85rem', color: '#64748B' }}>
          All values in Indian Rupees (₹)
        </span>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Period Selector Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {['daily', 'weekly', 'monthly'].map((p) => (
            <button
              key={p}
              type="button"
              className={`period-tab-btn ${period === p ? 'active' : ''}`}
              style={{
                background: period === p ? '#2E7D32' : '#F1F5F9',
                color: period === p ? '#ffffff' : '#334155',
                border: '1px solid #CBD5E1',
              }}
              onClick={() => handlePeriodChange(p)}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)} Budget
            </button>
          ))}
        </div>

        {/* Input Fields Row */}
        <div className="budget-form-row">
          <div className="budget-input-group">
            <label className="budget-input-label">
              {period.toUpperCase()} BUDGET AMOUNT (₹)
            </label>
            <input
              type="number"
              className="budget-input"
              placeholder="e.g. 8000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="1"
              step="1"
              required
            />
          </div>

          <div className="budget-input-group">
            <label className="budget-input-label">START DATE (OPTIONAL)</label>
            <input
              type="date"
              className="budget-input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="budget-input-group">
            <label className="budget-input-label">END DATE (OPTIONAL)</label>
            <input
              type="date"
              className="budget-input"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div style={{ alignSelf: 'flex-end' }}>
            <button
              type="submit"
              className="btn-primary-budget"
              disabled={isSaving || !amount || Number(amount) <= 0}
            >
              {isSaving ? 'Saving...' : `💾 Save ${period.charAt(0).toUpperCase() + period.slice(1)} Budget`}
            </button>
          </div>
        </div>

        {/* Quick Presets */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.82rem', color: '#64748B' }}>
          <span>Quick Presets:</span>
          {(PRESETS[period] || []).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => handlePresetClick(preset)}
              style={{
                background: '#F8FAFC',
                border: '1px solid #CBD5E1',
                padding: '0.2rem 0.6rem',
                borderRadius: '6px',
                fontSize: '0.8rem',
                cursor: 'pointer',
                fontWeight: 600,
                color: '#1E293B',
              }}
            >
              ₹{preset.toLocaleString('en-IN')}
            </button>
          ))}
        </div>
      </form>
    </div>
  );
};

export default BudgetForm;
