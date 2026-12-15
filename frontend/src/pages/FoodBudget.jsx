/**
 * FoodBudget.jsx
 * Day 7 – Smart Food Budget Management Master Page
 *
 * Full-featured interactive portal:
 * 1. Set Daily, Weekly, and Monthly food budgets in ₹ (INR)
 * 2. Grocery Cost Management integrated with Day 6 Grocery Lists
 * 3. Actual Expense Tracking & shopping trip history
 * 4. Budget Monitoring with visual threshold progress (<75%, 75-89%, 90-99%, 100%+)
 * 5. Spending trends & category-wise expense breakdown
 * 6. Meal cost estimation for daily/weekly meal plans
 * 7. Smart budget alerts & health-aligned cost-saving suggestions
 */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  saveBudget,
  getUserBudgets,
  getBudgetSummary,
  getSpendingTrends,
  getCategoryExpenseSummary,
  getBudgetAlerts,
  recordExpense,
  getUserExpenses,
  deleteExpense,
} from '../services/budgetService';
import { getUserGroceryLists } from '../services/groceryService';
import { getSavedPlans } from '../services/mealPlanService';

import BudgetSummary from '../components/budget/BudgetSummary';
import BudgetProgress from '../components/budget/BudgetProgress';
import BudgetForm from '../components/budget/BudgetForm';
import ExpenseTracker from '../components/budget/ExpenseTracker';
import BudgetCharts from '../components/budget/BudgetCharts';
import BudgetAlerts from '../components/budget/BudgetAlerts';
import LoadingIndicator from '../components/LoadingIndicator';
import '../styles/foodBudget.css';

const FoodBudget = () => {
  const [activePeriod, setActivePeriod] = useState('monthly');
  const [loading, setLoading] = useState(true);
  const [isSavingBudget, setIsSavingBudget] = useState(false);
  const [isRecordingExpense, setIsRecordingExpense] = useState(false);
  const [notification, setNotification] = useState({ text: '', type: '' });

  // Data states
  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState({});
  const [expenses, setExpenses] = useState([]);
  const [trends, setTrends] = useState({ weekly: [], monthly: [] });
  const [categories, setCategories] = useState([]);
  const [alertsData, setAlertsData] = useState({ alerts: [], suggestions: [] });
  const [groceryLists, setGroceryLists] = useState([]);
  const [mealPlans, setMealPlans] = useState([]);

  // Fetch all initial dashboard data
  useEffect(() => {
    loadAllData(activePeriod);
  }, [activePeriod]);

  const loadAllData = async (periodToUse) => {
    try {
      setLoading(true);
      const [
        budgetsRes,
        summaryRes,
        expensesRes,
        trendsRes,
        catRes,
        alertsRes,
        groceryRes,
        mealPlansRes,
      ] = await Promise.allSettled([
        getUserBudgets(),
        getBudgetSummary(periodToUse),
        getUserExpenses({ limit: 20 }),
        getSpendingTrends(),
        getCategoryExpenseSummary(periodToUse),
        getBudgetAlerts(periodToUse),
        getUserGroceryLists(),
        getSavedPlans(),
      ]);

      if (budgetsRes.status === 'fulfilled' && budgetsRes.value.data) {
        setBudgets(budgetsRes.value.data);
      }
      if (summaryRes.status === 'fulfilled' && summaryRes.value.data) {
        setSummary(summaryRes.value.data);
      }
      if (expensesRes.status === 'fulfilled' && expensesRes.value.data?.expenses) {
        setExpenses(expensesRes.value.data.expenses);
      }
      if (trendsRes.status === 'fulfilled' && trendsRes.value.data) {
        setTrends(trendsRes.value.data);
      }
      if (catRes.status === 'fulfilled' && catRes.value.data?.categories) {
        setCategories(catRes.value.data.categories);
      }
      if (alertsRes.status === 'fulfilled' && alertsRes.value.data) {
        setAlertsData(alertsRes.value.data);
      }
      if (groceryRes.status === 'fulfilled' && groceryRes.value.data) {
        setGroceryLists(groceryRes.value.data);
      }
      if (mealPlansRes.status === 'fulfilled' && mealPlansRes.value.data) {
        setMealPlans(mealPlansRes.value.data);
      }
    } catch (err) {
      console.error('Error loading budget dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  // 1. Handle Save Budget
  const handleSaveBudget = async (budgetData) => {
    try {
      setIsSavingBudget(true);
      setNotification({ text: '', type: '' });
      const res = await saveBudget(budgetData);

      if (res.success) {
        setNotification({
          text: `✓ ${budgetData.budget_period.toUpperCase()} budget of ₹${budgetData.budget_amount.toLocaleString('en-IN')} saved successfully!`,
          type: 'success',
        });
        await loadAllData(activePeriod);
      }
    } catch (err) {
      console.error('Failed to save budget:', err);
      setNotification({
        text: err.response?.data?.message || 'Could not save budget. Ensure positive amount.',
        type: 'error',
      });
    } finally {
      setIsSavingBudget(false);
    }
  };

  // 2. Handle Record Actual Expense
  const handleRecordExpense = async (expenseData) => {
    try {
      setIsRecordingExpense(true);
      setNotification({ text: '', type: '' });
      const res = await recordExpense(expenseData);

      if (res.success) {
        setNotification({
          text: `✓ Recorded expense of ₹${Number(expenseData.total_amount).toFixed(2)} successfully!`,
          type: 'success',
        });
        await loadAllData(activePeriod);
      }
    } catch (err) {
      console.error('Failed to record expense:', err);
      setNotification({
        text: err.response?.data?.message || 'Could not record expense.',
        type: 'error',
      });
    } finally {
      setIsRecordingExpense(false);
    }
  };

  // 3. Handle Delete Expense
  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm('Are you sure you want to delete this expense record?')) return;
    try {
      const res = await deleteExpense(expenseId);
      if (res.success) {
        setNotification({ text: 'Expense record deleted.', type: 'info' });
        await loadAllData(activePeriod);
      }
    } catch (err) {
      console.error('Failed to delete expense:', err);
    }
  };

  return (
    <div className="budget-page-wrapper">
      <div className="budget-container">
        {/* Navigation Bar */}
        <div className="budget-header-bar">
          <Link to="/dashboard" className="budget-back-link">
            ← Back to Dashboard
          </Link>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link to="/grocery-list" className="budget-back-link">
              🛒 Grocery List
            </Link>
            <Link to="/meal-planner" className="budget-back-link">
              📅 Meal Planner
            </Link>
          </div>
        </div>

        {/* Global Notifications */}
        {notification.text && (
          <div
            style={{
              padding: '0.85rem 1.25rem',
              borderRadius: '8px',
              fontSize: '0.92rem',
              fontWeight: 600,
              backgroundColor:
                notification.type === 'error'
                  ? '#FEE2E2'
                  : notification.type === 'success'
                  ? '#DCFCE7'
                  : '#E0F2FE',
              color:
                notification.type === 'error'
                  ? '#991B1B'
                  : notification.type === 'success'
                  ? '#166534'
                  : '#0369A1',
              border: `1px solid ${
                notification.type === 'error'
                  ? '#FCA5A5'
                  : notification.type === 'success'
                  ? '#86EFAC'
                  : '#7DD3FC'
              }`,
            }}
          >
            {notification.text}
          </div>
        )}

        {/* Hero Card with Period Selector */}
        <div className="budget-hero-card">
          <div className="budget-hero-text">
            <h1>
              <span>💰</span> Smart Food Budget Management
            </h1>
            <p>
              Plan, estimate, and monitor your food expenses. Balance nutrition goals with your monthly grocery budget using verified ingredient calculations.
            </p>
          </div>

          <div className="period-tabs-wrapper">
            {['daily', 'weekly', 'monthly'].map((p) => (
              <button
                key={p}
                type="button"
                className={`period-tab-btn ${activePeriod === p ? 'active' : ''}`}
                onClick={() => setActivePeriod(p)}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingIndicator text="Loading Food Budget Dashboard..." />
        ) : (
          <>
            {/* 1. High-Level Summary Metrics */}
            <BudgetSummary summary={summary} />

            {/* 2. Budget Monitoring Progress Bar & Alert */}
            <BudgetProgress
              allocatedBudget={summary.allocated_budget || 0}
              actualSpent={summary.actual_spent || 0}
              utilizationPercentage={summary.utilization_percentage || 0}
              status={summary.status || 'safe'}
              warningMessage={summary.warning_message || ''}
              period={activePeriod}
            />

            {/* 3. Budget Configuration Form */}
            <BudgetForm
              activePeriod={activePeriod}
              currentBudgets={budgets}
              onSaveBudget={handleSaveBudget}
              isSaving={isSavingBudget}
            />

            {/* 4. Actual Grocery Expense Tracking (Module C) */}
            <ExpenseTracker
              expenses={expenses}
              onRecordExpense={handleRecordExpense}
              onDeleteExpense={handleDeleteExpense}
              isRecording={isRecordingExpense}
            />

            {/* 5. Expense Analytics & Spending Trends (Modules E & F) */}
            <BudgetCharts
              estimatedCost={summary.estimated_grocery_cost || 0}
              actualSpent={summary.actual_spent || 0}
              trends={trends}
              categories={categories}
            />

            {/* 6. Budget Alerts & Healthy Suggestions (Module G) */}
            <BudgetAlerts
              alerts={alertsData.alerts || []}
              suggestions={alertsData.suggestions || []}
              dietaryPreference={alertsData.dietary_preference || ''}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default FoodBudget;
