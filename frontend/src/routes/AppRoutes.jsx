/**
 * AppRoutes.jsx
 * Central route configuration with ProtectedRoute and GuestRoute guards.
 */
import React from 'react';
import { Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import Profile from '../pages/Profile';
import Recipes from '../pages/Recipes';
import RecipeDetails from '../pages/RecipeDetails';
import FavoriteRecipes from '../pages/FavoriteRecipes';
import MealPlanner from '../pages/MealPlanner';
import CookingGuide from '../pages/CookingGuide';
import CookingAssistant from '../pages/CookingAssistant';
import SmartAssistant from '../pages/SmartAssistant';
import GroceryList from '../pages/GroceryList';
import FoodBudget from '../pages/FoodBudget';
import HealthDashboard from '../pages/HealthDashboard';
import AdminLogin from '../pages/AdminLogin';
import AdminDashboard from '../pages/AdminDashboard';
import LoadingIndicator from '../components/LoadingIndicator';

/**
 * ProtectedRoute Guard
 * Restricts access to authenticated users. Unauthenticated visitors are redirected to /login.
 */
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingIndicator fullScreen text="Verifying MealMate session..." />;
  }

  if (!user) {
    // Preserve intended URL so user can be redirected back after logging in
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

/**
 * GuestRoute Guard
 * Prevents logged-in users from seeing the Login or Register screens.
 */
const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingIndicator fullScreen text="Loading MealMate..." />;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

/**
 * AdminRoute Guard
 * Strictly restricts access to authenticated users with the 'admin' role.
 * Non-admins are redirected to /dashboard; unauthenticated visitors to /admin/login.
 */
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingIndicator fullScreen text="Verifying Admin permissions..." />;
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

/**
 * 404 Not Found Page
 */
const NotFound = () => (
  <div className="notfound-container">
    <div className="notfound-card">
      <span className="notfound-badge">404</span>
      <h1 className="notfound-title">Page Not Found</h1>
      <p className="notfound-desc">
        The healthy recipe or page you are looking for does not exist in MealMate.
      </p>
      <Link to="/dashboard" className="btn btn-primary btn-md">
        Return to Dashboard
      </Link>
    </div>
  </div>
);

const AppRoutes = () => {
  return (
    <Routes>
      {/* Root redirect */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Admin Authentication & Control Center */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin/dashboard"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />

      {/* Guest Only Routes */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/favorites"
        element={
          <ProtectedRoute>
            <FavoriteRecipes />
          </ProtectedRoute>
        }
      />
      <Route
        path="/meal-planner"
        element={
          <ProtectedRoute>
            <MealPlanner />
          </ProtectedRoute>
        }
      />
      <Route
        path="/grocery-list"
        element={
          <ProtectedRoute>
            <GroceryList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/food-budget"
        element={
          <ProtectedRoute>
            <FoodBudget />
          </ProtectedRoute>
        }
      />
      <Route
        path="/health-dashboard"
        element={
          <ProtectedRoute>
            <HealthDashboard />
          </ProtectedRoute>
        }
      />
      {/* Legacy redirects */}
      <Route path="/discover-recipes" element={<Navigate to="/assistant" replace />} />
      <Route path="/nutrition-wellness" element={<Navigate to="/dashboard" replace />} />
      <Route path="/nutrition" element={<Navigate to="/dashboard" replace />} />
      <Route path="/health-tips" element={<Navigate to="/dashboard" replace />} />

      {/* Public / Authenticated Recipe & Cooking Routes */}
      <Route path="/assistant" element={<SmartAssistant />} />
      <Route path="/recipes" element={<Recipes />} />
      <Route path="/recipes/:id" element={<RecipeDetails />} />
      <Route path="/recipes/:id/cook" element={<CookingGuide />} />
      <Route path="/recipes/:id/assistant" element={<CookingAssistant />} />
      <Route path="/cooking-assistant" element={<CookingAssistant />} />

      {/* Catch-all 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
