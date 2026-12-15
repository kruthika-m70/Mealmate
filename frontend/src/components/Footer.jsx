/**
 * Footer Component
 * Reusable footer with MealMate branding, nutrition mission, and quick links.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import logoSvg from '../assets/logo.svg';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer-container">
      <div className="footer-content">
        <div className="footer-brand-section">
          <div className="footer-logo">
            <img src={logoSvg} alt="MealMate Logo" className="footer-logo-img" />
            <span className="footer-brand-title">Meal<span className="brand-accent">Mate</span></span>
          </div>
          <p className="footer-description">
            Your personalized meal planner and intelligent health management companion.
            Eat well, track smarter, and achieve your wellness goals.
          </p>
        </div>

        <div className="footer-links-group">
          <div className="footer-col">
            <h4 className="footer-col-title">Platform</h4>
            <ul>
              <li><Link to="/dashboard">Dashboard</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/register">Create Account</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">Features (Coming Soon)</h4>
            <ul>
              <li><span>Custom Meal Plans</span></li>
              <li><span>Calorie & Macro Tracker</span></li>
              <li><span>Smart Grocery Lists</span></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4 className="footer-col-title">Nutrition Philosophy</h4>
            <ul>
              <li><span>Fresh & Whole Ingredients</span></li>
              <li><span>Balanced Macronutrients</span></li>
              <li><span>Sustainable Habits</span></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {currentYear} MealMate. Personalized Meal Planner & Health Management System. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
