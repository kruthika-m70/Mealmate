/**
 * IngredientChecklist.jsx
 * Day 5 – Interactive Cooking Guidance Module
 *
 * Implements:
 * - Ingredient collection checklist with checkable items
 * - Collected vs. remaining ingredient counter
 * - Success banner when all ingredients are collected
 * - Serving size adjustment (+ / -) with automatic quantity recalculation
 * - Robust handling of whole numbers, decimals, fractions (e.g. 1/2, 1/4, 1.5), and qualitative quantities
 */
import React, { useState } from 'react';

/**
 * Parses numeric strings, decimals, and fractions (e.g., "1/2", "1 1/2", "0.75", "2") into a float.
 * Returns null if the quantity is non-numeric (e.g. "as required", "to taste").
 */
const parseQuantity = (qtyStr) => {
  if (qtyStr === null || qtyStr === undefined) return null;
  const str = String(qtyStr).trim();
  if (!str) return null;

  // Handle mixed fractions like "1 1/2"
  if (str.includes(' ') && str.includes('/')) {
    const parts = str.split(' ');
    const whole = parseFloat(parts[0]);
    const fracParts = parts[1].split('/');
    if (fracParts.length === 2) {
      const num = parseFloat(fracParts[0]);
      const den = parseFloat(fracParts[1]);
      if (!isNaN(whole) && !isNaN(num) && !isNaN(den) && den !== 0) {
        return whole + num / den;
      }
    }
  }

  // Handle pure fractions like "1/2", "3/4"
  if (str.includes('/')) {
    const parts = str.split('/');
    if (parts.length === 2) {
      const num = parseFloat(parts[0]);
      const den = parseFloat(parts[1]);
      if (!isNaN(num) && !isNaN(den) && den !== 0) {
        return num / den;
      }
    }
  }

  // Direct float parsing
  const val = parseFloat(str);
  return isNaN(val) ? null : val;
};

/**
 * Formats a scaled number back to a friendly culinary string (e.g. 0.5 -> "1/2", 0.25 -> "1/4", 1.5 -> "1 1/2").
 */
const formatQuantity = (val) => {
  if (val === null || val === undefined) return '';
  if (val <= 0) return '0';

  // Common fraction approximations (tolerance 0.03)
  const whole = Math.floor(val);
  const frac = val - whole;

  const fractions = [
    { dec: 0.125, str: '1/8' },
    { dec: 0.25, str: '1/4' },
    { dec: 0.333, str: '1/3' },
    { dec: 0.5, str: '1/2' },
    { dec: 0.666, str: '2/3' },
    { dec: 0.75, str: '3/4' },
  ];

  for (const f of fractions) {
    if (Math.abs(frac - f.dec) < 0.04) {
      return whole > 0 ? `${whole} ${f.str}` : f.str;
    }
  }

  // Fallback to 1 decimal place or whole integer
  return Number.isInteger(val) ? String(val) : String(parseFloat(val.toFixed(2)));
};

const IngredientChecklist = ({
  ingredients = [],
  baseServings = 2,
  currentServings = 2,
  onServingsChange,
}) => {
  // Set of collected ingredient IDs
  const [collectedMap, setCollectedMap] = useState({});

  const toggleCollected = (id) => {
    setCollectedMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const markAllCollected = () => {
    const all = {};
    ingredients.forEach((ing) => {
      all[ing.id] = true;
    });
    setCollectedMap(all);
  };

  const resetAllCollected = () => {
    setCollectedMap({});
  };

  const totalCount = ingredients.length;
  const collectedCount = ingredients.filter((ing) => collectedMap[ing.id]).length;
  const remainingCount = totalCount - collectedCount;
  const allCollected = totalCount > 0 && remainingCount === 0;

  // Multiplier for scaling quantities
  const ratio = baseServings > 0 ? currentServings / baseServings : 1;

  const getScaledQuantity = (rawQty) => {
    const numeric = parseQuantity(rawQty);
    if (numeric === null) {
      return rawQty; // "as required", "to taste"
    }
    const scaled = numeric * ratio;
    return formatQuantity(scaled);
  };

  return (
    <div className="cooking-section-card ingredient-checklist-card">
      <div className="checklist-header">
        <div className="checklist-title-group">
          <h3 className="cooking-card-title">
            <span>🥕</span>
            <span>Ingredient Checklist</span>
          </h3>
          <span className="checklist-counter-badge">
            {collectedCount} of {totalCount} collected
          </span>
        </div>

        {/* Serving Size Adjustment Controls */}
        <div className="serving-adjuster">
          <span className="serving-label">Servings:</span>
          <div className="serving-controls">
            <button
              type="button"
              className="serving-btn"
              onClick={() => onServingsChange && onServingsChange(Math.max(1, currentServings - 1))}
              disabled={currentServings <= 1}
              title="Decrease servings"
              aria-label="Decrease servings"
            >
              −
            </button>
            <span className="serving-number">{currentServings}</span>
            <button
              type="button"
              className="serving-btn"
              onClick={() => onServingsChange && onServingsChange(Math.min(20, currentServings + 1))}
              disabled={currentServings >= 20}
              title="Increase servings"
              aria-label="Increase servings"
            >
              +
            </button>
          </div>
          {ratio !== 1 && (
            <span className="serving-scale-hint">
              ({ratio.toFixed(2)}x scaled from {baseServings} servings)
            </span>
          )}
        </div>
      </div>

      {/* Progress pill & bulk actions */}
      <div className="checklist-actions-bar">
        <div className="checklist-counts">
          <span className="count-tag collected">✓ {collectedCount} Ready</span>
          <span className="count-tag remaining">⏳ {remainingCount} Pending</span>
        </div>
        <div className="checklist-buttons">
          <button
            type="button"
            className="btn-text-action"
            onClick={markAllCollected}
            disabled={allCollected}
          >
            Mark All
          </button>
          <button
            type="button"
            className="btn-text-action"
            onClick={resetAllCollected}
            disabled={collectedCount === 0}
          >
            Reset
          </button>
        </div>
      </div>

      {/* Completion Banner */}
      {allCollected && (
        <div className="checklist-all-done-banner">
          <span className="banner-icon">✨</span>
          <div className="banner-text">
            <strong>All ingredients collected!</strong>
            <p>You have everything prepped and measured. Ready to start cooking!</p>
          </div>
        </div>
      )}

      {/* Interactive Ingredient List */}
      <ul className="cooking-ingredients-list" role="list">
        {ingredients.map((ing) => {
          const isChecked = Boolean(collectedMap[ing.id]);
          const scaledQty = getScaledQuantity(ing.quantity);

          return (
            <li
              key={ing.id}
              className={`cooking-ingredient-row ${isChecked ? 'collected' : ''}`}
              onClick={() => toggleCollected(ing.id)}
            >
              <label className="checkbox-container" onClick={(e) => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleCollected(ing.id)}
                  aria-label={`Mark ${ing.name} as collected`}
                />
                <span className="custom-checkbox"></span>
              </label>

              <div className="ingredient-row-content">
                <span className={`ingredient-row-name ${isChecked ? 'strikethrough' : ''}`}>
                  {ing.name}
                </span>
                {ing.allergen_tags && ing.allergen_tags.length > 0 && (
                  <span className="ingredient-allergen-tag">
                    {ing.allergen_tags.join(', ')}
                  </span>
                )}
              </div>

              <div className="ingredient-row-qty">
                <span className="qty-val">{scaledQty}</span>
                {ing.unit && <span className="qty-unit">{ing.unit}</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default IngredientChecklist;

