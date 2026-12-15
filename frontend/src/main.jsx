/**
 * main.jsx
 * Entry point for MealMate React client application.
 * Initializes React DOM root, BrowserRouter, AuthProvider, and loads application stylesheets.
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';

// Master stylesheets in strict cascading hierarchy
import './styles/global.css';
import './styles/auth.css';
import './styles/dashboard.css';
import './styles/profile.css';
import './styles/responsive.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);

// Register Service Worker for PWA support in compatible browsers
if ('serviceWorker' in navigator && (import.meta.env.PROD || window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('[MealMate PWA] Service Worker registered with scope:', registration.scope);
      })
      .catch((error) => {
        console.warn('[MealMate PWA] Service Worker registration failed:', error);
      });
  });
}
