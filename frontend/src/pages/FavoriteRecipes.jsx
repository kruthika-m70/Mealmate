/**
 * FavoriteRecipes Page
 * Displays the logged-in user's saved recipes stored in MySQL.
 * Provides search within favorites and instant removal from favorites.
 */
import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getFavorites, removeFavorite } from '../services/recipeService';
import RecipeCard from '../components/recipes/RecipeCard';
import LoadingIndicator from '../components/LoadingIndicator';
import '../styles/recipes.css';

const FavoriteRecipes = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterSearch, setFilterSearch] = useState('');

  const fetchFavs = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await getFavorites();
      if (resp.success && Array.isArray(resp.data)) {
        setFavorites(resp.data);
      } else {
        setFavorites([]);
      }
    } catch (err) {
      console.error('Failed to load favorites:', err);
      setError(
        err.response?.data?.message ||
          'Failed to retrieve your favorite recipes. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavs();
  }, []);

  const handleRemoveFavorite = async (recipeId) => {
    // Optimistic removal
    setFavorites((prev) => prev.filter((r) => r.id !== recipeId));
    try {
      await removeFavorite(recipeId);
    } catch (err) {
      console.error('Failed to remove favorite:', err);
      // Refresh to restore accurate state
      fetchFavs();
      alert('Failed to remove recipe from favorites. Please try again.');
    }
  };

  const filteredFavorites = useMemo(() => {
    if (!filterSearch.trim()) return favorites;
    const q = filterSearch.toLowerCase().trim();
    return favorites.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.dietary_type.toLowerCase().includes(q)
    );
  }, [favorites, filterSearch]);

  return (
    <div className="recipes-page-wrapper">
      <div className="recipes-container">
        {/* Header */}
        <div className="recipes-header">
          <div className="recipes-header-top">
            <div>
              <div style={{ marginBottom: '0.4rem' }}>
                <Link to="/recipes" className="btn-back-link">
                  ← Back to All Healthy Recipes
                </Link>
              </div>
              <h1 className="recipes-title">Your Favourite Recipes ❤️</h1>
              <p className="recipes-subtitle">
                Your saved recipe collection stored securely in your MealMate profile.
              </p>
            </div>
            <Link to="/recipes" className="btn btn-outline-primary btn-md">
              + Discover More Recipes
            </Link>
          </div>
        </div>

        {/* Filter Input if favorites exist */}
        {favorites.length > 0 && (
          <div style={{ marginBottom: '1.5rem', maxWidth: '400px' }}>
            <input
              type="text"
              className="recipe-search-input"
              placeholder="Filter saved recipes by name..."
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              style={{ padding: '0.65rem 1rem' }}
            />
          </div>
        )}

        {/* Loading Indicator */}
        {loading && (
          <div style={{ padding: '3rem 0' }}>
            <LoadingIndicator text="Loading your saved favourites..." />
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div
            style={{
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              borderRadius: 'var(--radius-lg)',
              padding: '1.5rem',
              color: '#991B1B',
              textAlign: 'center',
            }}
          >
            <p style={{ fontWeight: 700, margin: '0 0 0.5rem 0' }}>{error}</p>
            <button
              onClick={fetchFavs}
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
        {!loading && !error && favorites.length === 0 && (
          <div className="favorites-empty-card">
            <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🤍</div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-text-title)', marginBottom: '0.5rem' }}>
              No Favourite Recipes Yet
            </h3>
            <p style={{ color: 'var(--color-text-muted)', maxWidth: '460px', margin: '0 auto 1.5rem', lineHeight: 1.5 }}>
              Browse our nutritious recipes and click the heart icon on any card to save it here for fast daily meal planning.
            </p>
            <Link to="/recipes" className="btn btn-primary btn-md">
              Browse Healthy Recipes
            </Link>
          </div>
        )}

        {/* Filter No Results */}
        {!loading && !error && favorites.length > 0 && filteredFavorites.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem' }}>
              No favorites matched "{filterSearch}".
            </p>
          </div>
        )}

        {/* Favorites Grid */}
        {!loading && !error && filteredFavorites.length > 0 && (
          <div className="recipes-grid">
            {filteredFavorites.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorited={true}
                onToggleFavorite={handleRemoveFavorite}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FavoriteRecipes;

