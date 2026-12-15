/**
 * IngredientSubstitution.jsx
 * Day 5 – Module B: Ingredient Substitution Assistant
 *
 * Implements:
 * - Interactive ingredient selector (from current recipe or common culinary ingredients)
 * - Suitable healthier alternatives with quantity conversion ratios
 * - Health benefit explanations (why it is useful)
 * - Priority validation against user's profile dietary preferences and food allergies
 * - Clear alerts when an alternative conflicts with known allergies or restrictions
 */
import React, { useState, useEffect } from 'react';
import { getSubstitutions } from '../../services/cookingService';

const COMMON_INGREDIENTS = [
  'Butter',
  'Heavy Cream',
  'Refined Flour',
  'White Sugar',
  'Paneer',
  'White Rice',
  'Mayonnaise',
  'Whole Milk',
  'Table Salt',
  'Ghee',
  'Peanuts',
  'Egg',
];

const IngredientSubstitution = ({ recipeId = null, recipeIngredients = [] }) => {
  const [selectedIngredient, setSelectedIngredient] = useState('Butter');
  const [substitutionsData, setSubstitutionsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Extract ingredient names from recipe if available
  const recipeIngredientNames = recipeIngredients.map((i) => i.name).filter(Boolean);

  const fetchSubs = async (name) => {
    setLoading(true);
    setError('');
    try {
      const res = await getSubstitutions({ ingredient_name: name, recipe_id: recipeId });
      if (res.success && Array.isArray(res.data)) {
        setSubstitutionsData(res.data);
      } else {
        setError('No substitution recommendations found for this ingredient.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch ingredient substitutions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubs(selectedIngredient);
  }, [selectedIngredient, recipeId]);

  return (
    <div className="assistant-section-card substitution-card">
      <div className="assistant-card-header">
        <div className="card-title-group">
          <span className="card-icon">🔄</span>
          <div>
            <h3 className="assistant-card-title">Ingredient Substitution Assistant</h3>
            <p className="assistant-card-sub">
              Discover healthier, allergy-aware alternatives with volumetric conversion ratios.
            </p>
          </div>
        </div>
      </div>

      {/* Ingredient Selector Pills */}
      <div className="sub-selector-container">
        <span className="sub-selector-label">Select Ingredient to Substitute:</span>
        <div className="sub-pills-row">
          {/* Show recipe ingredients first if any */}
          {recipeIngredientNames.length > 0 &&
            recipeIngredientNames.slice(0, 4).map((name) => (
              <button
                key={`recipe-${name}`}
                type="button"
                className={`sub-pill-btn ${selectedIngredient.toLowerCase() === name.toLowerCase() ? 'active' : ''}`}
                onClick={() => setSelectedIngredient(name)}
              >
                🥗 {name}
              </button>
            ))}

          {/* Common staples */}
          {COMMON_INGREDIENTS.map((item) => (
            <button
              key={item}
              type="button"
              className={`sub-pill-btn ${selectedIngredient.toLowerCase() === item.toLowerCase() ? 'active' : ''}`}
              onClick={() => setSelectedIngredient(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="sub-loading-box">
          <div className="assistant-spinner"></div>
          <span>Analyzing culinary alternatives for {selectedIngredient}...</span>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="sub-error-box">
          <span>⚠️ {error}</span>
        </div>
      )}

      {/* Substitution Results */}
      {!loading && substitutionsData.length > 0 && (
        <div className="sub-results-container">
          {substitutionsData.map((entry, idx) => (
            <div key={idx} className="sub-entry-group">
              <div className="sub-entry-header">
                <span className="sub-entry-title">
                  Substitutions for <strong>{entry.ingredient}</strong>
                </span>
                <span className="sub-entry-badge">
                  {entry.safe_alternatives_count} of {entry.total_alternatives_count} Safe for Profile
                </span>
              </div>

              {/* Status Message */}
              {!entry.has_safe_options && (
                <div className="sub-warning-alert">
                  <span>🚫</span>
                  <span>{entry.status_message}</span>
                </div>
              )}

              {/* Alternatives Grid */}
              <div className="alternatives-cards-grid">
                {entry.alternatives.map((alt, aIdx) => (
                  <div
                    key={aIdx}
                    className={`alt-card ${alt.is_safe ? 'alt-card-safe' : 'alt-card-conflict'}`}
                  >
                    <div className="alt-card-top">
                      <div className="alt-card-name-group">
                        <h4 className="alt-name">{alt.name}</h4>
                        <span className={`alt-status-chip ${alt.is_safe ? 'safe' : 'conflict'}`}>
                          {alt.is_safe ? '✓ Recommended' : '⚠️ Profile Conflict'}
                        </span>
                      </div>
                      <div className="alt-ratio-box">
                        <span className="ratio-label">Ratio:</span>
                        <strong className="ratio-text">{alt.ratio}</strong>
                      </div>
                    </div>

                    <p className="alt-benefit-text">
                      <strong>Why use it:</strong> {alt.health_benefit}
                    </p>

                    <div className="alt-meta-strip">
                      <span className="alt-best-for">
                        <strong>Best for:</strong> {alt.best_for}
                      </span>
                      {alt.dietary_tags && alt.dietary_tags.length > 0 && (
                        <div className="alt-tags-group">
                          {alt.dietary_tags.map((tag) => (
                            <span key={tag} className="alt-diet-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {!alt.is_safe && (
                      <div className="alt-conflict-footer">
                        <span>⚠️ {alt.safety_reason}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default IngredientSubstitution;
