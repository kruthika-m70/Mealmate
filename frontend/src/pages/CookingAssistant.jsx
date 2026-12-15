/**
 * CookingAssistant.jsx
 * Day 5 – Hybrid Smart Cooking Assistant Master Page
 *
 * Combines:
 * - Module A: Smart Recipe Preparation Guidance
 * - Module B: Ingredient Substitution Assistant
 * - Module C: Healthy Cooking Recommendations
 * - Module D: Cooking Method Explanation
 * - Module E & F: Hybrid AI Cooking Chat Assistant
 * - Module G: Personalized Cooking Guidance
 */
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getRecipes } from '../services/recipeService';
import { getRecipeGuidance } from '../services/cookingService';
import RecipePreparation from '../components/cooking/RecipePreparation';
import IngredientSubstitution from '../components/cooking/IngredientSubstitution';
import HealthyCookingTips from '../components/cooking/HealthyCookingTips';
import LoadingIndicator from '../components/LoadingIndicator';
import '../styles/cookingAssistant.css';

const TABS = [
  { id: 'prep', label: 'Preparation Guidance', icon: '👩‍🍳' },
  { id: 'substitutions', label: 'Ingredient Substitutions', icon: '🔄' },
  { id: 'tips', label: 'Healthy Cooking Tips', icon: '🥗' },
];

const CookingAssistant = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Active tab state
  const [activeTab, setActiveTab] = useState('prep');

  // Recipe selection state
  const [allRecipes, setAllRecipes] = useState([]);
  const [selectedRecipeId, setSelectedRecipeId] = useState(id ? parseInt(id, 10) : 1);
  const [guidance, setGuidance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 1. Fetch recipe catalogue for switcher dropdown
  useEffect(() => {
    let isMounted = true;
    const fetchCatalog = async () => {
      try {
        const res = await getRecipes();
        if (isMounted && res.success && Array.isArray(res.data)) {
          setAllRecipes(res.data);
        }
      } catch (err) {
        console.warn('Could not load recipe list for switcher:', err);
      }
    };
    fetchCatalog();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch selected recipe guidance
  useEffect(() => {
    let isMounted = true;
    const fetchGuidance = async () => {
      setLoading(true);
      setError('');
      try {
        const targetId = id ? parseInt(id, 10) : selectedRecipeId;
        const res = await getRecipeGuidance(targetId);
        if (isMounted) {
          if (res.success && res.data) {
            setGuidance(res.data);
            setSelectedRecipeId(targetId);
          } else {
            setError('Could not load guidance for this recipe.');
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Error loading cooking assistant guidance.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchGuidance();
    return () => {
      isMounted = false;
    };
  }, [id, selectedRecipeId]);

  const handleRecipeChange = (newId) => {
    const numId = parseInt(newId, 10);
    setSelectedRecipeId(numId);
    navigate(`/recipes/${numId}/assistant`);
  };

  if (loading && !guidance) {
    return (
      <div className="cooking-assistant-wrapper">
        <LoadingIndicator fullScreen text="Initializing Hybrid Smart Cooking Assistant..." />
      </div>
    );
  }

  return (
    <div className="cooking-assistant-wrapper">
      <div className="cooking-assistant-container">
        {/* Navigation Bar */}
        <div className="assistant-nav-bar">
          <Link
            to={guidance?.recipe_id ? `/recipes/${guidance.recipe_id}` : '/recipes'}
            className="assistant-back-link"
          >
            ← Back to Recipe
          </Link>
          <div className="assistant-mode-badge">
            <span>✨</span>
            <span>MealMate Cooking Assistant</span>
          </div>
        </div>

        {/* Hero Card */}
        {guidance && (
          <div className="assistant-hero-card">
            <div className="assistant-hero-img-box">
              {guidance.image_url ? (
                <img
                  src={guidance.image_url}
                  alt={guidance.recipe_name}
                  className="assistant-hero-img"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '3rem' }}>
                  🍳
                </div>
              )}
            </div>

            <div className="assistant-hero-content">
              <div className="assistant-hero-badges">
                <span className="assistant-chip cat">{guidance.category}</span>
                <span className="assistant-chip diet">{guidance.dietary_type}</span>

                {/* Recipe Switcher */}
                {allRecipes.length > 0 && (
                  <div className="recipe-switcher-group">
                    <label className="recipe-switcher-label" htmlFor="recipe-select">Switch Dish:</label>
                    <select
                      id="recipe-select"
                      className="recipe-switcher-select"
                      value={selectedRecipeId}
                      onChange={(e) => handleRecipeChange(e.target.value)}
                    >
                      {allRecipes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <h1 className="assistant-hero-title">{guidance.recipe_name}</h1>
              <p className="assistant-hero-desc">
                Culinary intelligence for preparing healthier versions, discovering safe substitutions, and optimizing healthy preparation.
              </p>

              <div className="assistant-hero-actions">
                <Link
                  to={`/recipes/${guidance.recipe_id}/cook`}
                  className="btn-launch-guide"
                  title="Launch step-by-step interactive cooking timer & checklist"
                >
                  ⏱️ Open Step-by-Step Cooking Guide →
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Module Navigation Tabs */}
        <div className="assistant-tabs-bar" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`assistant-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Error Notification */}
        {error && (
          <div className="sub-error-box">
            <span>⚠️ {error}</span>
          </div>
        )}

        {/* Module Content Switcher */}
        <div className="assistant-tab-content">
          {/* Module A: Recipe Preparation */}
          {activeTab === 'prep' && (
            <RecipePreparation guidance={guidance} />
          )}

          {/* Module B: Ingredient Substitutions */}
          {activeTab === 'substitutions' && (
            <IngredientSubstitution
              recipeId={selectedRecipeId}
              recipeIngredients={guidance?.ingredients || []}
            />
          )}

          {/* Module C: Healthy Cooking Tips */}
          {activeTab === 'tips' && (
            <HealthyCookingTips tips={guidance?.healthy_recommendations || []} />
          )}
        </div>
      </div>
    </div>
  );
};

export default CookingAssistant;
