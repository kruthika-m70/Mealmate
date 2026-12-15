/**
 * GroceryItem.jsx
 * Day 6 – Smart Grocery List Management System
 *
 * Represents an individual grocery item row with:
 * - Interactive purchased checkbox
 * - Quantity & unit display with inline editing
 * - Recipe source badges
 * - External shopping app search dropdown (Blinkit, Zepto, Swiggy Instamart, BigBasket)
 * - Item deletion
 */
import React, { useState, useRef, useEffect } from 'react';
import { SHOPPING_APPS } from '../../services/groceryService';

const GroceryItem = ({
  item,
  onTogglePurchased,
  onUpdateItem,
  onDeleteItem,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editQuantity, setEditQuantity] = useState(item.quantity || '');
  const [editUnit, setEditUnit] = useState(item.unit || '');
  const [showShopMenu, setShowShopMenu] = useState(false);
  const shopMenuRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (shopMenuRef.current && !shopMenuRef.current.contains(e.target)) {
        setShowShopMenu(false);
      }
    };
    if (showShopMenu) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [showShopMenu]);

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (onUpdateItem) {
      onUpdateItem(item, {
        quantity: editQuantity.trim(),
        unit: editUnit.trim(),
      });
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditQuantity(item.quantity || '');
    setEditUnit(item.unit || '');
    setIsEditing(false);
  };

  const isPurchased = Boolean(item.is_purchased);

  return (
    <div className={`grocery-item-row ${isPurchased ? 'purchased' : ''}`}>
      {isEditing ? (
        <form className="item-edit-inline" onSubmit={handleSaveEdit}>
          <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.ingredient_name}:</span>
          <input
            type="text"
            className="edit-input-field"
            style={{ width: '80px' }}
            value={editQuantity}
            onChange={(e) => setEditQuantity(e.target.value)}
            placeholder="Qty"
            required
            autoFocus
          />
          <input
            type="text"
            className="edit-input-field"
            style={{ width: '80px' }}
            value={editUnit}
            onChange={(e) => setEditUnit(e.target.value)}
            placeholder="Unit (g, ml)"
          />
          <button type="submit" className="btn-edit-save">
            Save
          </button>
          <button type="button" className="btn-edit-cancel" onClick={handleCancelEdit}>
            Cancel
          </button>
        </form>
      ) : (
        <>
          <div className="item-left">
            <input
              type="checkbox"
              className="item-checkbox"
              checked={isPurchased}
              onChange={() => onTogglePurchased && onTogglePurchased(item)}
              aria-label={`Mark ${item.ingredient_name} as purchased`}
            />

            <div className="item-text-info">
              <span className={`item-name ${isPurchased ? 'crossed' : ''}`}>
                {item.ingredient_name}
              </span>

              {item.recipe_sources && Array.isArray(item.recipe_sources) && item.recipe_sources.length > 0 && (
                <span className="item-sources">
                  From: {item.recipe_sources.join(', ')}
                </span>
              )}
            </div>
          </div>

          <div className="item-right-actions">
            <span className="item-quantity-pill">
              {item.quantity} {item.unit}
            </span>

            {/* Quick edit quantity button */}
            <button
              type="button"
              className="btn-item-action"
              title="Edit quantity"
              onClick={() => setIsEditing(true)}
            >
              ✏️
            </button>

            {/* Shopping app search dropdown */}
            <div className="item-shop-launcher" ref={shopMenuRef}>
              <button
                type="button"
                className="btn-shop-item"
                title={`Search "${item.ingredient_name}" in quick delivery apps`}
                onClick={() => setShowShopMenu(!showShopMenu)}
              >
                🛒 Buy
              </button>

              {showShopMenu && (
                <div className="shop-dropdown-menu">
                  <div style={{ padding: '0.4rem 0.8rem', fontSize: '0.72rem', color: '#64748B', fontWeight: 700, borderBottom: '1px solid #F1F5F9' }}>
                    SEARCH IN
                  </div>
                  {SHOPPING_APPS.map((app) => (
                    <a
                      key={app.key}
                      href={app.getSearchUrl(item.ingredient_name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shop-dropdown-item"
                      onClick={() => setShowShopMenu(false)}
                    >
                      <span>{app.icon}</span>
                      <span>{app.name}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Delete button */}
            <button
              type="button"
              className="btn-item-action delete"
              title="Remove item"
              onClick={() => onDeleteItem && onDeleteItem(item)}
            >
              ✕
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default GroceryItem;
