/**
 * ShoppingAppLinks.jsx
 * Day 6 – Smart Grocery List Management System
 *
 * Provides quick access to popular Indian grocery delivery apps:
 * - Blinkit (10-minute delivery)
 * - Zepto (Instant grocery)
 * - Swiggy Instamart (Quick commerce)
 * - BigBasket (Supermarket & organic produce)
 *
 * Includes:
 * - Direct app redirection with search links
 * - Copy formatted grocery list to clipboard
 * - Transparent redirection disclaimer
 */
import React, { useState } from 'react';
import { SHOPPING_APPS } from '../../services/groceryService';

const ShoppingAppLinks = ({ listName = 'MealMate Grocery List', items = [] }) => {
  const [copySuccess, setCopySuccess] = useState(false);

  const handleCopyList = () => {
    if (!items || items.length === 0) return;

    let text = `🛒 MealMate Shopping List: ${listName}\n`;
    text += `Generated on: ${new Date().toLocaleDateString()}\n`;
    text += `-------------------------------------------\n`;

    // Group by category for copy
    const byCategory = {};
    items.forEach((item) => {
      const cat = item.category || 'Other Items';
      if (!byCategory[cat]) byCategory[cat] = [];
      byCategory[cat].push(item);
    });

    Object.keys(byCategory).forEach((cat) => {
      text += `\n[ ${cat} ]\n`;
      byCategory[cat].forEach((item) => {
        const check = item.is_purchased ? '[x]' : '[ ]';
        text += `${check} ${item.ingredient_name} – ${item.quantity} ${item.unit}\n`;
      });
    });

    text += `\n-------------------------------------------\n`;
    text += `Track your healthy meals on MealMate! 🌱`;

    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 3000);
      })
      .catch((err) => {
        console.error('Failed to copy to clipboard', err);
      });
  };

  return (
    <div className="shopping-apps-card">
      <div className="shopping-apps-header">
        <div>
          <h3>
            <span>🛍️</span> Quick Grocery Shopping Apps (India)
          </h3>
          <p>
            Search ingredients or order your groceries directly through India's leading quick-commerce delivery platforms.
          </p>
        </div>

        <button
          type="button"
          className="btn-copy-list"
          onClick={handleCopyList}
          disabled={!items || items.length === 0}
          title="Copy organized grocery list to clipboard"
        >
          {copySuccess ? '✓ Copied to Clipboard!' : '📋 Copy Full Grocery List'}
        </button>
      </div>

      <div className="shopping-apps-grid">
        {SHOPPING_APPS.map((app) => (
          <a
            key={app.key}
            href={app.getSearchUrl(items.length > 0 ? items[0].ingredient_name : 'groceries')}
            target="_blank"
            rel="noopener noreferrer"
            className="app-redirect-box"
            style={{ backgroundColor: app.color, color: app.textColor }}
            title={`Open ${app.name} in a new tab`}
          >
            <div className="app-info-block">
              <span className="app-icon-symbol">{app.icon}</span>
              <div>
                <div className="app-name-title">{app.name}</div>
                <div className="app-badge-desc">{app.badge}</div>
              </div>
            </div>
            <span className="app-arrow-icon">↗</span>
          </a>
        ))}
      </div>

      <div className="shopping-disclaimer">
        ℹ️ <strong>External App Notice:</strong> Clicking any shopping app opens their official website or search portal in a new tab. MealMate redirects safely and never adds unauthorized items or claims external cart placement without supported APIs.
      </div>
    </div>
  );
};

export default ShoppingAppLinks;
