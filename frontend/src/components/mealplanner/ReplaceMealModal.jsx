/**
 * ReplaceMealModal.jsx
 * Modal dialog displaying compatible alternative recipes for a chosen meal slot.
 * Fetches alternatives filtered by the user's dietary preferences and allergies.
 */
import React, { useState, useEffect } from 'react';
import { getAlternatives } from '../../services/mealPlanService';

const ReplaceMealModal = ({ slotInfo, onClose, onConfirm }) => {
  const [alternatives, setAlternatives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchAlternatives = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getAlternatives(slotInfo.mealType, slotInfo.currentRecipe?.id);
        if (isMounted) {
          if (res.success && Array.isArray(res.data)) {
            setAlternatives(res.data);
            if (res.data.length > 0) {
              setSelectedRecipe(res.data[0]);
            }
          } else {
            setError(res.message || 'No alternative recipes found.');
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Failed to load alternative recipes.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (slotInfo?.mealType) {
      fetchAlternatives();
    }
    return () => {
      isMounted = false;
    };
  }, [slotInfo]);

  const handleSelect = () => {
    if (!selectedRecipe) return;
    onConfirm(selectedRecipe);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">
              Replace {slotInfo?.mealType}
            </h3>
            <p className="planner-section-sub">
              Current: <strong>{slotInfo?.currentRecipe?.name || 'Selected Meal'}</strong>
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        {loading && (
          <div className="planner-loading">
            <div className="planner-spinner"></div>
            <p>Loading matching recipes for your profile...</p>
          </div>
        )}

        {error && (
          <div className="planner-error">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && alternatives.length === 0 && (
          <div className="planner-empty">
            <span className="planner-empty-icon">🥗</span>
            <p>No other compatible recipes found for {slotInfo?.mealType}.</p>
          </div>
        )}

        {!loading && !error && alternatives.length > 0 && (
          <div className="alternatives-grid">
            {alternatives.map((recipe) => {
              const isSelected = selectedRecipe?.id === recipe.id;
              return (
                <div
                  key={recipe.id}
                  className={`alternative-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedRecipe(recipe)}
                >
                  {recipe.image_url ? (
                    <img
                      src={recipe.image_url}
                      alt={recipe.name}
                      className="alt-image"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.nextElementSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div
                    className="alt-image-placeholder"
                    style={{ display: recipe.image_url ? 'none' : 'flex' }}
                  >
                    🍽️
                  </div>

                  <div className="alt-info">
                    <h4 className="alt-name">{recipe.name}</h4>
                    <p className="alt-meta">
                      {recipe.dietary_type} • {recipe.preparation_time}m • {Math.round(recipe.calories)} kcal • {recipe.protein}g P
                    </p>
                  </div>

                  <input
                    type="radio"
                    name="replacement_recipe"
                    checked={isSelected}
                    onChange={() => setSelectedRecipe(recipe)}
                    style={{ accentColor: 'var(--color-primary)' }}
                  />
                </div>
              );
            })}
          </div>
        )}

        <div className="modal-footer">
          <button
            type="button"
            className="planner-btn planner-btn-secondary"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="planner-btn planner-btn-primary"
            disabled={!selectedRecipe || loading}
            onClick={handleSelect}
          >
            Confirm Replacement
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReplaceMealModal;

