/**
 * CookingGuide.jsx
 * Day 5 – Interactive Cooking Guidance Page
 *
 * Provides a dedicated, hands-on cooking workspace:
 * - Recipe hero overview with preparation time, cooking time, and base servings
 * - Real-time cooking progress tracker (percentage, milestones, completed count)
 * - Standalone digital cooking timer with sound alerts and step-triggered presets
 * - Interactive ingredient checklist with serving size adjuster and automatic quantity scaling
 * - Step-by-step instructions with active step highlighting and completion toggles
 * - Recipe-specific chef cooking tips
 */
import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getRecipeById } from '../services/recipeService';
import IngredientChecklist from '../components/cooking/IngredientChecklist';
import CookingSteps from '../components/cooking/CookingSteps';
import CookingTimer from '../components/cooking/CookingTimer';
import CookingProgress from '../components/cooking/CookingProgress';
import CookingTips from '../components/cooking/CookingTips';
import LoadingIndicator from '../components/LoadingIndicator';
import '../styles/cookingGuide.css';

const CookingGuide = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Dynamic servings state (defaults to recipe's original servings)
  const [currentServings, setCurrentServings] = useState(2);

  // Step completion state: { [stepIndex]: boolean }
  const [completedSteps, setCompletedSteps] = useState({});

  // Seed timer from step button click
  const [timerMinutesSeed, setTimerMinutesSeed] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchRecipe = async () => {
      setLoading(true);
      setError(null);
      try {
        const resp = await getRecipeById(id);
        if (isMounted) {
          if (resp.success && resp.data) {
            setRecipe(resp.data);
            setCurrentServings(resp.data.servings || 2);
          } else {
            setError('Recipe not found.');
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error('Failed to load recipe for cooking guide:', err);
          setError(err.response?.data?.message || 'Unable to load recipe details for cooking guidance.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchRecipe();
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Handlers for step tracking
  const handleToggleStep = (index) => {
    setCompletedSteps((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleResetSteps = () => {
    setCompletedSteps({});
  };

  const handleSetTimerFromStep = (mins) => {
    setTimerMinutesSeed(mins);
    // Smooth scroll timer into view on mobile if needed
    window.scrollTo({ top: 350, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="cooking-guide-wrapper">
        <LoadingIndicator fullScreen text="Preparing your interactive cooking kitchen..." />
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="cooking-guide-wrapper">
        <div className="cooking-guide-container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🍳</div>
          <h2 style={{ fontSize: '1.6rem', color: 'var(--color-text-title)', marginBottom: '0.75rem' }}>
            {error || 'Recipe Not Found'}
          </h2>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
            The recipe you requested could not be retrieved from the database.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <Link to="/recipes" className="btn btn-primary btn-md">
              ← Browse All Recipes
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const stepsList = Array.isArray(recipe.instructions) ? recipe.instructions : [];
  const totalSteps = stepsList.length;
  const completedStepsCount = stepsList.filter((_, idx) => completedSteps[idx]).length;

  return (
    <div className="cooking-guide-wrapper">
      <div className="cooking-guide-container">
        {/* Navigation Bar */}
        <div className="cooking-nav-bar">
          <Link to={`/recipes/${recipe.id}`} className="btn-nav-back">
            ← Back to Recipe Overview
          </Link>
          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link
              to={`/recipes/${recipe.id}/assistant`}
              className="btn-nav-back"
              style={{ color: 'var(--color-primary)' }}
            >
              🤖 Smart Cooking Assistant
            </Link>
            <div className="cooking-mode-pill">
              <span className="mode-pulse-dot"></span>
              <span>Interactive Cooking Mode</span>
            </div>
          </div>
        </div>

        {/* Hero Banner Card */}
        <div className="cooking-hero-card">
          <div className="cooking-hero-image-box">
            {recipe.image_url ? (
              <img
                src={recipe.image_url}
                alt={recipe.name}
                className="cooking-hero-img"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.nextElementSibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div
              className="cooking-hero-placeholder"
              style={{ display: recipe.image_url ? 'none' : 'flex' }}
            >
              🍽️
            </div>
          </div>

          <div className="cooking-hero-content">
            <div className="cooking-hero-badges">
              <span className="cooking-badge cat">{recipe.category}</span>
              <span className="cooking-badge diet">{recipe.dietary_type}</span>
            </div>

            <h1 className="cooking-hero-title">{recipe.name}</h1>
            <p className="cooking-hero-desc">{recipe.description}</p>

            <div className="cooking-hero-specs">
              <div className="hero-spec-item">
                <span className="spec-caption">Prep Time</span>
                <span className="spec-number">⏱️ {recipe.preparation_time} min</span>
              </div>
              <div className="hero-spec-item">
                <span className="spec-caption">Cooking Time</span>
                <span className="spec-number">🔥 {recipe.cooking_time || 15} min</span>
              </div>
              <div className="hero-spec-item">
                <span className="spec-caption">Total Time</span>
                <span className="spec-number">
                  ⏳ {(recipe.preparation_time || 0) + (recipe.cooking_time || 15)} min
                </span>
              </div>
              <div className="hero-spec-item">
                <span className="spec-caption">Base Servings</span>
                <span className="spec-number">👥 {recipe.servings || 2}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2-Column Cooking Workspace Grid */}
        <div className="cooking-workspace-grid">
          {/* Left Column: Progress, Timer, and Ingredient Checklist */}
          <div className="cooking-workspace-left">
            {/* Real-time Cooking Progress */}
            <CookingProgress
              totalSteps={totalSteps}
              completedStepsCount={completedStepsCount}
            />

            {/* Step Timer */}
            <CookingTimer externalMinutes={timerMinutesSeed} />

            {/* Ingredient Checklist with Serving Adjuster */}
            <IngredientChecklist
              ingredients={recipe.ingredients || []}
              baseServings={recipe.servings || 2}
              currentServings={currentServings}
              onServingsChange={(val) => setCurrentServings(val)}
            />
          </div>

          {/* Right Column: Step-by-Step Instructions & Chef Tips */}
          <div className="cooking-workspace-right">
            {/* Step-by-step instructions */}
            <CookingSteps
              steps={stepsList}
              completedSteps={completedSteps}
              onToggleStep={handleToggleStep}
              onResetSteps={handleResetSteps}
              onSetTimerMinutes={handleSetTimerFromStep}
            />

            {/* Cooking Tips */}
            <CookingTips
              tips={recipe.cooking_tips || []}
              recipeName={recipe.name}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookingGuide;

