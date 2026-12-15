/**
 * ExpenseTracker.jsx
 * Day 7 – Smart Food Budget Management (Module C)
 *
 * Records actual grocery purchases and tracks historical spending:
 * - Enter purchase date, total amount, store notes
 * - Add itemized purchase breakdown
 * - History table with delete action
 */
import React, { useState } from 'react';

const CATEGORIES = [
  'Vegetables',
  'Fruits',
  'Grains and Cereals',
  'Dairy Products',
  'Pulses and Legumes',
  'Spices and Seasonings',
  'Oils and Condiments',
  'Nuts and Seeds',
  'Other Items',
];

const ExpenseTracker = ({ expenses = [], onRecordExpense, onDeleteExpense, isRecording = false }) => {
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [totalAmount, setTotalAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [showItemized, setShowItemized] = useState(false);
  const [items, setItems] = useState([
    { item_name: '', category: 'Vegetables', quantity: '1', unit: 'kg', unit_price: '' },
  ]);

  const handleAddItemRow = () => {
    setItems((prev) => [
      ...prev,
      { item_name: '', category: 'Vegetables', quantity: '1', unit: 'kg', unit_price: '' },
    ]);
  };

  const handleRemoveItemRow = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleItemChange = (idx, field, val) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[idx][field] = val;
      return updated;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const validItems = items
      .filter((i) => i.item_name.trim().length > 0)
      .map((i) => ({
        item_name: i.item_name.trim(),
        category: i.category,
        quantity: i.quantity || '1',
        unit: i.unit || '',
        unit_price: parseFloat(i.unit_price) || 0,
        total_price: (parseFloat(i.quantity) || 1) * (parseFloat(i.unit_price) || 0),
      }));

    const computedFromItems = validItems.reduce((acc, cur) => acc + cur.total_price, 0);
    const finalAmount = totalAmount ? parseFloat(totalAmount) : computedFromItems;

    if (isNaN(finalAmount) || finalAmount <= 0) return;

    onRecordExpense({
      expense_date: expenseDate,
      total_amount: finalAmount,
      notes: notes.trim(),
      items: validItems,
    });

    // Reset form
    setTotalAmount('');
    setNotes('');
    setItems([{ item_name: '', category: 'Vegetables', quantity: '1', unit: 'kg', unit_price: '' }]);
    setShowItemized(false);
  };

  return (
    <div className="budget-section-card">
      <div className="section-title-row">
        <div className="section-title">
          <span>💳</span> Record Actual Grocery Expenses
        </div>
        <span style={{ fontSize: '0.85rem', color: '#64748B' }}>
          Keep track of receipts and supermarket bills
        </span>
      </div>

      {/* Record Purchase Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="budget-form-row">
          <div className="budget-input-group">
            <label className="budget-input-label">PURCHASE DATE</label>
            <input
              type="date"
              className="budget-input"
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
              required
            />
          </div>

          <div className="budget-input-group">
            <label className="budget-input-label">TOTAL AMOUNT SPENT (₹)</label>
            <input
              type="number"
              className="budget-input"
              placeholder="e.g. 750"
              min="0.01"
              step="0.01"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              required={!showItemized}
            />
          </div>

          <div className="budget-input-group" style={{ flex: 1.5 }}>
            <label className="budget-input-label">STORE / RECEIPT NOTES</label>
            <input
              type="text"
              className="budget-input"
              placeholder="e.g. Blinkit quick order, More Supermarket"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div style={{ alignSelf: 'flex-end', display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              style={{
                background: '#F1F5F9',
                border: '1px solid #CBD5E1',
                color: '#334155',
                padding: '0.65rem 0.95rem',
                borderRadius: '8px',
                fontSize: '0.86rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
              onClick={() => setShowItemized(!showItemized)}
            >
              {showItemized ? 'Hide Items' : '+ Add Itemized Items'}
            </button>

            <button type="submit" className="btn-primary-budget" disabled={isRecording}>
              {isRecording ? 'Recording...' : '✓ Record Expense'}
            </button>
          </div>
        </div>

        {/* Itemized Lines (Optional) */}
        {showItemized && (
          <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>Itemized Purchased Products</span>
              <button
                type="button"
                onClick={handleAddItemRow}
                style={{ background: '#E2E8F0', border: 'none', padding: '0.25rem 0.65rem', borderRadius: '4px', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600 }}
              >
                + Add Another Item
              </button>
            </div>

            {items.map((row, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Item Name (e.g. Tomatoes)"
                  className="budget-input"
                  style={{ flex: 1.5, minWidth: '140px', padding: '0.45rem 0.65rem', fontSize: '0.85rem' }}
                  value={row.item_name}
                  onChange={(e) => handleItemChange(idx, 'item_name', e.target.value)}
                />

                <select
                  className="budget-input"
                  style={{ padding: '0.45rem 0.65rem', fontSize: '0.85rem' }}
                  value={row.category}
                  onChange={(e) => handleItemChange(idx, 'category', e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Qty"
                  className="budget-input"
                  style={{ width: '60px', padding: '0.45rem 0.5rem', fontSize: '0.85rem' }}
                  value={row.quantity}
                  onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                />

                <input
                  type="text"
                  placeholder="Unit"
                  className="budget-input"
                  style={{ width: '65px', padding: '0.45rem 0.5rem', fontSize: '0.85rem' }}
                  value={row.unit}
                  onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                />

                <input
                  type="number"
                  placeholder="Price (₹)"
                  className="budget-input"
                  style={{ width: '90px', padding: '0.45rem 0.5rem', fontSize: '0.85rem' }}
                  value={row.unit_price}
                  onChange={(e) => handleItemChange(idx, 'unit_price', e.target.value)}
                />

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveItemRow(idx)}
                    style={{ background: '#FEE2E2', border: 'none', color: '#DC2626', padding: '0.4rem 0.6rem', borderRadius: '6px', cursor: 'pointer' }}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </form>

      {/* Expense History Table */}
      <div style={{ marginTop: '0.75rem' }}>
        <h4 style={{ margin: '0 0 0.75rem', fontSize: '0.98rem', fontWeight: 700, color: '#1E293B' }}>
          Purchase History ({expenses.length})
        </h4>

        {expenses.length === 0 ? (
          <div style={{ padding: '1.5rem', textAlign: 'center', color: '#64748B', background: '#F8FAFC', borderRadius: '8px' }}>
            No recorded expenses yet. Log your first grocery shopping trip above!
          </div>
        ) : (
          <div className="budget-table-wrapper">
            <table className="budget-data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Store / Notes</th>
                  <th>Items</th>
                  <th>Total Spent (₹)</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <tr key={exp.id}>
                    <td>
                      <strong>{new Date(exp.expense_date).toLocaleDateString()}</strong>
                    </td>
                    <td>{exp.notes || <span style={{ color: '#94A3B8' }}>General Grocery</span>}</td>
                    <td>
                      <span style={{ background: '#E0F2FE', color: '#0369A1', padding: '0.2rem 0.55rem', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700 }}>
                        {exp.item_count || 1} item{exp.item_count !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: '#2563EB', fontSize: '1rem' }}>
                        ₹{Number(exp.total_amount).toFixed(2)}
                      </strong>
                    </td>
                    <td>
                      <button
                        type="button"
                        style={{
                          background: '#FEE2E2',
                          border: '1px solid #FECACA',
                          color: '#DC2626',
                          padding: '0.3rem 0.65rem',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                        onClick={() => onDeleteExpense && onDeleteExpense(exp.id)}
                        title="Delete expense"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseTracker;
