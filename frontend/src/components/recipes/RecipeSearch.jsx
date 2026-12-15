/**
 * RecipeSearch Component
 * Provides clean responsive search bar with instant clear action.
 */
import React from 'react';

const RecipeSearch = ({ searchTerm, onSearchChange, onSearchClear }) => {
  return (
    <div className="recipe-search-container">
      <div className="recipe-search-input-wrap">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          className="recipe-search-icon"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>

        <input
          type="text"
          className="recipe-search-input"
          placeholder="Search by recipe name, ingredient (e.g. oats, paneer, chicken), or category..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search recipes"
        />

        {searchTerm && (
          <button
            type="button"
            className="recipe-search-clear-btn"
            onClick={onSearchClear}
            title="Clear search query"
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};

export default RecipeSearch;

