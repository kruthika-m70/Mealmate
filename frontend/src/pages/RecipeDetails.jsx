/**
 * RecipeDetails Page
 * Displays comprehensive details for a recipe:
 * - Recipe info, category, dietary badge, prep time, serving size
 * - Ingredients list with quantity and unit
 * - Nutritional information section (Calories, Protein, Carbs, Fiber, Fat)
 * - Step-by-step preparation instructions
 * - Favorite button with persistent toggle
 * - Prominent allergen warnings matched against user's Day 2 profile
 */
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getRecipeById, addFavorite, removeFavorite } from '../services/recipeService';
import LoadingIndicator from '../components/LoadingIndicator';
import '../styles/recipes.css';

const FALLBACK_RECIPE_IMAGE = '/images/recipe-placeholder.jpg';

const RecipeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const resp = await getRecipeById(id);
        if (resp.success && resp.data) {
          setRecipe(resp.data);
          setIsFavorited(Boolean(resp.data.is_favorite));
        } else {
          setError('Recipe not found.');
        }
      } catch (err) {
        console.error('Failed to fetch recipe details:', err);
        setError(
          err.response?.data?.message ||
            'Unable to load recipe details. Please verify the recipe ID and backend server.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  const handleToggleFavorite = async () => {
    if (!user) {
      alert('Please sign in or create an account to save favorite recipes.');
      navigate('/login');
      return;
    }

    setFavLoading(true);
    const nextState = !isFavorited;
    setIsFavorited(nextState);

    try {
      if (nextState) {
        await addFavorite(recipe.id);
      } else {
        await removeFavorite(recipe.id);
      }
    } catch (err) {
      console.error('Failed to update favorite status:', err);
      setIsFavorited(!nextState); // revert
      alert(err.response?.data?.message || 'Could not update favorites. Please try again.');
    } finally {
      setFavLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="recipe-details-wrapper">
        <LoadingIndicator fullScreen text="Loading recipe details..." />
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="recipe-details-wrapper">
        <div className="recipe-details-container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🍽️</div>
          <h2 style={{ fontSize: '1.6rem', color: 'var(--color-text-title)', marginBottom: '0.75rem' }}>
            {error || 'Recipe Not Found'}
          </h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
            The requested recipe could not be retrieved from the database.
          </p>
          <Link to="/recipes" className="btn btn-primary btn-md">
            ← Browse All Recipes
          </Link>
        </div>
      </div>
    );
  }

  const dietaryClass = (recipe.dietary_type || '').toLowerCase().replace(/\s+/g, '-');
  const userWarnings = recipe.user_allergen_warnings || [];

  return (
    <div className="recipe-details-wrapper">
      <div className="recipe-details-container">
        {/* Back Link */}
        <div className="details-back-nav">
          <Link to="/recipes" className="btn-back-link">
            ← Back to Healthy Recipes
          </Link>
        </div>

        {/* User Allergy Alert if recipe contains matching allergen */}
        {userWarnings.length > 0 && (
          <div className="details-allergy-alert">
            <span className="alert-icon">⚠️</span>
            <div>
              <h4>Personal Allergy Caution</h4>
              <p>
                This recipe contains <strong>{userWarnings.join(', ')}</strong>, which matches
                an allergy specified in your <strong>Day 2 Profile</strong>. Please exercise caution or choose an alternate recipe.
              </p>
            </div>
          </div>
        )}

        {/* Hero Card */}
        <div className="recipe-details-hero-card">
          <div className="hero-image-container">
            <img
              src={recipe.image_url || FALLBACK_RECIPE_IMAGE}
              alt={recipe.name}
              className="hero-recipe-img"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_RECIPE_IMAGE;
              }}
            />
            <div className="hero-image-overlay">
              <button
                type="button"
                className={`btn-details-fav ${isFavorited ? 'favorited' : ''}`}
                onClick={handleToggleFavorite}
                disabled={favLoading}
              >
                <span>{isFavorited ? '❤️' : '🤍'}</span>
                <span>{isFavorited ? 'Saved in Favourites' : 'Add to Favourites'}</span>
              </button>
            </div>
          </div>

          <div className="hero-content">
            <div className="hero-badges-strip">
              <span className="badge-category">{recipe.category}</span>
              <span className={`badge-dietary ${dietaryClass}`}>
                {recipe.dietary_type === 'Vegetarian' && '🌱 '}
                {recipe.dietary_type === 'Vegan' && '🌿 '}
                {recipe.dietary_type === 'Eggetarian' && '🥚 '}
                {recipe.dietary_type === 'Non-Vegetarian' && '🍗 '}
                {recipe.dietary_type}
              </span>
              <span
                className="badge-category"
                style={{
                  background: recipe.allergen_verification_status === 'Verified' ? '#DCFCE7' : '#FEF3C7',
                  color: recipe.allergen_verification_status === 'Verified' ? '#14532D' : '#92400E',
                }}
              >
                {recipe.allergen_verification_status === 'Verified' ? '✓ Nutrition Verified' : '⚠ Sample Nutritional Data'}
              </span>
            </div>

            <h1 className="recipe-details-title">{recipe.name}</h1>
            <p className="recipe-details-desc">{recipe.description}</p>

            {/* Quick Specs */}
            <div className="hero-quick-specs">
              <div className="quick-spec-item">
                <span className="spec-label">Prep Time</span>
                <span className="spec-val">⏱️ {recipe.preparation_time} min</span>
              </div>
              <div className="quick-spec-item">
                <span className="spec-label">Cooking Time</span>
                <span className="spec-val">🔥 {recipe.cooking_time || 15} min</span>
              </div>
              <div className="quick-spec-item">
                <span className="spec-label">Servings</span>
                <span className="spec-val">👥 {recipe.servings} {recipe.servings === 1 ? 'person' : 'people'}</span>
              </div>
              <div className="quick-spec-item">
                <span className="spec-label">Energy</span>
                <span className="spec-val">🔥 {recipe.calories} kcal</span>
              </div>
              <div className="quick-spec-item">
                <span className="spec-label">Protein</span>
                <span className="spec-val">💪 {recipe.protein}g</span>
              </div>
            </div>

            {/* Launch Interactive Cooking Guide & Smart Assistant */}
            <div style={{ marginTop: '1.1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link
                to={`/recipes/${recipe.id}/cook`}
                className="btn btn-primary btn-md"
                style={{
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 4px 14px rgba(21, 128, 61, 0.35)',
                  fontWeight: 800,
                  padding: '0.65rem 1.35rem',
                }}
              >
                👨‍🍳 Start Interactive Cooking Guide
              </Link>
              <Link
                to={`/recipes/${recipe.id}/assistant`}
                className="btn btn-outline-primary btn-md"
                style={{
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontWeight: 800,
                  padding: '0.65rem 1.25rem',
                  backgroundColor: '#ffffff',
                }}
              >
                🤖 Smart Cooking Assistant
              </Link>
            </div>
          </div>
        </div>

        {/* Two-Column Layout */}
        <div className="recipe-details-layout">
          {/* Left Column: Ingredients */}
          <div className="details-col-left">
            <div className="details-section-card">
              <h2 className="details-section-title">
                <span>🥕</span>
                <span>Ingredients &amp; Quantities</span>
              </h2>

              <ul className="ingredients-list">
                {recipe.ingredients && recipe.ingredients.map((ing) => (
                  <li key={ing.id} className="ingredient-item">
                    <div className="ingredient-left">
                      <span style={{ color: 'var(--color-primary)' }}>•</span>
                      <span className="ingredient-name">{ing.name}</span>
                      {ing.allergen_tags && ing.allergen_tags.length > 0 && (
                        <span className="ingredient-allergen-tag">
                          {ing.allergen_tags.join(', ')}
                        </span>
                      )}
                    </div>
                    <span className="ingredient-qty-badge">
                      {ing.quantity} {ing.unit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Allergens & Dietary Considerations */}
            <div className="details-section-card">
              <h3 className="details-section-title" style={{ fontSize: '1.1rem' }}>
                <span>🛡️</span>
                <span>Allergen &amp; Dietary Classification</span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div style={{ fontSize: '0.88rem', color: 'var(--color-text-body)' }}>
                  <strong>Dietary Classification:</strong> {recipe.dietary_type}
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--color-text-body)' }}>
                  <strong>Identified Allergens:</strong>{' '}
                  {recipe.allergens && recipe.allergens.length > 0 ? (
                    <span style={{ color: '#B45309', fontWeight: 700 }}>
                      {recipe.allergens.join(', ')}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--color-green-700)', fontWeight: 700 }}>
                      No common major allergens identified
                    </span>
                  )}
                </div>
                {recipe.restriction_tags && recipe.restriction_tags.length > 0 && (
                  <div style={{ fontSize: '0.88rem', color: 'var(--color-text-body)' }}>
                    <strong>Food Restriction Flags:</strong>{' '}
                    <span>{recipe.restriction_tags.join(', ')}</span>
                  </div>
                )}
                <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                  *Verification Status: <strong>{recipe.allergen_verification_status}</strong>. Always inspect product packaging when preparing meals.
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Nutrition & Instructions */}
          <div className="details-col-right">
            {/* Nutritional Information */}
            <div className="details-section-card">
              <h2 className="details-section-title">
                <span>📊</span>
                <span>Nutritional Information</span>
              </h2>

              <div className="nutrition-grid">
                <div className="nutrition-stat-card highlight">
                  <span className="nutri-val">{recipe.calories}</span>
                  <span className="nutri-label">Calories (kcal)</span>
                </div>
                <div className="nutrition-stat-card">
                  <span className="nutri-val">{recipe.protein}g</span>
                  <span className="nutri-label">Protein</span>
                </div>
                <div className="nutrition-stat-card">
                  <span className="nutri-val">{recipe.carbohydrates}g</span>
                  <span className="nutri-label">Carbs</span>
                </div>
                <div className="nutrition-stat-card">
                  <span className="nutri-val">{recipe.fiber}g</span>
                  <span className="nutri-label">Dietary Fiber</span>
                </div>
                <div className="nutrition-stat-card">
                  <span className="nutri-val">{recipe.fat}g</span>
                  <span className="nutri-label">Total Fat</span>
                </div>
              </div>

              <p className="nutrition-disclaimer-note">
                *Nutritional values are calculated estimates per serving based on standard ingredient composition and portion sizes.
              </p>
            </div>

            {/* Step-by-Step Cooking Instructions */}
            <div className="details-section-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <h2 className="details-section-title" style={{ margin: 0 }}>
                  <span>👩‍🍳</span>
                  <span>Step-by-Step Preparation Instructions</span>
                </h2>
                <Link
                  to={`/recipes/${recipe.id}/cook`}
                  className="btn btn-sm btn-outline-primary"
                  style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}
                  title="Open full interactive cooking checklist and timer"
                >
                  Interactive Mode ⏱️
                </Link>
              </div>

              <div className="instructions-steps-list">
                {recipe.instructions && recipe.instructions.map((step, idx) => (
                  <div key={idx} className="instruction-step-item">
                    <span className="step-num-circle">{idx + 1}</span>
                    <p className="step-desc-text">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeDetails;

