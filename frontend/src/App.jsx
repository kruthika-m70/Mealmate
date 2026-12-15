/**
 * App.jsx
 * Root MealMate application component.
 * Renders Navbar, AppRoutes, and Footer.
 */
import React from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AppRoutes from './routes/AppRoutes';

const App = () => {
  return (
    <div className="mealmate-app">
      <Navbar />
      <main className="mealmate-main-content">
        <AppRoutes />
      </main>
      <Footer />
    </div>
  );
};

export default App;
