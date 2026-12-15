/**
 * MealMate – Day 9: Health Dashboard Page
 * Consolidated Health, Nutrition, Water, Activity & Weight Tracking Master Page.
 */
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import HealthProgress from '../components/health/HealthProgress';
import NutritionSummary from '../components/health/NutritionSummary';
import WaterTracker from '../components/health/WaterTracker';
import StepTracker from '../components/health/StepTracker';
import WeightTracker from '../components/health/WeightTracker';
import DailyHealthReport from '../components/health/DailyHealthReport';
import WeeklyHealthReport from '../components/health/WeeklyHealthReport';
import HealthCharts from '../components/health/HealthCharts';
import HealthInsights from '../components/health/HealthInsights';

import {
  getHealthDashboard,
  updateHealthGoals,
  logMealConsumption,
  updateMealStatus,
  logWaterIntake,
  deleteWaterIntake,
  logDailySteps,
  getWeightHistory,
  logWeight,
  deleteWeight,
} from '../services/healthService';

import '../styles/healthDashboard.css';

export default function HealthDashboard() {
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [dashboardData, setDashboardData] = useState(null);
  const [weightHistory, setWeightHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeReportTab, setActiveReportTab] = useState('daily'); // 'daily' | 'weekly'
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [toast, setToast] = useState(null);

  // Goal modal inputs
  const [waterGoalInput, setWaterGoalInput] = useState(2500);
  const [stepGoalInput, setStepGoalInput] = useState(8000);
  const [customCalorieInput, setCustomCalorieInput] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Load dashboard data for selected date
  const loadDashboard = useCallback(async (date) => {
    try {
      setLoading(true);
      const [dashRes, weightRes] = await Promise.all([
        getHealthDashboard(date),
        getWeightHistory(),
      ]);

      if (dashRes.data?.success) {
        setDashboardData(dashRes.data.data);
        const goals = dashRes.data.data.daily?.targets;
        if (goals) {
          setWaterGoalInput(goals.water_goal_ml || 2500);
          setStepGoalInput(goals.step_goal || 8000);
          setCustomCalorieInput(goals.custom_calorie_target || '');
        }
      }

      if (weightRes.data?.success) {
        setWeightHistory(weightRes.data.data || []);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load health dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(selectedDate);
  }, [selectedDate, loadDashboard]);

  // Date Navigation
  const changeDateBy = (offset) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + offset);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  // 1. Goal Settings
  const handleSaveGoals = async (e) => {
    e.preventDefault();
    try {
      await updateHealthGoals({
        water_goal_ml: Number(waterGoalInput),
        step_goal: Number(stepGoalInput),
        custom_calorie_target: customCalorieInput ? Number(customCalorieInput) : null,
      });
      setShowGoalModal(false);
      showToast('Health goals updated successfully.');
      loadDashboard(selectedDate);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update goals.', 'error');
    }
  };

  // 2. Meal Status Update
  const handleUpdateMeal = async (meal, newStatus) => {
    try {
      if (meal.consumption_id) {
        await updateMealStatus(meal.consumption_id, { consumption_status: newStatus });
      } else {
        await logMealConsumption({
          meal_plan_item_id: meal.meal_plan_item_id,
          recipe_id: meal.recipe_id,
          consumed_date: selectedDate,
          consumption_status: newStatus,
          meal_type: meal.meal_type,
        });
      }
      showToast(`Meal marked as ${newStatus}.`);
      loadDashboard(selectedDate);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update meal.', 'error');
    }
  };

  // 3. Water Intake
  const handleAddWater = async (amount) => {
    try {
      await logWaterIntake({ quantity_ml: amount, recorded_date: selectedDate });
      showToast(`Logged ${amount} ml of water.`);
      loadDashboard(selectedDate);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to log water.', 'error');
    }
  };

  const handleDeleteWater = async (id) => {
    try {
      await deleteWaterIntake(id);
      showToast('Water entry removed.');
      loadDashboard(selectedDate);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete entry.', 'error');
    }
  };

  // 4. Daily Steps
  const handleSaveSteps = async (count) => {
    try {
      await logDailySteps({ step_count: count, recorded_date: selectedDate });
      showToast('Daily step count saved.');
      loadDashboard(selectedDate);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save steps.', 'error');
    }
  };

  // 5. Weight Tracking
  const handleLogWeight = async (weight, notes) => {
    try {
      await logWeight({ weight, recorded_date: selectedDate, notes });
      showToast('Weight recorded successfully.');
      loadDashboard(selectedDate);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to log weight.', 'error');
    }
  };

  const handleDeleteWeight = async (id) => {
    try {
      await deleteWeight(id);
      showToast('Weight entry deleted.');
      loadDashboard(selectedDate);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete weight entry.', 'error');
    }
  };

  const daily = dashboardData?.daily;
  const weekly = dashboardData?.weekly;
  const insights = dashboardData?.insights || [];

  return (
    <div className="health-page">
      <div className="health-container">
        {/* Navigation Breadcrumbs & Date Selector */}
        <div className="health-top-bar">
          <Link to="/dashboard" style={{ textDecoration: 'none', color: '#2E7D32', fontWeight: 600, fontSize: '0.92rem' }}>
            ← Back to Dashboard
          </Link>

          <div className="health-date-selector">
            <button className="btn-date-nav" onClick={() => changeDateBy(-1)}>‹ Prev</button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            <button className="btn-date-nav" onClick={() => changeDateBy(1)}>Next ›</button>
            <button
              className="btn-date-nav"
              style={{ background: '#2E7D32', color: '#fff' }}
              onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
            >
              Today
            </button>
          </div>
        </div>

        {/* Hero Section */}
        <div className="health-hero">
          <div className="health-hero-content">
            <h1>Personalized Health Dashboard</h1>
            <p>
              Monitor your actual daily calorie and nutrient intake, hydration, daily steps, and weight trends. All nutritional figures reflect meals marked as consumed.
            </p>
          </div>
          <div className="health-hero-actions">
            <button className="btn-goal-settings" onClick={() => setShowGoalModal(true)}>
              ⚙️ Configure Goals
            </button>
          </div>
        </div>

        {/* Top Consolidated Progress Indicators */}
        <HealthProgress dailyData={daily} weightHistory={weightHistory} />

        {/* Health Insights */}
        <HealthInsights insights={insights} />

        {/* Daily Nutrition & Meals Section */}
        <NutritionSummary
          dailyData={daily}
          onUpdateMealStatus={handleUpdateMeal}
        />

        {/* Water & Step Tracking Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
          <WaterTracker
            waterData={{ total_water_ml: daily?.consumed?.water_ml, entries: daily?.water_entries }}
            targetGoal={daily?.targets?.water_goal_ml || 2500}
            onAddWater={handleAddWater}
            onDeleteWater={handleDeleteWater}
          />

          <StepTracker
            currentSteps={daily?.consumed?.steps || 0}
            stepGoal={daily?.targets?.step_goal || 8000}
            onSaveSteps={handleSaveSteps}
          />
        </div>

        {/* Weight Tracking */}
        <WeightTracker
          weightHistory={weightHistory}
          onLogWeight={handleLogWeight}
          onDeleteWeight={handleDeleteWeight}
        />

        {/* Reports & Charts Section */}
        <div style={{ marginBottom: 16, display: 'flex', gap: 10 }}>
          <button
            className={`btn-report-tab ${activeReportTab === 'daily' ? 'active' : ''}`}
            onClick={() => setActiveReportTab('daily')}
          >
            📋 Daily Report
          </button>
          <button
            className={`btn-report-tab ${activeReportTab === 'weekly' ? 'active' : ''}`}
            onClick={() => setActiveReportTab('weekly')}
          >
            📅 7-Day Weekly Summary
          </button>
        </div>

        {activeReportTab === 'daily' ? (
          <DailyHealthReport dailyData={daily} />
        ) : (
          <WeeklyHealthReport weeklyData={weekly} />
        )}

        {/* Visual Charts */}
        <HealthCharts breakdown={weekly?.daily_breakdown || []} />
      </div>

      {/* Goal Settings Modal */}
      {showGoalModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowGoalModal(false); }}>
          <div className="modal-dialog">
            <h2 style={{ margin: '0 0 16px', fontSize: '1.2rem', color: '#2E7D32' }}>
              ⚙️ Configure Health &amp; Activity Goals
            </h2>
            <form onSubmit={handleSaveGoals}>
              <div className="form-group">
                <label>Daily Hydration Goal (ml)</label>
                <input
                  type="number"
                  className="form-control"
                  value={waterGoalInput}
                  onChange={(e) => setWaterGoalInput(e.target.value)}
                  min="500"
                  max="10000"
                  step="100"
                  required
                />
              </div>

              <div className="form-group">
                <label>Daily Step Goal</label>
                <input
                  type="number"
                  className="form-control"
                  value={stepGoalInput}
                  onChange={(e) => setStepGoalInput(e.target.value)}
                  min="1000"
                  max="50000"
                  step="500"
                  required
                />
              </div>

              <div className="form-group">
                <label>Custom Calorie Target (kcal, optional)</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="Leave empty to use profile estimate"
                  value={customCalorieInput}
                  onChange={(e) => setCustomCalorieInput(e.target.value)}
                  min="1000"
                  max="6000"
                />
                <span style={{ fontSize: '0.78rem', color: '#718096' }}>
                  Default is estimated automatically using your age, weight, height &amp; activity level.
                </span>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-date-nav"
                  onClick={() => setShowGoalModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-meal-status btn-mark-eaten"
                  style={{ padding: '8px 18px' }}
                >
                  Save Goals
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
