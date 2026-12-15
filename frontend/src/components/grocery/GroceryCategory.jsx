/**
 * GroceryCategory.jsx
 * Day 6 – Smart Grocery List Management System
 *
 * Renders an accordion group for a specific grocery category:
 * - Vegetables, Fruits, Grains and Cereals, Dairy Products, etc.
 * - Shows category icon, item counts, and completed ratio
 * - Collapsible accordion layout
 */
import React, { useState } from 'react';
import GroceryItem from './GroceryItem';
import { CATEGORY_ICONS } from '../../services/groceryService';

const GroceryCategory = ({
  category,
  items = [],
  onTogglePurchased,
  onUpdateItem,
  onDeleteItem,
}) => {
  const [isOpen, setIsOpen] = useState(true);

  if (!items || items.length === 0) return null;

  const total = items.length;
  const purchased = items.filter((i) => Boolean(i.is_purchased)).length;
  const isAllDone = total > 0 && purchased === total;
  const icon = CATEGORY_ICONS[category] || '📦';

  return (
    <div className={`category-group-card ${isAllDone ? 'all-done' : ''}`}>
      <div className="category-header" onClick={() => setIsOpen(!isOpen)}>
        <div className="category-left">
          <span className="category-icon">{icon}</span>
          <span className="category-title">{category}</span>
          <span className={`category-badge ${isAllDone ? 'done' : ''}`}>
            {isAllDone ? `✓ ${total}/${total}` : `${purchased}/${total}`}
          </span>
        </div>

        <div style={{ color: '#64748B', fontSize: '0.85rem', fontWeight: 600 }}>
          {isOpen ? '▲ Collapse' : '▼ Expand'}
        </div>
      </div>

      {isOpen && (
        <div className="category-items-list">
          {items.map((item, idx) => (
            <GroceryItem
              key={item.id || `${item.ingredient_name}-${idx}`}
              item={item}
              onTogglePurchased={onTogglePurchased}
              onUpdateItem={onUpdateItem}
              onDeleteItem={onDeleteItem}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default GroceryCategory;
