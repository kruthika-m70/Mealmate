/**
 * GroceryCostList.jsx
 * Day 7 – Smart Food Budget Management (Module B)
 *
 * Integrates with Day 6 Grocery Lists:
 * - Lists grocery items by category with quantities
 * - Allows entering estimated unit price per item
 * - Calculates line item cost and total estimated grocery expenditure
 * - Updates prices in MySQL via backend API
 */
import React, { useState, useEffect } from 'react';
import { getGroceryCost, updateGroceryItemPrice } from '../../services/budgetService';

const GroceryCostList = ({ savedGroceryLists = [], onCostUpdated }) => {
  const [selectedListId, setSelectedListId] = useState('');
  const [costData, setCostData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [savingItem, setSavingItem] = useState(null);
  const [priceInputs, setPriceInputs] = useState({});

  // Auto-select latest grocery list
  useEffect(() => {
    if (savedGroceryLists.length > 0 && !selectedListId) {
      setSelectedListId(String(savedGroceryLists[0].id));
    }
  }, [savedGroceryLists, selectedListId]);

  // Fetch cost details when list changes
  useEffect(() => {
    if (selectedListId) {
      fetchCostData(Number(selectedListId));
    }
  }, [selectedListId]);

  const fetchCostData = async (listId) => {
    try {
      setLoading(true);
      const res = await getGroceryCost(listId);
      if (res.success && res.data) {
        setCostData(res.data);
        const map = {};
        (res.data.items || []).forEach((item) => {
          map[item.id] = item.estimated_unit_price !== null ? String(item.estimated_unit_price) : '';
        });
        setPriceInputs(map);
      }
    } catch (err) {
      console.error('Failed to load grocery cost calculation:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePriceChange = (itemId, val) => {
    setPriceInputs((prev) => ({ ...prev, [itemId]: val }));
  };

  const handleSavePrice = async (itemId) => {
    const val = priceInputs[itemId];
    const num = val === '' || val === null ? null : parseFloat(val);

    try {
      setSavingItem(itemId);
      await updateGroceryItemPrice(itemId, num);
      // Refresh cost calculation
      await fetchCostData(Number(selectedListId));
      if (onCostUpdated) onCostUpdated();
    } catch (err) {
      console.error('Failed to update estimated price:', err);
    } finally {
      setSavingItem(null);
    }
  };

  return (
    <div className="budget-section-card">
      <div className="section-title-row">
        <div className="section-title">
          <span>🛒</span> Grocery Cost Estimation (Module B)
        </div>

        {savedGroceryLists.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Grocery List:</span>
            <select
              className="budget-input"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.88rem' }}
              value={selectedListId}
              onChange={(e) => setSelectedListId(e.target.value)}
            >
              {savedGroceryLists.map((list) => (
                <option key={list.id} value={list.id}>
                  {list.list_name} ({list.total_items || 0} items)
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {savedGroceryLists.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#64748B' }}>
          <p>No grocery lists found. Generate a grocery list in the <strong>Grocery List</strong> module to estimate costs.</p>
        </div>
      ) : loading ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#64748B' }}>
          Calculating grocery expenditure...
        </div>
      ) : costData ? (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8FAFC', padding: '0.85rem 1.25rem', borderRadius: '8px', border: '1px solid #E2E8F0', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: '#64748B' }}>Total Estimated Grocery Cost:</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#2E7D32' }}>
                ₹{costData.total_estimated_cost?.toLocaleString('en-IN') || 0}
              </div>
            </div>
            <div style={{ fontSize: '0.85rem', color: '#64748B' }}>
              <strong>{costData.priced_items_count}</strong> of <strong>{costData.total_items_count}</strong> items priced
              {costData.is_fully_priced ? ' (100% complete)' : ' (partial estimate)'}
            </div>
          </div>

          <div className="budget-table-wrapper">
            <table className="budget-data-table">
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>Department</th>
                  <th>Quantity</th>
                  <th>Unit Price (₹)</th>
                  <th>Estimated Cost (₹)</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {(costData.items || []).map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.ingredient_name}</strong>
                    </td>
                    <td>
                      <span style={{ background: '#F1F5F9', padding: '0.2rem 0.55rem', borderRadius: '4px', fontSize: '0.8rem', color: '#475569' }}>
                        {item.category}
                      </span>
                    </td>
                    <td>
                      {item.quantity} {item.unit}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span>₹</span>
                        <input
                          type="number"
                          className="price-input-small"
                          placeholder="Price"
                          min="0"
                          step="0.5"
                          value={priceInputs[item.id] !== undefined ? priceInputs[item.id] : ''}
                          onChange={(e) => handlePriceChange(item.id, e.target.value)}
                        />
                      </div>
                    </td>
                    <td>
                      {item.estimated_total_cost !== null ? (
                        <strong>₹{item.estimated_total_cost.toFixed(2)}</strong>
                      ) : (
                        <span style={{ color: '#94A3B8' }}>Unpriced</span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        style={{
                          background: '#E8F5E9',
                          border: '1px solid #C8E6C9',
                          color: '#1B5E20',
                          padding: '0.3rem 0.65rem',
                          borderRadius: '6px',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                        onClick={() => handleSavePrice(item.id)}
                        disabled={savingItem === item.id}
                      >
                        {savingItem === item.id ? 'Saving...' : 'Save'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default GroceryCostList;
