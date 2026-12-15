/**
 * Dashboard Page
 * Authenticated landing page for MealMate.
 * Displays welcome greeting with user's name fetched from /api/auth/me,
 * profile completion status with edit link, and upcoming feature roadmap.
 */
import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/Button';
import LoadingIndicator from '../components/LoadingIndicator';
import { getProfile } from '../services/profileService';

const Dashboard = () => {
  const { user, logout, loading, checkAuth } = useAuth();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  useEffect(() => {
    const fetchProfile = async () => {
      setProfileLoading(true);
      try {
        const resp = await getProfile();
        if (resp.success && resp.data) {
          setProfileData(resp.data);
        } else {
          setProfileData(null);
        }
      } catch {
        setProfileData(null);
      } finally {
        setProfileLoading(false);
      }
    };

    if (user) {
      fetchProfile();
    }
  }, [user]);

  if (loading) {
    return <LoadingIndicator fullScreen text="Loading your MealMate dashboard..." />;
  }

  const formattedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Recently';

  const isProfileComplete = Boolean(
    profileData &&
      profileData.age &&
      profileData.dietary_preference &&
      profileData.planner_type &&
      profileData.health_goal &&
      profileData.activity_level
  );

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-container">
        {/* Top Hero Welcome Card */}
        <div className="welcome-banner-card">
          <div className="welcome-banner-content">
            <div className="welcome-badge">
              <span className="badge-pulse-dot"></span>
              <span>Active Healthy Session</span>
            </div>
            <h1 className="welcome-title">
              Welcome to MealMate, <span className="highlight-green">{user?.fullName || 'Nutritionist'}</span>! 🥑
            </h1>
            <p className="welcome-subtitle">
              Your personalized meal planning and health management portal is active.
              Manage your daily nutrition, optimize caloric intake, and craft balanced meal routines with ease.
            </p>

            <div className="user-profile-meta-strip">
              <div className="meta-item">
                <span className="meta-label">Member Name</span>
                <span className="meta-value">{user?.fullName}</span>
              </div>
              <div className="meta-divider"></div>
              <div className="meta-item">
                <span className="meta-label">Email Address</span>
                <span className="meta-value">{user?.email}</span>
              </div>
              <div className="meta-divider"></div>
              <div className="meta-item">
                <span className="meta-label">Member Since</span>
                <span className="meta-value">{formattedDate}</span>
              </div>
              <div className="meta-divider"></div>
              <div className="meta-item">
                <span className="meta-label">Database ID</span>
                <span className="meta-value">#{user?.userId || user?.user_id}</span>
              </div>
            </div>
          </div>

          <div className="welcome-banner-actions">
            <Link
              to="/meal-planner"
              className="btn-profile-quick-link"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: 'var(--color-primary)',
                color: '#ffffff',
                padding: '0.55rem 1.1rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 700,
                fontSize: '0.88rem',
                textDecoration: 'none',
              }}
            >
              🗓️ Meal Planner
            </Link>
            <Link
              to="/recipes"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: '#ffffff',
                color: 'var(--color-primary)',
                border: '1px solid var(--color-primary-border)',
                padding: '0.55rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 700,
                fontSize: '0.88rem',
                textDecoration: 'none',
              }}
            >
              🥗 Browse Recipes
            </Link>
            <Link
              to="/favorites"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: '#ffffff',
                color: '#DC2626',
                border: '1px solid #FECACA',
                padding: '0.55rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 700,
                fontSize: '0.88rem',
                textDecoration: 'none',
              }}
            >
              ❤️ Favourites
            </Link>
            <Link
              to="/profile"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: '#ffffff',
                color: 'var(--color-text-body)',
                border: '1px solid var(--color-cream-border)',
                padding: '0.55rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 700,
                fontSize: '0.88rem',
                textDecoration: 'none',
              }}
            >
              👤 {profileData ? 'My Profile' : 'Set Up Profile'}
            </Link>
            <button
              onClick={() => checkAuth()}
              className="btn-refresh-session"
              title="Verify active session with /api/auth/me"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Verify Session
            </button>
            <Button
              variant="outline"
              size="md"
              onClick={handleLogout}
            >
              Sign Out
            </Button>
          </div>
        </div>

        {/* Profile Status Card / Incomplete Banner */}
        {!profileLoading && (!profileData || !isProfileComplete) && (
          <div
            style={{
              background: 'linear-gradient(135deg, #FFF7ED, #FEF3C7)',
              border: '1px solid #FCD34D',
              borderRadius: 'var(--radius-lg)',
              padding: '1.25rem 1.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.5rem' }}>💡</span>
              <div>
                <strong style={{ color: '#92400E', fontSize: '0.98rem' }}>
                  Complete your profile to receive personalized meal recommendations.
                </strong>
                <p style={{ margin: '0.2rem 0 0', color: '#B45309', fontSize: '0.85rem' }}>
                  Set your diet preference, health goals, height, weight, and allergy constraints for Day 2.
                </p>
              </div>
            </div>
            <Link
              to="/profile"
              style={{
                background: 'var(--color-primary)',
                color: '#ffffff',
                borderRadius: 'var(--radius-md)',
                padding: '0.6rem 1.4rem',
                fontWeight: 700,
                fontSize: '0.9rem',
                textDecoration: 'none',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              Set Up Profile →
            </Link>
          </div>
        )}

        {/* Profile Summary Card when profile exists */}
        {!profileLoading && profileData && (
          <div
            style={{
              background: '#ffffff',
              border: '1px solid var(--color-primary-border)',
              borderRadius: 'var(--radius-xl)',
              padding: '1.5rem 1.75rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--color-text-title)', fontWeight: 800 }}>
                  🥑 Your Personalized Nutrition Profile
                </h3>
              </div>
              <Link
                to="/profile"
                style={{
                  color: 'var(--color-primary)',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  textDecoration: 'none',
                }}
              >
                ✏️ Edit Profile Preferences
              </Link>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.25rem' }}>
              <span className="arch-pill" style={{ background: 'var(--color-green-100)', color: 'var(--color-green-900)' }}>
                🥗 {profileData.dietary_preference || 'Vegetarian'}
              </span>
              <span className="arch-pill" style={{ background: '#EFF6FF', color: '#1D4ED8' }}>
                🍱 Planner: {profileData.planner_type === 'diet' ? 'Goal-Based Diet' : 'Normal Balanced'}
              </span>
              <span className="arch-pill" style={{ background: '#F5F3FF', color: '#6D28D9' }}>
                🎯 Goal: {profileData.health_goal || 'Balanced Nutrition'}
              </span>
              <span className="arch-pill" style={{ background: '#FFF7ED', color: '#C2410C' }}>
                ⚡ Activity: {profileData.activity_level || 'Lightly Active'}
              </span>
              {profileData.height_cm && (
                <span className="arch-pill">📏 Height: {profileData.height_cm} cm</span>
              )}
              {(profileData.current_weight_kg || profileData.weight_kg) && (
                <span className="arch-pill">⚖️ Weight: {profileData.current_weight_kg || profileData.weight_kg} kg</span>
              )}
              {profileData.fitness_goal && (
                <span className="arch-pill">🎯 Focus: {profileData.fitness_goal}</span>
              )}
            </div>
          </div>
        )}

        {/* Section Heading: Modules */}
        <div className="dashboard-section-header">
          <div>
            <h2 className="section-title">Personalized Cooking &amp; Nutrition System</h2>
            <p className="section-subtitle">
              Browse healthy recipes, plan your personalized weekly schedules, and prepare meals with interactive step-by-step guidance.
            </p>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="features-grid">
          {/* Card 1 - Day 3 Recipe Module */}
          <div className="feature-card" style={{ border: '1.5px solid var(--color-primary-border)', background: '#F0FDF4' }}>
            <div className="feature-card-icon bg-green-tint">🥗</div>
            <div className="feature-card-body">
              <div className="feature-card-header">
                <h3>Healthy Food Recipes</h3>
              </div>
              <p>
                Browse nutritious recipes across Breakfast, Lunch, Dinner, and Snacks. Filter by your Day 2 profile preferences and exclude allergens.
              </p>
              <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.6rem' }}>
                <Link to="/recipes" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>
                  Explore Recipes →
                </Link>
                <Link to="/favorites" className="btn btn-outline-primary btn-sm" style={{ textDecoration: 'none' }}>
                  My Favourites ❤️
                </Link>
              </div>
            </div>
          </div>

          {/* Card 2 - Day 4 Meal Planner */}
          <div className="feature-card" style={{ border: '1.5px solid var(--color-primary-border)', background: '#F0FDF4' }}>
            <div className="feature-card-icon bg-green-tint">🗓️</div>
            <div className="feature-card-body">
              <div className="feature-card-header">
                <h3>Personalized Meal Planner</h3>
              </div>
              <p>
                Generate customized daily and 7-day weekly meal routines tailored to your dietary preference, allergy constraints, and health goals.
              </p>
              <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.6rem' }}>
                <Link to="/meal-planner" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>
                  Open Meal Planner →
                </Link>
              </div>
            </div>
          </div>

          {/* Card 3 - Health Dashboard & Activity Tracking */}
          <div className="feature-card" style={{ border: '1.5px solid var(--color-primary-border)', background: '#F0FDF4' }}>
            <div className="feature-card-icon bg-green-tint">❤️</div>
            <div className="feature-card-body">
              <div className="feature-card-header">
                <h3>Personalized Health Dashboard</h3>
              </div>
              <p>
                Track actual calorie &amp; macronutrient intake from meals marked as eaten, log water consumption, track daily steps, monitor weight history, and view weekly trend charts.
              </p>
              <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <Link to="/health-dashboard" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>
                  ❤️ Open Health Dashboard →
                </Link>
              </div>
            </div>
          </div>

          {/* Card 4 - Smart Grocery List & Shopping Integration */}
          <div className="feature-card" style={{ border: '1.5px solid var(--color-primary-border)', background: '#F0FDF4' }}>
            <div className="feature-card-icon bg-green-tint">🛒</div>
            <div className="feature-card-body">
              <div className="feature-card-header">
                <h3>Smart Grocery List &amp; Shopping Apps</h3>
              </div>
              <p>
                Automatically aggregates ingredients from your meal plans, organizes by 9 departments, tracks checklist progress, and redirects to Blinkit, Zepto, Swiggy Instamart, and BigBasket.
              </p>
              <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <Link to="/grocery-list" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>
                  🛒 Open Grocery List →
                </Link>
              </div>
            </div>
          </div>

          {/* Card 5 - Smart Food Budget Management */}
          <div className="feature-card" style={{ border: '1.5px solid var(--color-primary-border)', background: '#F0FDF4' }}>
            <div className="feature-card-icon bg-green-tint">💰</div>
            <div className="feature-card-body">
              <div className="feature-card-header">
                <h3>Smart Food Budget Management</h3>
              </div>
              <p>
                Set daily, weekly, and monthly food budgets. Estimate grocery costs from planned recipes, track actual shopping bills, monitor utilization thresholds, and view spending trends.
              </p>
              <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <Link to="/food-budget" className="btn btn-primary btn-sm" style={{ textDecoration: 'none' }}>
                  💰 Open Food Budget →
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
