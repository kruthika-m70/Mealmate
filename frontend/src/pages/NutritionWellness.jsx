/**
 * NutritionWellness.jsx
 * Unified Nutrition & Wellness Hub for MealMate
 * Combines Nutrition Management (primary daily tracker, macros, micros, meals)
 * with Health Tips & Wellness Insights (secondary collapsible/toggle section).
 */
import React, { useState } from 'react';
import NutritionManagement from './NutritionManagement';
import HealthTips from './HealthTips';
import '../styles/nutritionManagement.css';
import '../styles/healthTips.css';

const NutritionWellness = () => {
  const [activeTab, setActiveTab] = useState('nutrition'); // 'nutrition' | 'wellness'
  const [showTipsCompanion, setShowTipsCompanion] = useState(false);

  return (
    <div className="nutrition-wellness-wrapper" style={{ minHeight: '100vh', backgroundColor: '#F9FBF7' }}>
      {/* Top Hub Navigation Bar */}
      <div
        className="wellness-hub-banner"
        style={{
          background: 'linear-gradient(135deg, #1B5E20 0%, #2E7D32 60%, #388E3C 100%)',
          color: '#ffffff',
          padding: '1.25rem 2rem',
          boxShadow: '0 4px 12px rgba(46, 125, 50, 0.2)',
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div>
            <h1
              style={{
                fontSize: '1.55rem',
                fontWeight: 800,
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                letterSpacing: '-0.01em',
              }}
            >
              <span>🥗</span> Nutrition &amp; Wellness Hub
            </h1>
            <p style={{ margin: '0.35rem 0 0', color: '#E8F5E9', fontSize: '0.9rem' }}>
              Track daily macronutrients, log meals, and explore personalized health &amp; hydration insights.
            </p>
          </div>

          {/* Quick Section Switcher */}
          <div
            style={{
              display: 'flex',
              gap: '0.4rem',
              background: 'rgba(255, 255, 255, 0.15)',
              padding: '0.35rem',
              borderRadius: '10px',
            }}
          >
            <button
              type="button"
              onClick={() => setActiveTab('nutrition')}
              style={{
                border: 'none',
                background: activeTab === 'nutrition' ? '#ffffff' : 'transparent',
                color: activeTab === 'nutrition' ? '#1B5E20' : '#ffffff',
                fontWeight: 700,
                padding: '0.5rem 1.15rem',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.88rem',
                transition: 'all 0.2s ease',
              }}
            >
              <span>🥗</span> Daily Nutrition (Primary)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('wellness')}
              style={{
                border: 'none',
                background: activeTab === 'wellness' ? '#ffffff' : 'transparent',
                color: activeTab === 'wellness' ? '#1B5E20' : '#ffffff',
                fontWeight: 700,
                padding: '0.5rem 1.15rem',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.88rem',
                transition: 'all 0.2s ease',
              }}
            >
              <span>💡</span> Health Tips &amp; Insights
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="wellness-hub-body">
        {activeTab === 'nutrition' ? (
          <div>
            <NutritionManagement />

            {/* Collapsible Health Tips Companion Drawer */}
            <div
              style={{
                maxWidth: '1200px',
                margin: '1.5rem auto 3rem',
                padding: '0 1rem',
              }}
            >
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #E2E8F0',
                  borderRadius: '14px',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                  overflow: 'hidden',
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowTipsCompanion(!showTipsCompanion)}
                  style={{
                    width: '100%',
                    padding: '1.15rem 1.5rem',
                    background: '#F8FAFC',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: '#1E293B',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span>💡</span>
                    <span>Daily Health Tips &amp; Wellness Insights (Companion Section)</span>
                  </span>
                  <span style={{ color: '#64748B', fontSize: '0.88rem' }}>
                    {showTipsCompanion ? '▲ Collapse' : '▼ Expand'}
                  </span>
                </button>

                {showTipsCompanion && (
                  <div style={{ padding: '1rem', borderTop: '1px solid #E2E8F0' }}>
                    <HealthTips />
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ padding: '1.5rem 0' }}>
            <HealthTips />
          </div>
        )}
      </div>
    </div>
  );
};

export default NutritionWellness;
