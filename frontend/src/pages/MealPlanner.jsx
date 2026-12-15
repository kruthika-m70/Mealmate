/**
 * MealPlanner.jsx
 * Day 4 – Personalized Meal Planning System Page
 *
 * Implements:
 * - Module 1: Generate Daily Meal Plan
 * - Module 2: Generate Weekly Meal Plan (7 days)
 * - Module 3: Rule-based recommendation engine (respects profile dietary preferences & allergies)
 * - Module 4: Per-day and total nutrition calculations (calories, protein, carbs, fiber, fat)
 * - Module 5: Replace Meal per slot with recalculation of totals
 * - Module 6: Save and load meal plans in MySQL
 */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getProfile } from '../services/profileService';
import {
  generateDailyPlan,
  generateWeeklyPlan,
  saveMealPlan,
  getSavedPlans,
  getPlanById,
  deletePlan,
  replaceMeal,
} from '../services/mealPlanService';
import DailyMealPlan from '../components/mealplanner/DailyMealPlan';
import WeeklyMealPlan from '../components/mealplanner/WeeklyMealPlan';
import ReplaceMealModal from '../components/mealplanner/ReplaceMealModal';
import SavedMealPlans from '../components/mealplanner/SavedMealPlans';
import '../styles/mealPlanner.css';

const MealPlanner = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [savedPlans, setSavedPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [activeSlotForModal, setActiveSlotForModal] = useState(null);

  // Load user profile and saved plans on mount
  useEffect(() => {
    const initData = async () => {
      try {
        const profRes = await getProfile();
        if (profRes.success && profRes.data) {
          setProfile(profRes.data);
        }
      } catch {
        // graceful fallback if profile fails
      }

      try {
        const plansRes = await getSavedPlans();
        if (plansRes.success && Array.isArray(plansRes.data)) {
          setSavedPlans(plansRes.data);
        }
      } catch {
        // graceful fallback
      }
    };

    initData();
  }, []);

  // Helper to recalculate nutrition totals after a meal is replaced in state
  const recalculatePlanNutrition = (plan) => {
    let weekCal = 0, weekProt = 0, weekCarb = 0, weekFib = 0, weekFat = 0;

    const updatedDays = plan.days.map((day) => {
      const recipes = Object.values(day.meals);
      const dayNutr = {
        calories: Math.round(recipes.reduce((s, r) => s + (r.calories || 0), 0)),
        protein: parseFloat(recipes.reduce((s, r) => s + (r.protein || 0), 0).toFixed(1)),
        carbohydrates: parseFloat(recipes.reduce((s, r) => s + (r.carbohydrates || 0), 0).toFixed(1)),
        fiber: parseFloat(recipes.reduce((s, r) => s + (r.fiber || 0), 0).toFixed(1)),
        fat: parseFloat(recipes.reduce((s, r) => s + (r.fat || 0), 0).toFixed(1)),
      };
      weekCal += dayNutr.calories;
      weekProt += dayNutr.protein;
      weekCarb += dayNutr.carbohydrates;
      weekFib += dayNutr.fiber;
      weekFat += dayNutr.fat;
      return { ...day, nutrition: dayNutr };
    });

    return {
      ...plan,
      days: updatedDays,
      total_nutrition: {
        calories: Math.round(weekCal),
        protein: parseFloat(weekProt.toFixed(1)),
        carbohydrates: parseFloat(weekCarb.toFixed(1)),
        fiber: parseFloat(weekFib.toFixed(1)),
        fat: parseFloat(weekFat.toFixed(1)),
      },
    };
  };

  // 1. Generate Daily Meal Plan
  const handleGenerateDaily = async () => {
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await generateDailyPlan();
      if (res.success && res.data) {
        setCurrentPlan(res.data);
        setSuccessMsg('✨ Daily meal plan generated based on your profile!');
      } else {
        setError(res.message || 'Unable to generate daily meal plan.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate daily meal plan. Ensure your profile has dietary preferences set.');
    } finally {
      setLoading(false);
    }
  };

  // 2. Generate Weekly Meal Plan
  const handleGenerateWeekly = async () => {
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await generateWeeklyPlan();
      if (res.success && res.data) {
        setCurrentPlan(res.data);
        setSuccessMsg('🗓️ 7-Day personalized weekly meal plan generated!');
      } else {
        setError(res.message || 'Unable to generate weekly meal plan.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate weekly meal plan.');
    } finally {
      setLoading(false);
    }
  };

  // 3. Save Meal Plan to DB
  const handleSavePlan = async () => {
    if (!currentPlan) return;
    setSaving(true);
    setError('');
    try {
      const payload = {
        plan_type: currentPlan.plan_type,
        plan_name: currentPlan.plan_name || `${currentPlan.plan_type} Meal Plan - ${new Date().toLocaleDateString()}`,
        start_date: currentPlan.start_date,
        end_date: currentPlan.end_date,
        days: currentPlan.days,
      };
      const res = await saveMealPlan(payload);
      if (res.success) {
        setSuccessMsg('💾 Meal plan successfully saved to your MealMate account!');
        // Refresh saved list
        const updatedList = await getSavedPlans();
        if (updatedList.success) setSavedPlans(updatedList.data);
        if (res.data?.id) {
          setCurrentPlan((prev) => ({ ...prev, id: res.data.id }));
        }
      } else {
        setError(res.message || 'Failed to save plan.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving meal plan to database.');
    } finally {
      setSaving(false);
    }
  };

  // 4. Load a saved plan
  const handleLoadPlan = async (planId) => {
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await getPlanById(planId);
      if (res.success && res.data) {
        setCurrentPlan(res.data);
        setSuccessMsg(`📂 Loaded saved plan: ${res.data.plan_name || res.data.plan_type}`);
        window.scrollTo({ top: 300, behavior: 'smooth' });
      } else {
        setError(res.message || 'Failed to load meal plan.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading meal plan.');
    } finally {
      setLoading(false);
    }
  };

  // 5. Delete a saved plan
  const handleDeletePlan = async (planId) => {
    if (!window.confirm('Are you sure you want to delete this saved meal plan?')) return;
    try {
      const res = await deletePlan(planId);
      if (res.success) {
        setSavedPlans((prev) => prev.filter((p) => p.id !== planId));
        if (currentPlan?.id === planId) {
          setCurrentPlan(null);
        }
        setSuccessMsg('Plan deleted successfully.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete plan.');
    }
  };

  // 6. Meal Replacement trigger
  const handleOpenReplaceModal = (date, mealType, currentRecipe) => {
    setActiveSlotForModal({
      date,
      mealType,
      currentRecipe,
    });
  };

  const handleConfirmReplace = async (newRecipe) => {
    if (!activeSlotForModal || !currentPlan) return;
    const { date, mealType, currentRecipe } = activeSlotForModal;

    // If current plan is already saved in DB, also update on backend
    if (currentPlan.id && currentRecipe.item_id) {
      try {
        await replaceMeal(currentPlan.id, currentRecipe.item_id, newRecipe.id);
      } catch (err) {
        console.error('Failed to update meal on backend:', err);
      }
    }

    // Update in-memory state and recalculate nutrition
    const updatedPlan = {
      ...currentPlan,
      days: currentPlan.days.map((d) => {
        if (d.date === date) {
          return {
            ...d,
            meals: {
              ...d.meals,
              [mealType]: {
                ...newRecipe,
                item_id: currentRecipe.item_id,
              },
            },
          };
        }
        return d;
      }),
    };

    const finalPlan = recalculatePlanNutrition(updatedPlan);
    setCurrentPlan(finalPlan);
    setActiveSlotForModal(null);
    setSuccessMsg(`Replaced ${mealType} with ${newRecipe.name}. Nutrition updated!`);
  };

  return (
    <div className="meal-planner-wrapper">
      <div className="meal-planner-container">
        {/* Hero Section with Profile Overview */}
        <div className="planner-hero">
          <div className="planner-hero-badge">
            <span>🥗</span>
            <span>Day 4 Module • Personalized Meal Planning</span>
          </div>

          <h1>Smart Meal Planner</h1>
          <p className="planner-hero-subtitle">
            Generate balanced, delicious daily and weekly meal routines customized for your dietary preference,
            allergies, and health goals.
          </p>

          {profile && (
            <div className="planner-profile-strip">
              <span className="profile-pill">
                🥗 Diet: {profile.dietary_preference || 'Balanced'}
              </span>
              <span className="profile-pill">
                🎯 Goal: {profile.health_goal || 'Healthy Living'}
              </span>
              <span className="profile-pill">
                ⚡ Activity: {profile.activity_level || 'Moderate'}
              </span>
              {Array.isArray(profile.food_allergies) && profile.food_allergies.length > 0 && (
                <span className="profile-pill" style={{ background: 'rgba(239, 68, 68, 0.25)', borderColor: 'rgba(239, 68, 68, 0.4)' }}>
                  🚫 Allergies: {profile.food_allergies.join(', ')}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Disclaimer Banner */}
        <div className="planner-disclaimer">
          <span style={{ fontSize: '1.2rem' }}>ℹ️</span>
          <div>
            <strong>Nutritional Guidance Notice:</strong> Meal plans are generated algorithmically using verified database nutritional values to support your dietary goals. They are not medical prescriptions. Please consult a licensed dietitian or physician for specific medical conditions.
          </div>
        </div>

        {/* Generator Controls */}
        <div className="planner-actions">
          <button
            type="button"
            className="planner-btn planner-btn-primary"
            onClick={handleGenerateDaily}
            disabled={loading}
          >
            ☀️ Generate Daily Meal Plan
          </button>
          <button
            type="button"
            className="planner-btn planner-btn-secondary"
            onClick={handleGenerateWeekly}
            disabled={loading}
          >
            🗓️ Generate Weekly Meal Plan (7 Days)
          </button>
          {currentPlan && (
            <>
              <button
                type="button"
                className="planner-btn planner-btn-save"
                onClick={handleSavePlan}
                disabled={saving}
              >
                {saving ? 'Saving...' : '💾 Save Meal Plan'}
              </button>
              {currentPlan.id && (
                <Link
                  to={`/grocery-list?planId=${currentPlan.id}`}
                  className="planner-btn"
                  style={{
                    backgroundColor: 'var(--color-primary)',
                    color: '#ffffff',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                  }}
                  title="Generate smart grocery list for this plan"
                >
                  🛒 Grocery List →
                </Link>
              )}
            </>
          )}
        </div>

        {/* Status Messages */}
        {error && (
          <div className="planner-error">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div
            style={{
              background: 'var(--color-green-50)',
              border: '1px solid var(--color-primary-border)',
              borderRadius: 'var(--radius-md)',
              padding: '0.85rem 1.25rem',
              color: 'var(--color-green-900)',
              fontWeight: 600,
              fontSize: '0.9rem',
            }}
          >
            {successMsg}
          </div>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="planner-loading">
            <div className="planner-spinner"></div>
            <p>Creating your personalized nutritional schedule...</p>
          </div>
        )}

        {/* Active Meal Plan Presentation */}
        {!loading && currentPlan && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="planner-section-header">
              <div>
                <h2 className="planner-section-title">
                  {currentPlan.plan_type === 'Daily' ? 'Today’s Meal Plan' : '7-Day Weekly Schedule'}
                </h2>
                <p className="planner-section-sub">
                  Target Date: {currentPlan.start_date}
                  {currentPlan.end_date !== currentPlan.start_date ? ` to ${currentPlan.end_date}` : ''}
                </p>
              </div>
            </div>

            {currentPlan.plan_type === 'Daily' ? (
              <DailyMealPlan
                day={currentPlan.days[0]}
                onReplaceMeal={handleOpenReplaceModal}
              />
            ) : (
              <WeeklyMealPlan
                plan={currentPlan}
                onReplaceMeal={handleOpenReplaceModal}
              />
            )}
          </div>
        )}

        {/* Saved Plans Section */}
        <SavedMealPlans
          plans={savedPlans}
          onLoadPlan={handleLoadPlan}
          onDeletePlan={handleDeletePlan}
        />

        {/* Replace Meal Modal */}
        {activeSlotForModal && (
          <ReplaceMealModal
            slotInfo={activeSlotForModal}
            onClose={() => setActiveSlotForModal(null)}
            onConfirm={handleConfirmReplace}
          />
        )}
      </div>
    </div>
  );
};

export default MealPlanner;

