/**
 * GrocerySummary.jsx
 * Day 6 – Smart Grocery List Management System
 *
 * Renders the top summary card of the active grocery list with:
 * - Active list name & associated meal plan info
 * - Save List button and saved status badge
 * - Items and category count
 */
import React from 'react';

const GrocerySummary = ({
  listName = 'My Grocery List',
  planName = null,
  planType = null,
  totalItems = 0,
  categoryCount = 0,
  isSaved = false,
  isSaving = false,
  onSaveList,
  onListNameChange,
}) => {
  return (
    <div className="grocery-hero-card">
      <div className="grocery-hero-text">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
          <span style={{ fontSize: '1.4rem' }}>🛒</span>
          <input
            type="text"
            value={listName}
            onChange={(e) => onListNameChange && onListNameChange(e.target.value)}
            style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              background: 'transparent',
              border: 'none',
              borderBottom: '1.5px dashed rgba(255, 255, 255, 0.5)',
              color: '#ffffff',
              outline: 'none',
              padding: '0.1rem 0.3rem',
              maxWidth: '450px',
            }}
            title="Click to rename list"
          />
        </div>

        <p>
          {planName
            ? `Generated from ${planType ? `${planType} Plan: ` : ''}"${planName}". Aggregated and categorized automatically.`
            : 'Custom grocery list tailored for your nutritional and cooking goals.'}
        </p>

        <div style={{ display: 'flex', gap: '1.25rem', marginTop: '0.75rem', fontSize: '0.88rem', color: '#D1FAE5' }}>
          <span>📦 <strong>{totalItems}</strong> Total Ingredients</span>
          <span>🗂️ <strong>{categoryCount}</strong> Categories</span>
          {isSaved && <span>💾 <strong>Saved in Database</strong></span>}
        </div>
      </div>

      <div className="grocery-hero-actions">
        <button
          type="button"
          className="btn-generate-grocery"
          style={{
            background: isSaved ? '#10B981' : '#FFFFFF',
            color: isSaved ? '#FFFFFF' : '#1B5E20',
            fontWeight: 800,
          }}
          onClick={onSaveList}
          disabled={isSaving || totalItems === 0}
        >
          {isSaving ? 'Saving...' : isSaved ? '✓ Saved to Account' : '💾 Save Grocery List'}
        </button>
      </div>
    </div>
  );
};

export default GrocerySummary;
