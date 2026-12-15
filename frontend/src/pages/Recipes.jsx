/**
 * Recipes Page
 * Catalog of healthy recipes with category tabs, dietary preference filtering,
 * search by name/ingredient, prep time & calorie filtering, and Day 2 profile integration.
 */
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getProfile } from '../services/profileService';
import { getRecipes, addFavorite, removeFavorite } from '../services/recipeService';
import RecipeCard from '../components/recipes/RecipeCard';
import RecipeFilters from '../components/recipes/RecipeFilters';
import RecipeSearch from '../components/recipes/RecipeSearch';
import LoadingIndicator from '../components/LoadingIndicator';
import '../styles/recipes.css';

const Recipes = () => {
  const { user } = useAuth();

  // Recipe data and loading state
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Search states
  const [category, setCategory] = useState('All');
  const [dietaryType, setDietaryType] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [maxPrepTime, setMaxPrepTime] = useState('');
  const [calorieRange, setCalorieRange] = useState({ min: '', max: '' });

  // User Profile Integration state
  const [userProfile, setUserProfile] = useState(null);
  const [profileMatchActive, setProfileMatchActive] = useState(false);
  const [allergyFilterActive, setAllergyFilterActive] = useState(false);

  // Favorites local cache of IDs
  const [favoriteIds, setFavoriteIds] = useState(new Set());

  // Debounce search term by 300ms
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Fetch user profile on mount if authenticated
  useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        setUserProfile(null);
        return;
      }
      try {
        const resp = await getProfile();
        if (resp.success && resp.data) {
          setUserProfile(resp.data);
        }
      } catch {
        setUserProfile(null);
      }
    };
    loadProfile();
  }, [user]);

  // Fetch recipes whenever active filters change
  const fetchRecipeCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};

      if (category && category !== 'All') {
        params.category = category;
      }
      if (dietaryType && dietaryType !== 'All') {
        params.dietary_type = dietaryType;
      }
      if (debouncedSearch.trim()) {
        params.search = debouncedSearch.trim();
      }
      if (maxPrepTime) {
        params.max_prep_time = maxPrepTime;
      }
      if (calorieRange.min) {
        params.min_calories = calorieRange.min;
      }
      if (calorieRange.max) {
        params.max_calories = calorieRange.max;
      }

      // If allergy filtering is toggled active and user has allergies, pass them
      if (allergyFilterActive && userProfile?.food_allergies?.length) {
        params.exclude_allergies = userProfile.food_allergies;
      }

      if (profileMatchActive) {
        params.profile_match = 'true';
      }

      const res = await getRecipes(params);
      if (res.success && Array.isArray(res.data)) {
        setRecipes(res.data);
        // Track favorited recipe IDs
        const favSet = new Set(
          res.data.filter((r) => r.is_favorite).map((r) => r.id)
        );
        setFavoriteIds(favSet);
      } else {
        setRecipes([]);
      }
    } catch (err) {
      console.error('Failed to load recipes:', err);
      setError(
        err.response?.data?.message ||
          'Failed to load healthy recipes. Please verify MySQL server and network connectivity.'
      );
    } finally {
      setLoading(false);
    }
  }, [
    category,
    dietaryType,
    debouncedSearch,
    maxPrepTime,
    calorieRange,
    allergyFilterActive,
    profileMatchActive,
    userProfile,
  ]);

  useEffect(() => {
    fetchRecipeCatalog();
  }, [fetchRecipeCatalog]);

  // Toggle Favorite
  const handleToggleFavorite = async (recipeId) => {
    if (!user) {
      alert('Please sign in or create an account to save favorite recipes.');
      return;
    }

    const isCurrentlyFav = favoriteIds.has(recipeId);
    // Optimistic UI update
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (isCurrentlyFav) {
        next.delete(recipeId);
      } else {
        next.add(recipeId);
      }
      return next;
    });

    try {
      if (isCurrentlyFav) {
        await removeFavorite(recipeId);
      } else {
        await addFavorite(recipeId);
      }
    } catch (err) {
      // Revert on failure
      console.error('Failed to update favorite status:', err);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (isCurrentlyFav) {
          next.add(recipeId);
        } else {
          next.delete(recipeId);
        }
        return next;
      });
      alert(
        err.response?.data?.message || 'Could not update favorites. Please try again.'
      );
    }
  };

  // Toggle "Match My Profile"
  const handleToggleProfileMatch = () => {
    if (!userProfile) return;
    if (!profileMatchActive) {
      setProfileMatchActive(true);
      if (userProfile.dietary_preference) {
        setDietaryType(userProfile.dietary_preference);
      }
      setAllergyFilterActive(true);
    } else {
      setProfileMatchActive(false);
      setDietaryType('All');
      setAllergyFilterActive(false);
    }
  };

  // Clear all filters
  const handleClearFilters = () => {
    setCategory('All');
    setDietaryType('All');
    setSearchTerm('');
    setDebouncedSearch('');
    setMaxPrepTime('');
    setCalorieRange({ min: '', max: '' });
    setProfileMatchActive(false);
    setAllergyFilterActive(false);
  };

  // User clean allergy list for identifying cards
  const userAllergiesList = useMemo(() => {
    if (!userProfile || !Array.isArray(userProfile.food_allergies)) return [];
    return userProfile.food_allergies
      .map((a) => String(a).toLowerCase())
      .filter((a) => !/no known|none|no allergy/i.test(a));
  }, [userProfile]);

  return (
    <div className="recipes-page-wrapper">
      <div className="recipes-container">
        {/* Page Header */}
        <div className="recipes-header">
          <div className="recipes-header-top">
            <div>
              <h1 className="recipes-title">Healthy Food Recipes 🥑</h1>
              <p className="recipes-subtitle">
                Explore nutritious breakfast, lunch, dinner, and snack ideas crafted with
                clean ingredients, verified macronutrients, and simple cooking steps.
              </p>
            </div>

            <div className="header-action-links">
              {user && (
                <Link to="/favorites" className="btn-favorites-link">
                  <span>❤️</span>
                  <span>My Favourites</span>
                  {favoriteIds.size > 0 && <strong>({favoriteIds.size})</strong>}
                </Link>
              )}
            </div>
          </div>

          {/* Profile Personalization Banner */}
          {user && userProfile && (
            <div className="profile-personalization-banner">
              <div className="profile-banner-left">
                <span className="profile-banner-icon">🎯</span>
                <div className="profile-banner-text">
                  <strong>
                    Personalized with your Day 2 Profile (
                    {userProfile.dietary_preference || 'Balanced'})
                  </strong>
                  <span>
                    {userAllergiesList.length > 0
                      ? `Allergies on file: ${userAllergiesList.join(', ')}`
                      : 'No active food allergies recorded'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn-profile-toggle ${profileMatchActive ? 'active' : ''}`}
                  onClick={handleToggleProfileMatch}
                >
                  {profileMatchActive ? '✓ Matching Your Profile' : '✨ Match My Profile'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Search Bar */}
        <RecipeSearch
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onSearchClear={() => setSearchTerm('')}
        />

        {/* Filters Panel */}
        <RecipeFilters
          category={category}
          onCategoryChange={setCategory}
          dietaryType={dietaryType}
          onDietaryChange={(val) => {
            setDietaryType(val);
            if (profileMatchActive && val !== userProfile?.dietary_preference) {
              setProfileMatchActive(false);
            }
          }}
          maxPrepTime={maxPrepTime}
          onPrepTimeChange={setMaxPrepTime}
          calorieRange={calorieRange}
          onCalorieRangeChange={(min, max) => setCalorieRange({ min, max })}
          onClearFilters={handleClearFilters}
          totalResults={recipes.length}
        />

        {/* Loading Indicator */}
        {loading && (
          <div style={{ padding: '3rem 0' }}>
            <LoadingIndicator text="Fetching fresh healthy recipes from MealMate..." />
          </div>
        )}

        {/* Error Banner */}
        {!loading && error && (
          <div
            style={{
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              borderRadius: 'var(--radius-lg)',
              padding: '1.5rem',
              color: '#991B1B',
              textAlign: 'center',
              marginBottom: '2rem',
            }}
          >
            <p style={{ fontWeight: 700, margin: '0 0 0.5rem 0' }}>{error}</p>
            <button
              onClick={fetchRecipeCatalog}
              style={{
                backgroundColor: 'var(--color-primary)',
                color: '#ffffff',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && recipes.length === 0 && (
          <div className="recipes-empty-state">
            <div className="empty-state-icon">🥗</div>
            <h3 className="empty-state-title">No Matching Recipes Found</h3>
            <p className="empty-state-desc">
              We couldn't find any recipes matching your current filter or search criteria.
              Try clearing filters or adjusting preparation time.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-md"
              onClick={handleClearFilters}
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* Recipe Cards Grid */}
        {!loading && !error && recipes.length > 0 && (
          <div className="recipes-grid">
            {recipes.map((recipe) => {
              // Check if any of the recipe's allergen tags match user's profile allergies
              let allergenMatch = null;
              if (userAllergiesList.length > 0 && recipe.restriction_tags) {
                // If recipe has explicit allergen tags
              }

              return (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  isFavorited={favoriteIds.has(recipe.id)}
                  onToggleFavorite={handleToggleFavorite}
                  userAllergenMatch={allergenMatch}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Recipes;

