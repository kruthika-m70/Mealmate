/**
 * Navbar Component
 * Reusable navigation bar with MealMate branding, full responsive drawer,
 * hamburger menu for mobile/tablet, profile avatar, and authentication actions.
 */
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import logoSvg from '../assets/logo.svg';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile drawer whenever the route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Prevent background scrolling when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const closeMenu = () => setMobileMenuOpen(false);

  const userInitials = user?.fullName || user?.name
    ? (user.fullName || user.name).split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : 'U';

  return (
    <header className="navbar-container">
      <div className="navbar-content">
        {/* Brand Logo */}
        <Link to={user ? '/dashboard' : '/login'} className="navbar-brand" onClick={closeMenu}>
          <img src={logoSvg} alt="MealMate Logo" className="navbar-logo-img" />
          <div className="navbar-brand-text">
            <span className="brand-title">Meal<span className="brand-accent">Mate</span></span>
            <span className="brand-tagline">Planner &amp; Health</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="navbar-nav desktop-nav">
          <div className="navbar-links-group">
            <Link to="/recipes" className="nav-link-login">
              🥗 Recipes
            </Link>
            <Link to="/assistant" className="nav-link-login">
              🤖 Assistant
            </Link>
            {user && (
              <>
                <Link to="/meal-planner" className="nav-link-login">
                  🗓️ Meal Planner
                </Link>
                <Link to="/grocery-list" className="nav-link-login">
                  🛒 Grocery List
                </Link>
                <Link to="/food-budget" className="nav-link-login">
                  💰 Food Budget
                </Link>
                <Link to="/health-dashboard" className="nav-link-login">
                  ❤️ Health
                </Link>
                <Link to="/favorites" className="nav-link-login">
                  ⭐ Favourites
                </Link>
              </>
            )}
          </div>

          {user ? (
            <div className="navbar-actions-group">
              {user?.role === 'admin' && (
                <Link to="/admin/dashboard" className="nav-link-admin-badge" title="Open Admin Control Center">
                  🛡️ Admin
                </Link>
              )}
              <Link
                to="/profile"
                className="nav-profile-avatar-btn"
                title={`${user.fullName || user.name || 'User'} – My Profile`}
                aria-label="My Profile"
              >
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="Avatar" className="nav-avatar-img" />
                ) : (
                  <span>{userInitials}</span>
                )}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-outline-logout"
                title="Log out of MealMate"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="btn-icon"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            </div>
          ) : (
            <div className="navbar-auth-links">
              <Link to="/login" className="nav-link-login">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary-nav">
                Get Started
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          className={`navbar-hamburger-btn ${mobileMenuOpen ? 'open' : ''}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
          aria-expanded={mobileMenuOpen}
        >
          <span className="hamburger-line line-1" />
          <span className="hamburger-line line-2" />
          <span className="hamburger-line line-3" />
        </button>
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div className="navbar-mobile-backdrop" onClick={closeMenu} aria-hidden="true" />
      )}

      {/* Mobile Drawer Menu */}
      <div className={`navbar-mobile-drawer ${mobileMenuOpen ? 'drawer-open' : ''}`}>
        <div className="mobile-drawer-header">
          <div className="drawer-user-info">
            {user ? (
              <>
                <div className="drawer-avatar">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt="Avatar" className="nav-avatar-img" />
                  ) : (
                    <span>{userInitials}</span>
                  )}
                </div>
                <div className="drawer-user-text">
                  <div className="drawer-user-name">{user.fullName || user.name || 'MealMate User'}</div>
                  <div className="drawer-user-email">{user.email}</div>
                  {user.role === 'admin' && <span className="drawer-admin-pill">🛡️ Administrator</span>}
                </div>
              </>
            ) : (
              <div className="drawer-guest-banner">
                <span className="drawer-guest-title">Welcome to MealMate!</span>
                <span className="drawer-guest-sub">Personalized Healthy Meal Planner</span>
              </div>
            )}
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={closeMenu}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        <nav className="mobile-drawer-nav">
          <div className="drawer-section-title">Explore</div>
          <Link to="/recipes" className="drawer-nav-link" onClick={closeMenu}>
            <span className="drawer-nav-icon">🥗</span>
            <span>All Recipes</span>
          </Link>
          <Link to="/assistant" className="drawer-nav-link" onClick={closeMenu}>
            <span className="drawer-nav-icon">🤖</span>
            <span>Smart Nutrition Assistant</span>
          </Link>
          <Link to="/cooking-assistant" className="drawer-nav-link" onClick={closeMenu}>
            <span className="drawer-nav-icon">👩‍🍳</span>
            <span>Cooking Guide Assistant</span>
          </Link>

          {user && (
            <>
              <div className="drawer-section-title">My Meal Planning</div>
              <Link to="/dashboard" className="drawer-nav-link" onClick={closeMenu}>
                <span className="drawer-nav-icon">📊</span>
                <span>Dashboard</span>
              </Link>
              <Link to="/meal-planner" className="drawer-nav-link" onClick={closeMenu}>
                <span className="drawer-nav-icon">🗓️</span>
                <span>Meal Planner</span>
              </Link>
              <Link to="/grocery-list" className="drawer-nav-link" onClick={closeMenu}>
                <span className="drawer-nav-icon">🛒</span>
                <span>Grocery List</span>
              </Link>
              <Link to="/food-budget" className="drawer-nav-link" onClick={closeMenu}>
                <span className="drawer-nav-icon">💰</span>
                <span>Food Budget</span>
              </Link>
              <Link to="/health-dashboard" className="drawer-nav-link" onClick={closeMenu}>
                <span className="drawer-nav-icon">❤️</span>
                <span>Health &amp; Vitals</span>
              </Link>
              <Link to="/favorites" className="drawer-nav-link" onClick={closeMenu}>
                <span className="drawer-nav-icon">⭐</span>
                <span>Favorite Recipes</span>
              </Link>

              {user?.role === 'admin' && (
                <>
                  <div className="drawer-section-title">Administration</div>
                  <Link to="/admin/dashboard" className="drawer-nav-link admin-highlight" onClick={closeMenu}>
                    <span className="drawer-nav-icon">🛡️</span>
                    <span>Admin Control Center</span>
                  </Link>
                </>
              )}

              <div className="drawer-section-title">Account</div>
              <Link to="/profile" className="drawer-nav-link" onClick={closeMenu}>
                <span className="drawer-nav-icon">👤</span>
                <span>My Profile &amp; Preferences</span>
              </Link>
              <button type="button" className="drawer-nav-link logout-btn" onClick={handleLogout}>
                <span className="drawer-nav-icon">🚪</span>
                <span>Sign Out</span>
              </button>
            </>
          )}

          {!user && (
            <div className="drawer-auth-buttons">
              <Link to="/login" className="btn btn-outline-primary btn-block" onClick={closeMenu}>
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-block" onClick={closeMenu}>
                Get Started Free
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
