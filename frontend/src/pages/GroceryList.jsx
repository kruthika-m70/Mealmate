/**
 * GroceryList.jsx
 * Day 6 – Smart Grocery List Management System & Shopping App Integration
 *
 * Full-featured master page:
 * 1. Automatic grocery list generation from daily/weekly meal plans.
 * 2. 9-department automated categorization.
 * 3. Interactive checklist with real-time completion percentage.
 * 4. Quantity and unit editing without mutating recipe or meal plan data.
 * 5. Add custom grocery items.
 * 6. Quick delivery shopping apps redirection for India (Blinkit, Zepto, Swiggy Instamart, BigBasket).
 * 7. Copy formatted shopping list to clipboard.
 * 8. MySQL persistence with load & delete saved lists.
 */
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getSavedPlans } from '../services/mealPlanService';
import {
  generateGroceryList,
  saveGroceryList,
  getUserGroceryLists,
  getGroceryListById,
  updateListItem,
  addCustomItem,
  deleteListItem,
  deleteGroceryList,
  ORDERED_CATEGORIES,
} from '../services/groceryService';

import GrocerySummary from '../components/grocery/GrocerySummary';
import ShoppingProgress from '../components/grocery/ShoppingProgress';
import ShoppingAppLinks from '../components/grocery/ShoppingAppLinks';
import GroceryCategory from '../components/grocery/GroceryCategory';
import '../styles/groceryList.css';

const GroceryList = () => {
  const [searchParams] = useSearchParams();
  const preselectedPlanId = searchParams.get('planId');

  // Meal plans state
  const [savedPlans, setSavedPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState(preselectedPlanId || '');
  const [loadingPlans, setLoadingPlans] = useState(true);

  // Active grocery list state
  const [activeListId, setActiveListId] = useState(null);
  const [listName, setListName] = useState('My Smart Grocery List');
  const [planDetails, setPlanDetails] = useState(null);
  const [items, setItems] = useState([]);
  const [isSaved, setIsSaved] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Custom item inputs
  const [customName, setCustomName] = useState('');
  const [customQty, setCustomQty] = useState('');
  const [customUnit, setCustomUnit] = useState('');
  const [customCat, setCustomCat] = useState('Vegetables');

  // User's saved grocery lists history
  const [savedLists, setSavedLists] = useState([]);
  const [loadingSavedLists, setLoadingSavedLists] = useState(false);

  // ── 1. Fetch user's saved meal plans & past grocery lists ───────────────
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoadingPlans(true);
        const [plansRes, listsRes] = await Promise.allSettled([
          getSavedPlans(),
          getUserGroceryLists(),
        ]);

        if (plansRes.status === 'fulfilled' && plansRes.value.data) {
          setSavedPlans(plansRes.value.data);
          // If query param is set, or if plans exist, pick one
          if (preselectedPlanId) {
            setSelectedPlanId(preselectedPlanId);
            handleGenerateFromPlan(Number(preselectedPlanId));
          } else if (plansRes.value.data.length > 0) {
            setSelectedPlanId(String(plansRes.value.data[0].id));
          }
        }

        if (listsRes.status === 'fulfilled' && listsRes.value.data) {
          setSavedLists(listsRes.value.data);
        }
      } catch (err) {
        console.error('Failed to load initial plans or lists:', err);
      } finally {
        setLoadingPlans(false);
      }
    };

    fetchInitialData();
  }, []);

  // ── 2. Generate Grocery List from Meal Plan ─────────────────────────────
  const handleGenerateFromPlan = async (planIdToUse = null) => {
    const id = planIdToUse || Number(selectedPlanId);
    if (!id) {
      setMessage({ text: 'Please select a saved meal plan first.', type: 'error' });
      return;
    }

    try {
      setIsGenerating(true);
      setMessage({ text: '', type: '' });
      const res = await generateGroceryList(id);

      if (res.success && res.data) {
        const data = res.data;
        setListName(data.list_name || 'My Smart Grocery List');
        setPlanDetails({
          id: data.meal_plan_id,
          name: data.list_name,
          planType: data.plan_type,
        });
        setItems(data.items || []);
        setActiveListId(null); // Fresh preview, not yet saved
        setIsSaved(false);

        setMessage({
          text: `Generated grocery list with ${data.total_items} items combined across your meal plan recipes!`,
          type: 'success',
        });
      }
    } catch (err) {
      console.error('Error generating grocery list:', err);
      setMessage({
        text: err.response?.data?.message || 'Failed to generate grocery list from meal plan.',
        type: 'error',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // ── 3. Save Grocery List to Database ────────────────────────────────────
  const handleSaveList = async () => {
    if (items.length === 0) {
      setMessage({ text: 'No items in the grocery list to save.', type: 'error' });
      return;
    }

    try {
      setIsSaving(true);
      const res = await saveGroceryList({
        meal_plan_id: planDetails?.id || (selectedPlanId ? Number(selectedPlanId) : null),
        list_name: listName,
        items,
      });

      if (res.success && res.data) {
        setActiveListId(res.data.id);
        setIsSaved(true);
        // Refresh saved lists
        const listsRes = await getUserGroceryLists();
        if (listsRes.success && listsRes.data) {
          setSavedLists(listsRes.data);
        }
        setMessage({
          text: '✓ Grocery list successfully saved to your MealMate account!',
          type: 'success',
        });
      }
    } catch (err) {
      console.error('Error saving grocery list:', err);
      setMessage({
        text: err.response?.data?.message || 'Failed to save grocery list.',
        type: 'error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // ── 4. Load a Previously Saved Grocery List ─────────────────────────────
  const handleLoadSavedList = async (listId) => {
    try {
      setMessage({ text: '', type: '' });
      const res = await getGroceryListById(listId);
      if (res.success && res.data) {
        const data = res.data;
        setActiveListId(data.id);
        setListName(data.list_name);
        setPlanDetails(
          data.meal_plan_id
            ? { id: data.meal_plan_id, name: data.list_name, planType: data.plan_type }
            : null
        );
        setItems(data.items || []);
        setIsSaved(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setMessage({
          text: `Loaded saved list: "${data.list_name}" (${data.purchased_items}/${data.total_items} items purchased)`,
          type: 'success',
        });
      }
    } catch (err) {
      console.error('Failed to load grocery list:', err);
      setMessage({
        text: 'Failed to load the selected grocery list.',
        type: 'error',
      });
    }
  };

  // ── 5. Delete an Entire Saved Grocery List ──────────────────────────────
  const handleDeleteSavedList = async (listId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this grocery list?')) return;

    try {
      const res = await deleteGroceryList(listId);
      if (res.success) {
        setSavedLists((prev) => prev.filter((l) => l.id !== listId));
        if (activeListId === listId) {
          setActiveListId(null);
          setIsSaved(false);
        }
        setMessage({ text: 'Grocery list deleted.', type: 'info' });
      }
    } catch (err) {
      console.error('Failed to delete grocery list:', err);
      setMessage({ text: 'Could not delete grocery list.', type: 'error' });
    }
  };

  // ── 6. Toggle Purchased Checkbox ────────────────────────────────────────
  const handleTogglePurchased = async (item) => {
    const updatedStatus = !Boolean(item.is_purchased);

    // Optimistic local update
    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id || (!i.id && i.ingredient_name === item.ingredient_name)
          ? { ...i, is_purchased: updatedStatus }
          : i
      )
    );

    // If persisted in DB, sync with backend
    if (activeListId && item.id) {
      try {
        await updateListItem(activeListId, item.id, { is_purchased: updatedStatus });
      } catch (err) {
        console.error('Error syncing purchase status:', err);
        // Rollback
        setItems((prev) =>
          prev.map((i) => (i.id === item.id ? { ...i, is_purchased: !updatedStatus } : i))
        );
      }
    }
  };

  // ── 7. Update Item Quantity & Unit ──────────────────────────────────────
  const handleUpdateItem = async (item, { quantity, unit }) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id || (!i.id && i.ingredient_name === item.ingredient_name)
          ? { ...i, quantity, unit }
          : i
      )
    );

    if (activeListId && item.id) {
      try {
        await updateListItem(activeListId, item.id, { quantity, unit });
      } catch (err) {
        console.error('Error syncing quantity update:', err);
      }
    }
  };

  // ── 8. Delete an Item ───────────────────────────────────────────────────
  const handleDeleteItem = async (item) => {
    setItems((prev) =>
      prev.filter((i) =>
        item.id ? i.id !== item.id : i.ingredient_name !== item.ingredient_name
      )
    );

    if (activeListId && item.id) {
      try {
        await deleteListItem(activeListId, item.id);
      } catch (err) {
        console.error('Error deleting item from list:', err);
      }
    }
  };

  // ── 9. Add Custom Item ──────────────────────────────────────────────────
  const handleAddCustomItem = async (e) => {
    e.preventDefault();
    if (!customName.trim()) return;

    const newItemData = {
      ingredient_name: customName.trim(),
      quantity: customQty.trim() || '1',
      unit: customUnit.trim() || '',
      category: customCat,
      is_purchased: false,
    };

    if (activeListId) {
      try {
        const res = await addCustomItem(activeListId, newItemData);
        if (res.success && res.data) {
          setItems((prev) => [...prev, res.data]);
        }
      } catch (err) {
        console.error('Failed to add custom item:', err);
      }
    } else {
      setItems((prev) => [...prev, { ...newItemData, id: `local-${Date.now()}` }]);
    }

    setCustomName('');
    setCustomQty('');
    setCustomUnit('');
  };

  // ── Group Items by Category ─────────────────────────────────────────────
  const groupedCategories = useMemo(() => {
    const groups = {};
    ORDERED_CATEGORIES.forEach((cat) => {
      groups[cat] = [];
    });

    items.forEach((item) => {
      const cat = item.category || 'Other Items';
      if (!groups[cat]) {
        groups[cat] = [];
      }
      groups[cat].push(item);
    });

    return groups;
  }, [items]);

  const totalItemsCount = items.length;
  const purchasedItemsCount = items.filter((i) => Boolean(i.is_purchased)).length;
  const activeCategoriesCount = Object.values(groupedCategories).filter((list) => list.length > 0).length;

  return (
    <div className="grocery-page-wrapper">
      <div className="grocery-container">
        {/* Navigation Bar */}
        <div className="grocery-header-bar">
          <Link to="/dashboard" className="grocery-back-link">
            ← Back to Dashboard
          </Link>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link to="/food-budget" className="grocery-back-link">
              💰 Food Budget
            </Link>
            <Link to="/meal-planner" className="grocery-back-link">
              📅 Meal Planner
            </Link>
            <Link to="/cooking-assistant" className="grocery-back-link">
              👨‍🍳 Cooking Assistant
            </Link>
          </div>
        </div>

        {/* Global Notifications */}
        {message.text && (
          <div
            style={{
              padding: '0.85rem 1.25rem',
              borderRadius: '8px',
              fontSize: '0.92rem',
              fontWeight: 600,
              backgroundColor:
                message.type === 'error'
                  ? '#FEE2E2'
                  : message.type === 'success'
                  ? '#DCFCE7'
                  : '#E0F2FE',
              color:
                message.type === 'error'
                  ? '#991B1B'
                  : message.type === 'success'
                  ? '#166534'
                  : '#075985',
              border: `1px solid ${
                message.type === 'error'
                  ? '#FCA5A5'
                  : message.type === 'success'
                  ? '#86EFAC'
                  : '#7DD3FC'
              }`,
            }}
          >
            {message.text}
          </div>
        )}

        {/* Hero Summary Card */}
        <GrocerySummary
          listName={listName}
          planName={planDetails?.name}
          planType={planDetails?.planType}
          totalItems={totalItemsCount}
          categoryCount={activeCategoriesCount}
          isSaved={isSaved}
          isSaving={isSaving}
          onSaveList={handleSaveList}
          onListNameChange={setListName}
        />

        {/* Meal Plan Selector Card */}
        <div className="grocery-plan-selector-card">
          <div className="selector-header">
            <div className="selector-title">
              <span>⚡</span> Automatic Grocery List Generation
            </div>
            <span style={{ fontSize: '0.85rem', color: '#64748B' }}>
              Select any saved meal plan to extract and combine all recipe ingredients
            </span>
          </div>

          <div className="selector-row">
            <select
              className="plan-select-input"
              value={selectedPlanId}
              onChange={(e) => setSelectedPlanId(e.target.value)}
              disabled={loadingPlans || savedPlans.length === 0}
            >
              {savedPlans.length === 0 ? (
                <option value="">No saved meal plans found (Create one in Meal Planner)</option>
              ) : (
                savedPlans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.plan_name || `${plan.plan_type} Plan`} ({plan.start_date || 'Current'})
                  </option>
                ))
              )}
            </select>

            <button
              type="button"
              className="btn-generate-grocery"
              onClick={() => handleGenerateFromPlan()}
              disabled={isGenerating || !selectedPlanId}
            >
              {isGenerating ? 'Generating...' : '✨ Generate Grocery List'}
            </button>
          </div>
        </div>

        {/* Shopping Checklist Progress */}
        <ShoppingProgress total={totalItemsCount} purchased={purchasedItemsCount} />

        {/* Shopping Apps Redirection (Blinkit, Zepto, Swiggy Instamart, BigBasket) */}
        <ShoppingAppLinks listName={listName} items={items} />

        {/* Category-wise Ingredients Checklist */}
        <div className="grocery-main-layout">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1E293B', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>🗂️</span> Grocery Items by Department
            </h2>
            <span style={{ fontSize: '0.86rem', color: '#64748B' }}>
              {totalItemsCount} items across {activeCategoriesCount} categories
            </span>
          </div>

          {items.length === 0 ? (
            <div
              style={{
                background: '#ffffff',
                border: '1.5px dashed #CBD5E1',
                borderRadius: '12px',
                padding: '3rem 2rem',
                textAlign: 'center',
                color: '#64748B',
              }}
            >
              <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}>🛒</span>
              <h3 style={{ fontSize: '1.2rem', color: '#1E293B', marginBottom: '0.3rem' }}>
                Your grocery list is empty
              </h3>
              <p style={{ maxWidth: '480px', margin: '0 auto 1.25rem', fontSize: '0.92rem' }}>
                Choose a saved meal plan above and click "Generate Grocery List", or use the form below to add custom items.
              </p>
              <Link to="/meal-planner" className="btn-generate-grocery" style={{ textDecoration: 'none' }}>
                📅 Go to Meal Planner
              </Link>
            </div>
          ) : (
            ORDERED_CATEGORIES.map((category) => {
              const categoryItems = groupedCategories[category] || [];
              if (categoryItems.length === 0) return null;

              return (
                <GroceryCategory
                  key={category}
                  category={category}
                  items={categoryItems}
                  onTogglePurchased={handleTogglePurchased}
                  onUpdateItem={handleUpdateItem}
                  onDeleteItem={handleDeleteItem}
                />
              );
            })
          )}

          {/* Add Custom Grocery Item Card */}
          <div className="add-custom-card">
            <div className="add-custom-header">
              <span>➕</span> Add Custom Grocery Item
            </div>
            <form className="add-custom-row" onSubmit={handleAddCustomItem}>
              <input
                type="text"
                className="custom-input"
                placeholder="Item name (e.g. Greek Yogurt, Chia Seeds)"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                required
              />
              <input
                type="text"
                className="custom-input"
                style={{ maxWidth: '100px' }}
                placeholder="Qty (2, 500)"
                value={customQty}
                onChange={(e) => setCustomQty(e.target.value)}
              />
              <input
                type="text"
                className="custom-input"
                style={{ maxWidth: '110px' }}
                placeholder="Unit (g, ml, pack)"
                value={customUnit}
                onChange={(e) => setCustomUnit(e.target.value)}
              />
              <select
                className="custom-select"
                value={customCat}
                onChange={(e) => setCustomCat(e.target.value)}
              >
                {ORDERED_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn-add-custom">
                Add to List
              </button>
            </form>
          </div>
        </div>

        {/* Saved Grocery Lists History Section */}
        {savedLists.length > 0 && (
          <div className="saved-lists-section">
            <div className="saved-lists-header">
              <span>🗄️</span> Your Saved Grocery Lists ({savedLists.length})
            </div>
            <div className="saved-lists-grid">
              {savedLists.map((list) => {
                const isCurrent = activeListId === list.id;
                const pct = list.total_items > 0 ? Math.round((list.purchased_items / list.total_items) * 100) : 0;
                return (
                  <div
                    key={list.id}
                    className="saved-list-card"
                    style={{
                      borderLeft: isCurrent ? '4px solid #2E7D32' : undefined,
                    }}
                  >
                    <div className="saved-list-title">
                      {isCurrent ? '⭐ ' : ''}{list.list_name}
                    </div>
                    <div className="saved-list-meta">
                      <span>{list.purchased_items || 0} / {list.total_items || 0} items ({pct}%)</span>
                      <span>{new Date(list.created_at).toLocaleDateString()}</span>
                    </div>

                    <div className="saved-list-actions">
                      <button
                        type="button"
                        className="btn-load-list"
                        onClick={() => handleLoadSavedList(list.id)}
                      >
                        {isCurrent ? 'Currently Loaded' : 'Open List'}
                      </button>
                      <button
                        type="button"
                        className="btn-del-list"
                        onClick={(e) => handleDeleteSavedList(list.id, e)}
                        title="Delete list"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GroceryList;
