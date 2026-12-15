/**
 * AssistantCards.jsx
 * Renders rich, database-backed interactive UI cards inside Smart Assistant messages.
 */
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { confirmSaveMealPlan, confirmGroceryAction } from '../../services/smartAssistantService';

const BACKEND_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

const resolveImg = (url) => {
  if (!url) return '/images/recipes/breakfast/masala_oats.jpg';
  if (url.startsWith('http')) return url;
  return url.startsWith('/') ? url : `/${url}`;
};

export const AssistantCards = ({ cards }) => {
  const [planStatus, setPlanStatus] = useState({ state: 'idle', message: '' });
  const [groceryStatus, setGroceryStatus] = useState({ state: 'idle', message: '' });

  if (!cards || Object.keys(cards).length === 0) return null;

  const handleConfirmMealPlan = async (planPreview) => {
    setPlanStatus({ state: 'loading', message: '' });
    try {
      const res = await confirmSaveMealPlan({
        plan_type: planPreview.plan_type,
        plan_name: planPreview.plan_name,
        start_date: planPreview.start_date,
        end_date: planPreview.end_date,
        days: planPreview.days,
      });
      setPlanStatus({
        state: 'saved',
        message: res.message || 'Meal plan saved to your Meal Planner!',
      });
    } catch (err) {
      setPlanStatus({
        state: 'error',
        message: err.response?.data?.message || 'Failed to save meal plan. Please try again.',
      });
    }
  };

  const handleConfirmGrocery = async (groceryPreview) => {
    setGroceryStatus({ state: 'loading', message: '' });
    try {
      const res = await confirmGroceryAction({
        action: groceryPreview.action,
        meal_plan_id: groceryPreview.meal_plan_id,
        list_name: groceryPreview.list_name,
        list_id: groceryPreview.list_id,
        items: groceryPreview.items,
      });
      setGroceryStatus({
        state: 'saved',
        message: res.message || 'Grocery list saved successfully!',
      });
    } catch (err) {
      setGroceryStatus({
        state: 'error',
        message: err.response?.data?.message || 'Failed to update grocery list.',
      });
    }
  };

  return (
    <div className="assistant-cards-stack">
      {/* 0. Full Specific Recipe Detail Card (Specific Recipe Request) */}
      {cards.recipeDetail && (
        <div className="assistant-recipe-detail-card">
          <div className="ast-detail-top">
            <img
              src={resolveImg(cards.recipeDetail.image_url)}
              alt={cards.recipeDetail.name}
              className="ast-detail-img"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `${BACKEND_ORIGIN}/images/recipes/breakfast/masala_oats.jpg`;
              }}
            />
            <div className="ast-detail-head">
              <div className="assistant-recipe-badges">
                <span className="ast-badge ast-badge-cat">{cards.recipeDetail.category}</span>
                <span className="ast-badge ast-badge-diet">{cards.recipeDetail.dietary_type}</span>
                <span className={`ast-badge ${cards.recipeDetail.allergen_verification_status === 'Verified' ? 'ast-badge-match' : 'ast-badge-warn'}`}>
                  {cards.recipeDetail.allergen_verification_status || 'Unverified'}
                </span>
              </div>
              <h4 className="ast-detail-title">{cards.recipeDetail.name}</h4>
              <div className="assistant-recipe-meta">
                <span>⏱️ Prep: {cards.recipeDetail.preparation_time ? `${cards.recipeDetail.preparation_time} min` : 'Unavailable'}</span>
                <span>🍳 Cook: {cards.recipeDetail.cooking_time ? `${cards.recipeDetail.cooking_time} min` : 'Unavailable'}</span>
                <span>🍽️ Servings: {cards.recipeDetail.servings || 'Unavailable'}</span>
              </div>
            </div>
          </div>

          {Array.isArray(cards.recipeDetail.safetyWarnings) && cards.recipeDetail.safetyWarnings.length > 0 && (
            <div className="ast-detail-warning">
              ⚠️ {cards.recipeDetail.safetyWarnings.join(' ')}
            </div>
          )}

          <div className="assistant-macro-grid">
            <div className="ast-macro-box"><span>Calories</span><strong>{cards.recipeDetail.calories ?? 'Unavailable'} kcal</strong></div>
            <div className="ast-macro-box"><span>Protein</span><strong>{cards.recipeDetail.protein ?? 'Unavailable'} g</strong></div>
            <div className="ast-macro-box"><span>Carbs</span><strong>{cards.recipeDetail.carbohydrates ?? 'Unavailable'} g</strong></div>
            <div className="ast-macro-box"><span>Fat</span><strong>{cards.recipeDetail.fat ?? 'Unavailable'} g</strong></div>
            <div className="ast-macro-box"><span>Fiber</span><strong>{cards.recipeDetail.fiber ?? 'Unavailable'} g</strong></div>
          </div>

          {Array.isArray(cards.recipeDetail.ingredients) && cards.recipeDetail.ingredients.length > 0 && (
            <div className="ast-detail-section">
              <h5>🥕 Ingredients</h5>
              <ul className="ast-detail-list">
                {cards.recipeDetail.ingredients.map((ing, i) => (
                  <li key={i}>
                    <strong>{ing.name}</strong>
                    {(ing.quantity || ing.unit) && ` — ${ing.quantity || ''} ${ing.unit || ''}`}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {Array.isArray(cards.recipeDetail.instructions) && cards.recipeDetail.instructions.length > 0 && (
            <div className="ast-detail-section">
              <h5>👩‍🍳 Preparation Instructions</h5>
              <ol className="ast-detail-steps">
                {cards.recipeDetail.instructions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          )}

          {Array.isArray(cards.recipeDetail.cooking_tips) && cards.recipeDetail.cooking_tips.length > 0 && (
            <div className="ast-detail-section">
              <h5>💡 Cooking Tips</h5>
              <ul className="ast-detail-list">
                {cards.recipeDetail.cooking_tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="assistant-action-bar">
            <Link to={`/recipes/${cards.recipeDetail.id}`} className="assistant-view-recipe-btn">
              Open Full Recipe Page →
            </Link>
          </div>
        </div>
      )}

      {/* 1. Recipe Cards (Module A & D) */}
      {Array.isArray(cards.recipes) && cards.recipes.length > 0 && (
        <div className="assistant-recipe-grid">
          {cards.recipes.map((r) => (
            <div key={r.id} className="assistant-recipe-card">
              <img
                src={resolveImg(r.image_url)}
                alt={r.name}
                className="assistant-recipe-img"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = `${BACKEND_ORIGIN}/images/recipes/breakfast/masala_oats.jpg`;
                }}
              />
              <div className="assistant-recipe-body">
                <div className="assistant-recipe-badges">
                  <span className="ast-badge ast-badge-cat">{r.category}</span>
                  <span className="ast-badge ast-badge-diet">{r.dietary_type}</span>
                  {r.match_percentage !== undefined && (
                    <span className="ast-badge ast-badge-match">{r.match_percentage}% Match</span>
                  )}
                </div>
                <h4 className="assistant-recipe-title">{r.name}</h4>
                <div className="assistant-recipe-meta">
                  <span>🔥 {r.calories} kcal</span>
                  <span>💪 {r.protein}g protein</span>
                  <span>⏱️ {r.preparation_time} min</span>
                </div>
                {Array.isArray(r.missing_ingredients) && r.missing_ingredients.length > 0 && (
                  <p className="assistant-missing-ings">
                    Missing: {r.missing_ingredients.slice(0, 4).map((m) => m.name).join(', ')}
                    {r.missing_ingredients.length > 4 ? ` +${r.missing_ingredients.length - 4} more` : ''}
                  </p>
                )}
                <Link to={`/recipes/${r.id}`} className="assistant-view-recipe-btn">
                  View Recipe →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. Single Nutrition Card (Module B) */}
      {cards.nutrition && (
        <div className="assistant-info-card">
          <div className="assistant-info-header">
            <h4>🥗 Nutrition Breakdown: {cards.nutrition.name}</h4>
            <Link to={`/recipes/${cards.nutrition.recipe_id}`} className="ast-inline-link">Open Recipe</Link>
          </div>
          <div className="assistant-macro-grid">
            <div className="ast-macro-box"><span>Calories</span><strong>{cards.nutrition.calories}</strong></div>
            <div className="ast-macro-box"><span>Protein</span><strong>{cards.nutrition.protein}</strong></div>
            <div className="ast-macro-box"><span>Carbs</span><strong>{cards.nutrition.carbohydrates}</strong></div>
            <div className="ast-macro-box"><span>Fat</span><strong>{cards.nutrition.fat}</strong></div>
            <div className="ast-macro-box"><span>Fiber</span><strong>{cards.nutrition.fiber}</strong></div>
            <div className="ast-macro-box"><span>Sugar</span><strong>{cards.nutrition.sugar}</strong></div>
            <div className="ast-macro-box"><span>Sodium</span><strong>{cards.nutrition.sodium}</strong></div>
          </div>
        </div>
      )}

      {/* 3. Recipe Comparison Card (Module B) */}
      {cards.comparison && cards.comparison.found && (
        <div className="assistant-info-card">
          <h4>⚖️ Nutrition Comparison (Per Serving)</h4>
          <div className="assistant-table-wrap">
            <table className="assistant-compare-table">
              <thead>
                <tr>
                  <th>Nutrient</th>
                  <th>{cards.comparison.recipeA.name}</th>
                  <th>{cards.comparison.recipeB.name}</th>
                  <th>Diff (A - B)</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>Calories</td><td>{cards.comparison.recipeA.calories}</td><td>{cards.comparison.recipeB.calories}</td><td>{cards.comparison.differences.calories}</td></tr>
                <tr><td>Protein</td><td>{cards.comparison.recipeA.protein}</td><td>{cards.comparison.recipeB.protein}</td><td>{cards.comparison.differences.protein}</td></tr>
                <tr><td>Carbs</td><td>{cards.comparison.recipeA.carbohydrates}</td><td>{cards.comparison.recipeB.carbohydrates}</td><td>{cards.comparison.differences.carbohydrates}</td></tr>
                <tr><td>Fat</td><td>{cards.comparison.recipeA.fat}</td><td>{cards.comparison.recipeB.fat}</td><td>{cards.comparison.differences.fat}</td></tr>
                <tr><td>Fiber</td><td>{cards.comparison.recipeA.fiber}</td><td>{cards.comparison.recipeB.fiber}</td><td>{cards.comparison.differences.fiber}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Allergy & Safety Check Card (Module E) */}
      {cards.allergyCheck && cards.allergyCheck.found && (
        <div className={`assistant-info-card ${cards.allergyCheck.canBeDeclaredSafe ? 'ast-safe-card' : 'ast-warn-card'}`}>
          <div className="assistant-info-header">
            <h4>🛡️ Allergy & Dietary Check: {cards.allergyCheck.recipe.name}</h4>
            <span className={`ast-badge ${cards.allergyCheck.isVerified ? 'ast-badge-match' : 'ast-badge-warn'}`}>
              {cards.allergyCheck.recipe.allergen_verification_status}
            </span>
          </div>
          {cards.allergyCheck.detectedAllergens.length > 0 && (
            <p className="ast-card-line">
              <strong>Detected Allergens:</strong> {cards.allergyCheck.detectedAllergens.join(', ')}
            </p>
          )}
          {!cards.allergyCheck.isVerified && (
            <p className="ast-card-warning">
              ⚠️ Unverified recipe: Always inspect ingredient packaging and labels before preparing.
            </p>
          )}
        </div>
      )}

      {/* 5. Meal Plan Preview Card with Confirmation (Module C) */}
      {cards.mealPlanPreview && (
        <div className="assistant-info-card ast-preview-card">
          <div className="assistant-info-header">
            <h4>🗓️ {cards.mealPlanPreview.plan_name} ({cards.mealPlanPreview.start_date})</h4>
            {cards.mealPlanPreview.calorie_target && (
              <span className="ast-badge ast-badge-cat">Target: {cards.mealPlanPreview.calorie_target} kcal</span>
            )}
          </div>
          <div className="assistant-plan-days">
            {(cards.mealPlanPreview.days || []).slice(0, 3).map((day, idx) => {
              const mealEntries = Array.isArray(day.meals)
                ? day.meals.map((m) => [m.meal_type, m.recipe])
                : Object.entries(day.meals || {});
              return (
                <div key={idx} className="assistant-plan-day">
                  <strong>Day {idx + 1} ({day.plan_date || day.date})</strong>
                  <ul>
                    {mealEntries.map(([mealType, recipeObj], mIdx) => (
                      <li key={mIdx}>
                        <span>{mealType}:</span> <strong>{recipeObj?.name || 'Recipe'}</strong> ({recipeObj?.calories || 0} kcal)
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            {(cards.mealPlanPreview.days || []).length > 3 && (
              <p className="ast-muted-note">+{cards.mealPlanPreview.days.length - 3} more days included in this weekly plan.</p>
            )}
          </div>

          {cards.mealPlanPreview.requiresConfirmation && (
            <div className="assistant-action-bar">
              {planStatus.state === 'saved' ? (
                <div className="ast-action-success">
                  ✅ {planStatus.message} <Link to="/meal-planner" className="ast-inline-link">Open Meal Planner →</Link>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn-ast-confirm"
                    disabled={planStatus.state === 'loading'}
                    onClick={() => handleConfirmMealPlan(cards.mealPlanPreview)}
                  >
                    {planStatus.state === 'loading' ? 'Saving...' : '✓ Confirm & Save Meal Plan'}
                  </button>
                  {planStatus.state === 'error' && <span className="ast-action-err">{planStatus.message}</span>}
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* 6. Grocery Preview Card with Confirmation (Module G) */}
      {cards.groceryPreview && (
        <div className="assistant-info-card ast-preview-card">
          <div className="assistant-info-header">
            <h4>🛒 {cards.groceryPreview.list_name}</h4>
            <Link to="/grocery-list" className="ast-inline-link">Open Grocery List</Link>
          </div>

          {cards.groceryPreview.action === 'create_list' && (
            <>
              <ul className="assistant-grocery-ul">
                {(cards.groceryPreview.previewItems || []).slice(0, 10).map((item, i) => (
                  <li key={i}>
                    <span>{item.ingredient_name}</span>
                    <span className="ast-muted-note">{item.quantity} {item.unit}</span>
                  </li>
                ))}
              </ul>
              {cards.groceryPreview.items?.length > 10 && (
                <p className="ast-muted-note">+{cards.groceryPreview.items.length - 10} more items</p>
              )}
              <div className="assistant-action-bar">
                {groceryStatus.state === 'saved' ? (
                  <div className="ast-action-success">✅ {groceryStatus.message}</div>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn-ast-confirm"
                      disabled={groceryStatus.state === 'loading'}
                      onClick={() => handleConfirmGrocery(cards.groceryPreview)}
                    >
                      {groceryStatus.state === 'loading' ? 'Saving...' : '✓ Confirm & Save Grocery List'}
                    </button>
                    {groceryStatus.state === 'error' && <span className="ast-action-err">{groceryStatus.message}</span>}
                  </>
                )}
              </div>
            </>
          )}

          {cards.groceryPreview.action === 'view_pending' && (
            <ul className="assistant-grocery-ul">
              {(cards.groceryPreview.pendingItems || []).map((item) => (
                <li key={item.id}>
                  <span>⬜ {item.ingredient_name}</span>
                  <span className="ast-muted-note">{item.quantity} {item.unit} ({item.category})</span>
                </li>
              ))}
              {cards.groceryPreview.pendingItems?.length === 0 && (
                <li>All items in this list are purchased! 🎉</li>
              )}
            </ul>
          )}
        </div>
      )}

      {/* 7. Progress Summary Card (Module I) */}
      {cards.progressSummary && (
        <div className="assistant-info-card">
          <div className="assistant-info-header">
            <h4>📊 Today&apos;s Logged Progress ({cards.progressSummary.date})</h4>
            <Link to="/health-dashboard" className="ast-inline-link">Health Dashboard</Link>
          </div>
          <div className="assistant-macro-grid">
            <div className="ast-macro-box">
              <span>Consumed</span>
              <strong>{cards.progressSummary.todayNutrition.calories} kcal</strong>
            </div>
            <div className="ast-macro-box">
              <span>Target</span>
              <strong>{cards.progressSummary.targets.calories ? `${cards.progressSummary.targets.calories} kcal` : 'Not set'}</strong>
            </div>
            <div className="ast-macro-box">
              <span>Protein</span>
              <strong>{cards.progressSummary.todayNutrition.protein} g</strong>
            </div>
            <div className="ast-macro-box">
              <span>Water</span>
              <strong>{cards.progressSummary.hydration.consumed_ml} / {cards.progressSummary.hydration.goal_ml} ml</strong>
            </div>
            <div className="ast-macro-box">
              <span>Steps</span>
              <strong>{cards.progressSummary.steps.count} / {cards.progressSummary.steps.goal}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssistantCards;
