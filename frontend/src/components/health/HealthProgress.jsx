/**
 * HealthProgress – Consolidated Overview Progress Cards for the Top of Dashboard.
 */
import React from 'react';

export default function HealthProgress({ dailyData, weightHistory = [] }) {
  const { consumed = {}, targets = {}, percentages = {} } = dailyData || {};

  const currentWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].weight : (consumed.current_weight_kg || '—');

  return (
    <div className="overview-grid">
      {/* 1. Calories */}
      <div className="overview-card">
        <div className="overview-card-header">
          <span className="overview-card-title">Calories</span>
          <span className="overview-card-icon">🔥</span>
        </div>
        <div className="overview-card-value">
          {consumed.calories || 0} <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>kcal</span>
        </div>
        <div className="overview-card-sub">
          Target: {targets.target_calories || 2000} kcal ({percentages.calories || 0}%)
        </div>
        <div className="overview-progress-bar">
          <div
            className="overview-progress-fill fill-green"
            style={{ width: `${Math.min(100, percentages.calories || 0)}%` }}
          />
        </div>
      </div>

      {/* 2. Protein */}
      <div className="overview-card">
        <div className="overview-card-header">
          <span className="overview-card-title">Protein</span>
          <span className="overview-card-icon">💪</span>
        </div>
        <div className="overview-card-value">
          {consumed.protein || 0} <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>g</span>
        </div>
        <div className="overview-card-sub">
          Target: {targets.target_protein || 0}g ({percentages.protein || 0}%)
        </div>
        <div className="overview-progress-bar">
          <div
            className="overview-progress-fill fill-orange"
            style={{ width: `${Math.min(100, percentages.protein || 0)}%` }}
          />
        </div>
      </div>

      {/* 3. Water */}
      <div className="overview-card">
        <div className="overview-card-header">
          <span className="overview-card-title">Water</span>
          <span className="overview-card-icon">💧</span>
        </div>
        <div className="overview-card-value">
          {consumed.water_ml || 0} <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>ml</span>
        </div>
        <div className="overview-card-sub">
          Goal: {targets.water_goal_ml || 2500} ml ({percentages.water || 0}%)
        </div>
        <div className="overview-progress-bar">
          <div
            className="overview-progress-fill fill-blue"
            style={{ width: `${Math.min(100, percentages.water || 0)}%` }}
          />
        </div>
      </div>

      {/* 4. Steps */}
      <div className="overview-card">
        <div className="overview-card-header">
          <span className="overview-card-title">Steps</span>
          <span className="overview-card-icon">👟</span>
        </div>
        <div className="overview-card-value">
          {(consumed.steps || 0).toLocaleString()}
        </div>
        <div className="overview-card-sub">
          Goal: {(targets.step_goal || 8000).toLocaleString()} ({percentages.steps || 0}%)
        </div>
        <div className="overview-progress-bar">
          <div
            className="overview-progress-fill fill-purple"
            style={{ width: `${Math.min(100, percentages.steps || 0)}%` }}
          />
        </div>
      </div>

      {/* 5. Weight */}
      <div className="overview-card">
        <div className="overview-card-header">
          <span className="overview-card-title">Weight</span>
          <span className="overview-card-icon">⚖️</span>
        </div>
        <div className="overview-card-value">
          {currentWeight !== '—' ? `${currentWeight} kg` : 'Not recorded'}
        </div>
        <div className="overview-card-sub">
          {weightHistory.length > 1 ? `Entries: ${weightHistory.length} logs` : 'Profile Reference'}
        </div>
        <div className="overview-progress-bar">
          <div
            className="overview-progress-fill fill-green"
            style={{ width: currentWeight !== '—' ? '100%' : '0%' }}
          />
        </div>
      </div>
    </div>
  );
}
