/**
 * MealMate – Day 10: Advanced Nutrition Management Page
 * Consolidated Master Dashboard for tracking food intake, macronutrients,
 * micronutrients, meal analysis, balance observations, and personalized suggestions.
 */
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import NutritionSummary from '../components/nutrition/NutritionSummary';
import MacroNutrientTracker from '../components/nutrition/MacroNutrientTracker';
import MicroNutrientTracker from '../components/nutrition/MicroNutrientTracker';
import FoodConsumptionForm from '../components/nutrition/FoodConsumptionForm';
import MealNutritionAnalysis from '../components/nutrition/MealNutritionAnalysis';
import NutritionBalance from '../components/nutrition/NutritionBalance';
import WeeklyNutritionReport from '../components/nutrition/WeeklyNutritionReport';
import NutritionSuggestions from '../components/nutrition/NutritionSuggestions';
import NutritionGoals from '../components/nutrition/NutritionGoals';

import {
  getNutritionGoals,
  updateNutritionGoals,
  getDailyNutritionSummary,
  getMealWiseAnalysis,
  getNutritionBalanceAnalysis,
  getNutritionSuggestions,
  getWeeklyNutritionReport,
  logFoodConsumption,
  deleteFoodConsumption,
} from '../services/nutritionService';

import '../styles/nutritionManagement.css';

export default function NutritionManagement() {
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState('daily'); // 'daily' | 'weekly'
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Data states
  const [goalsData, setGoalsData] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [mealAnalysisData, setMealAnalysisData] = useState(null);
  const [balanceData, setBalanceData] = useState(null);
  const [suggestionsData, setSuggestionsData] = useState(null);
  const [weeklyReportData, setWeeklyReportData] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadAllData = useCallback(async (date) => {
    try {
      setLoading(true);
      const [
        goalsRes,
        summaryRes,
        mealRes,
        balanceRes,
        sugRes,
        weeklyRes,
      ] = await Promise.all([
        getNutritionGoals(),
        getDailyNutritionSummary(date),
        getMealWiseAnalysis(date),
        getNutritionBalanceAnalysis(date),
        getNutritionSuggestions(date),
        getWeeklyNutritionReport(date),
      ]);

      if (goalsRes.data?.success) setGoalsData(goalsRes.data.data);
      if (summaryRes.data?.success) setSummaryData(summaryRes.data.data);
      if (mealRes.data?.success) setMealAnalysisData(mealRes.data.data);
      if (balanceRes.data?.success) setBalanceData(balanceRes.data.data);
      if (sugRes.data?.success) setSuggestionsData(sugRes.data.data);
      if (weeklyRes.data?.success) setWeeklyReportData(weeklyRes.data.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load nutrition data.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllData(selectedDate);
  }, [selectedDate, loadAllData]);

  // Date Navigation
  const changeDateBy = (offset) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + offset);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  // 1. Save Custom Targets
  const handleSaveGoals = async (goalsPayload) => {
    try {
      await updateNutritionGoals(goalsPayload);
      setShowGoalModal(false);
      showToast('Nutrition goals updated successfully.');
      loadAllData(selectedDate);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update nutrition goals.', 'error');
    }
  };

  // 2. Log Food Consumption
  const handleLogConsumption = async (payload) => {
    try {
      await logFoodConsumption(payload);
      showToast('Food consumption recorded.');
      loadAllData(selectedDate);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to log food consumption.', 'error');
    }
  };

  // 3. Delete Food Consumption
  const handleDeleteConsumption = async (id) => {
    try {
      await deleteFoodConsumption(id);
      showToast('Food item removed.');
      loadAllData(selectedDate);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete item.', 'error');
    }
  };

  return (
    <div className="nutrition-page">
      <div className="nutrition-container">
        {/* Navigation Breadcrumb & Date Selector */}
        <div className="nutrition-top-bar">
          <Link to="/dashboard" style={{ textDecoration: 'none', color: '#2E7D32', fontWeight: 600, fontSize: '0.92rem' }}>
            ← Back to Dashboard
          </Link>

          <div className="nutrition-date-picker">
            <button className="btn-nav-date" onClick={() => changeDateBy(-1)}>‹ Prev</button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            <button className="btn-nav-date" onClick={() => changeDateBy(1)}>Next ›</button>
            <button
              className="btn-nav-date"
              style={{ background: '#2E7D32', color: '#fff' }}
              onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
            >
              Today
            </button>
          </div>
        </div>

        {/* Hero Section */}
        <div className="nutrition-hero">
          <div className="nutrition-hero-content">
            <h1>Advanced Nutrition Management</h1>
            <p>
              Understand your daily macro and micronutrient intake, analyze meal-wise energy distribution, and monitor your progress against personalized targets.
            </p>
          </div>
          <div className="nutrition-hero-actions">
            <button className="btn-nutrition-goals" onClick={() => setShowGoalModal(true)}>
              ⚙️ Configure Targets
            </button>
          </div>
        </div>

        {/* Tab Switcher: Daily Nutrition vs Weekly Report */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          <button
            className="btn-nav-date"
            style={{
              background: activeTab === 'daily' ? '#2E7D32' : '#fff',
              color: activeTab === 'daily' ? '#fff' : '#2E7D32',
              borderColor: '#2E7D32',
              padding: '8px 18px',
            }}
            onClick={() => setActiveTab('daily')}
          >
            📊 Daily Nutrition Dashboard
          </button>
          <button
            className="btn-nav-date"
            style={{
              background: activeTab === 'weekly' ? '#2E7D32' : '#fff',
              color: activeTab === 'weekly' ? '#fff' : '#2E7D32',
              borderColor: '#2E7D32',
              padding: '8px 18px',
            }}
            onClick={() => setActiveTab('weekly')}
          >
            📅 7-Day Nutrition Report
          </button>
        </div>

        {activeTab === 'daily' ? (
          <>
            {/* 1. Macronutrient Summary Cards (Calories, Protein, Carbs, Fat, Fiber) */}
            <NutritionSummary summaryData={summaryData} />

            {/* 2. Macronutrient Energy Distribution Bar */}
            <MacroNutrientTracker macros={summaryData?.macros} />

            {/* 3. Record Food Consumption Form */}
            <FoodConsumptionForm
              selectedDate={selectedDate}
              onLogSuccess={handleLogConsumption}
            />

            {/* 4. Meal-Wise Nutritional Breakdown */}
            <MealNutritionAnalysis
              mealAnalysisData={mealAnalysisData}
              onDeleteItem={handleDeleteConsumption}
            />

            {/* 5. Detailed Micronutrients Grid */}
            <MicroNutrientTracker micronutrients={summaryData?.micronutrients} />

            {/* 6. Nutrition Balance Observations */}
            <NutritionBalance balanceData={balanceData} />

            {/* 7. Personalized Recipe Suggestions */}
            <NutritionSuggestions suggestionsData={suggestionsData} />
          </>
        ) : (
          /* Weekly Report View */
          <WeeklyNutritionReport weeklyReportData={weeklyReportData} />
        )}
      </div>

      {/* Goal Configuration Modal */}
      {showGoalModal && (
        <NutritionGoals
          targetData={goalsData}
          onSaveGoals={handleSaveGoals}
          onClose={() => setShowGoalModal(false)}
        />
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
