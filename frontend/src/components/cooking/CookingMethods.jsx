/**
 * CookingMethods.jsx
 * Day 5 – Module D: Cooking Method Explanation
 *
 * Explains 7 core cooking techniques:
 * Boiling, Steaming, Grilling, Roasting, Baking, Sautéing, Stir-frying
 * Displays: Meaning, How to perform, When to use, and Healthy cooking considerations.
 */
import React, { useState, useEffect } from 'react';
import { getCookingMethods } from '../../services/cookingService';

const CookingMethods = () => {
  const [methods, setMethods] = useState([]);
  const [activeMethodId, setActiveMethodId] = useState('steaming');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchMethods = async () => {
      try {
        const res = await getCookingMethods();
        if (isMounted && res.success && Array.isArray(res.data)) {
          setMethods(res.data);
          if (res.data.length > 0) {
            setActiveMethodId(res.data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load cooking methods:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMethods();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="assistant-section-card methods-card">
        <div className="sub-loading-box">
          <div className="assistant-spinner"></div>
          <span>Loading cooking methods reference...</span>
        </div>
      </div>
    );
  }

  const activeMethod = methods.find((m) => m.id === activeMethodId) || methods[0];

  return (
    <div className="assistant-section-card methods-card">
      <div className="assistant-card-header">
        <div className="card-title-group">
          <span className="card-icon">📖</span>
          <div>
            <h3 className="assistant-card-title">Essential Cooking Methods Guide</h3>
            <p className="assistant-card-sub">
              Master core culinary techniques, optimal ingredient pairings, and health considerations.
            </p>
          </div>
        </div>
      </div>

      {/* Methods Tabs Strip */}
      <div className="methods-tabs-bar" role="tablist">
        {methods.map((method) => (
          <button
            key={method.id}
            type="button"
            role="tab"
            aria-selected={activeMethodId === method.id}
            className={`method-tab-btn ${activeMethodId === method.id ? 'active' : ''}`}
            onClick={() => setActiveMethodId(method.id)}
          >
            <span className="method-tab-icon">{method.icon}</span>
            <span className="method-tab-name">{method.name}</span>
          </button>
        ))}
      </div>

      {/* Active Method Detail Panel */}
      {activeMethod && (
        <div className="method-detail-panel">
          <div className="method-detail-header">
            <span className="method-detail-icon">{activeMethod.icon}</span>
            <div>
              <h4 className="method-detail-title">{activeMethod.name} Technique</h4>
              <p className="method-meaning-text">{activeMethod.meaning}</p>
            </div>
          </div>

          <div className="method-detail-grid">
            {/* How to Perform */}
            <div className="method-info-card">
              <h5 className="method-info-title">
                <span>🔪</span>
                <span>How to Perform It</span>
              </h5>
              <p className="method-info-text">{activeMethod.how_to}</p>
            </div>

            {/* When to Use */}
            <div className="method-info-card">
              <h5 className="method-info-title">
                <span>🥘</span>
                <span>When to Use It</span>
              </h5>
              <p className="method-info-text">{activeMethod.when_to_use}</p>
            </div>

            {/* Healthy Considerations */}
            <div className="method-info-card highlight-health">
              <h5 className="method-info-title">
                <span>🌿</span>
                <span>Healthy Cooking Considerations</span>
              </h5>
              <p className="method-info-text">{activeMethod.healthy_considerations}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CookingMethods;
