import React, { useState, useEffect, useCallback } from 'react';
import PersonalizedTips from '../components/healthTips/PersonalizedTips';
import GoalBasedRecommendations from '../components/healthTips/GoalBasedRecommendations';
import RecommendedRecipes from '../components/healthTips/RecommendedRecipes';
import HydrationSuggestions from '../components/healthTips/HydrationSuggestions';
import ActivitySuggestions from '../components/healthTips/ActivitySuggestions';
import DailyHealthInsights from '../components/healthTips/DailyHealthInsights';
import WeeklyHealthInsights from '../components/healthTips/WeeklyHealthInsights';
import SavedHealthTips from '../components/healthTips/SavedHealthTips';

import {
  getPersonalizedHealthTips,
  getHealthTipsByCategory,
  getGoalRecommendations,
  getRecommendedRecipes,
  getHydrationGuidance,
  getActivityGuidance,
  getDailyHealthInsights,
  getWeeklyHealthInsights,
  getSavedHealthTips,
  saveHealthTip,
  removeSavedHealthTip,
  submitHealthTipFeedback,
} from '../services/healthTipsService';

import '../styles/healthTips.css';

export default function HealthTips() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState('personalized');

  // Category filters
  const [selectedTipCategory, setSelectedTipCategory] = useState('All');
  const [selectedRecipeCategory, setSelectedRecipeCategory] = useState('All');
  const [selectedSavedCategory, setSelectedSavedCategory] = useState('All');

  // Data states
  const [personalizedData, setPersonalizedData] = useState({ tips: [] });
  const [goalData, setGoalData] = useState({});
  const [recipes, setRecipes] = useState([]);
  const [hydrationData, setHydrationData] = useState({});
  const [activityData, setActivityData] = useState({});
  const [dailyInsights, setDailyInsights] = useState({});
  const [weeklyInsights, setWeeklyInsights] = useState({});
  const [savedTips, setSavedTips] = useState([]);

  // Loading states
  const [loading, setLoading] = useState(false);

  // Date navigation handlers
  const handleDateChange = (days) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  // Fetch Personalized Tips (or by category)
  const fetchTips = useCallback(async () => {
    try {
      setLoading(true);
      if (selectedTipCategory === 'All') {
        const res = await getPersonalizedHealthTips(selectedDate);
        setPersonalizedData(res.data.data || { tips: [] });
      } else {
        const res = await getHealthTipsByCategory(selectedTipCategory);
        setPersonalizedData({ tips: res.data.data || [] });
      }
    } catch (err) {
      console.error('Error fetching tips:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedDate, selectedTipCategory]);

  // Fetch Goal Recommendations
  const fetchGoalRecs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getGoalRecommendations();
      setGoalData(res.data.data || {});
    } catch (err) {
      console.error('Error fetching goal recommendations:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch Recommended Recipes
  const fetchRecipes = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getRecommendedRecipes({
        category: selectedRecipeCategory !== 'All' ? selectedRecipeCategory : undefined,
        limit: 8,
      });
      setRecipes(res.data.data || []);
    } catch (err) {
      console.error('Error fetching recipes:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedRecipeCategory]);

  // Fetch Hydration
  const fetchHydration = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getHydrationGuidance(selectedDate);
      setHydrationData(res.data.data || {});
    } catch (err) {
      console.error('Error fetching hydration:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  // Fetch Activity
  const fetchActivity = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getActivityGuidance(selectedDate);
      setActivityData(res.data.data || {});
    } catch (err) {
      console.error('Error fetching activity:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  // Fetch Daily & Weekly Insights
  const fetchInsights = useCallback(async () => {
    try {
      setLoading(true);
      const [dailyRes, weeklyRes] = await Promise.all([
        getDailyHealthInsights(selectedDate),
        getWeeklyHealthInsights(selectedDate),
      ]);
      setDailyInsights(dailyRes.data.data || {});
      setWeeklyInsights(weeklyRes.data.data || {});
    } catch (err) {
      console.error('Error fetching insights:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  // Fetch Saved Tips
  const fetchSaved = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getSavedHealthTips(selectedSavedCategory !== 'All' ? selectedSavedCategory : undefined);
      setSavedTips(res.data.data || []);
    } catch (err) {
      console.error('Error fetching saved tips:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedSavedCategory]);

  // Load data based on active tab
  useEffect(() => {
    if (activeTab === 'personalized') fetchTips();
    else if (activeTab === 'goals') fetchGoalRecs();
    else if (activeTab === 'recipes') fetchRecipes();
    else if (activeTab === 'hydration') fetchHydration();
    else if (activeTab === 'activity') fetchActivity();
    else if (activeTab === 'insights') fetchInsights();
    else if (activeTab === 'saved') fetchSaved();
  }, [activeTab, fetchTips, fetchGoalRecs, fetchRecipes, fetchHydration, fetchActivity, fetchInsights, fetchSaved]);

  // Handlers for Save, Remove, Feedback
  const handleSaveTip = async (tipId) => {
    try {
      await saveHealthTip(tipId);
      // Update local state in personalized tips
      setPersonalizedData((prev) => ({
        ...prev,
        tips: (prev.tips || []).map((t) => (t.id === tipId ? { ...t, is_saved: 1 } : t)),
      }));
      // Also refresh saved if that's loaded
      fetchSaved();
    } catch (err) {
      console.error('Error saving tip:', err);
    }
  };

  const handleRemoveSavedTip = async (id) => {
    try {
      await removeSavedHealthTip(id);
      // Update saved tips list
      setSavedTips((prev) => prev.filter((t) => t.saved_id !== id && t.health_tip_id !== id));
      // Update personalized tips state
      setPersonalizedData((prev) => ({
        ...prev,
        tips: (prev.tips || []).map((t) => (t.id === id ? { ...t, is_saved: 0 } : t)),
      }));
    } catch (err) {
      console.error('Error removing saved tip:', err);
    }
  };

  const handleSubmitFeedback = async (tipId, isHelpful, feedbackText = '') => {
    try {
      await submitHealthTipFeedback(tipId, isHelpful, feedbackText);
      // Update local state
      setPersonalizedData((prev) => ({
        ...prev,
        tips: (prev.tips || []).map((t) =>
          t.id === tipId ? { ...t, user_feedback: isHelpful ? 1 : 0 } : t
        ),
      }));
    } catch (err) {
      console.error('Error recording feedback:', err);
    }
  };

  return (
    <div className="health-tips-page">
      <div className="health-tips-container">
        {/* Top Bar with Date Navigation */}
        <div className="tips-top-bar">
          <div className="tips-date-picker">
            <button className="btn-nav-date" onClick={() => handleDateChange(-1)} title="Previous Day">
              &larr;
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            <button className="btn-nav-date" onClick={() => handleDateChange(1)} title="Next Day">
              &rarr;
            </button>
            <button
              className="btn-nav-date"
              style={{ fontSize: '0.82rem', marginLeft: '6px' }}
              onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
            >
              Today
            </button>
          </div>

          <div style={{ fontSize: '0.92rem', color: '#718096', fontWeight: 600 }}>
            Viewing recommendations for: <strong>{new Date(selectedDate).toDateString()}</strong>
          </div>
        </div>

        {/* Hero Banner */}
        <div className="tips-hero">
          <div className="tips-hero-content">
            <h1>💡 Smart Health Tips & Recommendations</h1>
            <p>
              Personalized wellness insights and healthy eating guidelines tailored to your nutrition intake,
              dietary preferences, activity habits, and health goals.
            </p>
          </div>
          <div className="tips-hero-badge">
            🌿 Rule-Based Wellness Engine
          </div>
        </div>

        {/* Non-Medical Disclaimer */}
        <div className="tips-disclaimer-banner">
          <span>⚠️</span>
          <span>
            <strong>Wellness Disclaimer:</strong> All tips and suggestions provided by MealMate are for general educational
            and lifestyle support. They do not constitute medical advice, diagnosis, or treatment. Consult a licensed healthcare professional for medical concerns.
          </span>
        </div>

        {/* Tab Navigation */}
        <div className="tips-tab-nav">
          <button
            className={`tips-tab-btn ${activeTab === 'personalized' ? 'active' : ''}`}
            onClick={() => setActiveTab('personalized')}
          >
            ✨ Personalized Tips
          </button>
          <button
            className={`tips-tab-btn ${activeTab === 'goals' ? 'active' : ''}`}
            onClick={() => setActiveTab('goals')}
          >
            🎯 Goal Guidance
          </button>
          <button
            className={`tips-tab-btn ${activeTab === 'recipes' ? 'active' : ''}`}
            onClick={() => setActiveTab('recipes')}
          >
            🥗 Healthy Recipes
          </button>
          <button
            className={`tips-tab-btn ${activeTab === 'hydration' ? 'active' : ''}`}
            onClick={() => setActiveTab('hydration')}
          >
            💧 Hydration
          </button>
          <button
            className={`tips-tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
            onClick={() => setActiveTab('activity')}
          >
            👟 Physical Activity
          </button>
          <button
            className={`tips-tab-btn ${activeTab === 'insights' ? 'active' : ''}`}
            onClick={() => setActiveTab('insights')}
          >
            📊 Insights & Trends
          </button>
          <button
            className={`tips-tab-btn ${activeTab === 'saved' ? 'active' : ''}`}
            onClick={() => setActiveTab('saved')}
          >
            ⭐ Saved Tips ({savedTips.length})
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'personalized' && (
          <PersonalizedTips
            tips={personalizedData.tips || []}
            selectedCategory={selectedTipCategory}
            onSelectCategory={setSelectedTipCategory}
            onSaveTip={handleSaveTip}
            onRemoveSavedTip={handleRemoveSavedTip}
            onSubmitFeedback={handleSubmitFeedback}
            loading={loading}
          />
        )}

        {activeTab === 'goals' && (
          <GoalBasedRecommendations
            goalData={goalData}
            loading={loading}
          />
        )}

        {activeTab === 'recipes' && (
          <RecommendedRecipes
            recipes={recipes}
            selectedCategory={selectedRecipeCategory}
            onFilterCategory={setSelectedRecipeCategory}
            loading={loading}
          />
        )}

        {activeTab === 'hydration' && (
          <HydrationSuggestions
            hydrationData={hydrationData}
            loading={loading}
          />
        )}

        {activeTab === 'activity' && (
          <ActivitySuggestions
            activityData={activityData}
            loading={loading}
          />
        )}

        {activeTab === 'insights' && (
          <div>
            <DailyHealthInsights
              insightsData={dailyInsights}
              loading={loading}
            />
            <div style={{ marginTop: '30px' }}>
              <WeeklyHealthInsights
                weeklyData={weeklyInsights}
                loading={loading}
              />
            </div>
          </div>
        )}

        {activeTab === 'saved' && (
          <SavedHealthTips
            savedTips={savedTips}
            selectedCategory={selectedSavedCategory}
            onSelectCategory={setSelectedSavedCategory}
            onRemoveTip={handleRemoveSavedTip}
            onSubmitFeedback={handleSubmitFeedback}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}
