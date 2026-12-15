/**
 * NutritionGoals – Goal configuration modal and targets overview.
 */
import React, { useState, useEffect } from 'react';

export default function NutritionGoals({ targetData, onSaveGoals, onClose }) {
  const currentTargets = targetData?.targets || {
    calories: 2000,
    protein: 80,
    carbohydrates: 250,
    fat: 65,
    fiber: 28,
  };

  const [calories, setCalories] = useState(currentTargets.calories);
  const [protein, setProtein] = useState(currentTargets.protein);
  const [carbs, setCarbs] = useState(currentTargets.carbohydrates);
  const [fat, setFat] = useState(currentTargets.fat);
  const [fiber, setFiber] = useState(currentTargets.fiber);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (targetData?.targets) {
      setCalories(targetData.targets.calories);
      setProtein(targetData.targets.protein);
      setCarbs(targetData.targets.carbohydrates);
      setFat(targetData.targets.fat);
      setFiber(targetData.targets.fiber);
    }
  }, [targetData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSaveGoals({
      calories_target: Number(calories),
      protein_target: Number(protein),
      carbohydrates_target: Number(carbs),
      fat_target: Number(fat),
      fiber_target: Number(fiber),
    });
    setSaving(false);
  };

  return (
    <div className="nutrition-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="nutrition-modal">
        <h2>⚙️ Configure Daily Nutrition Targets</h2>
        <p style={{ fontSize: '0.82rem', color: '#718096', marginTop: 0, marginBottom: 16 }}>
          All targets are non-medical estimates for personal meal planning. Update your desired daily macronutrient goals below.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group-custom" style={{ marginBottom: 12 }}>
            <label>Daily Calorie Target (kcal)</label>
            <input
              type="number"
              className="form-control-custom"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              min="800"
              max="6000"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <div className="form-group-custom">
              <label>Protein Target (g)</label>
              <input
                type="number"
                step="0.5"
                className="form-control-custom"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                min="20"
                max="300"
                required
              />
            </div>
            <div className="form-group-custom">
              <label>Carbohydrates Target (g)</label>
              <input
                type="number"
                step="0.5"
                className="form-control-custom"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                min="30"
                max="600"
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
            <div className="form-group-custom">
              <label>Total Fat Target (g)</label>
              <input
                type="number"
                step="0.5"
                className="form-control-custom"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                min="10"
                max="250"
                required
              />
            </div>
            <div className="form-group-custom">
              <label>Dietary Fiber Target (g)</label>
              <input
                type="number"
                step="0.5"
                className="form-control-custom"
                value={fiber}
                onChange={(e) => setFiber(e.target.value)}
                min="5"
                max="80"
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button
              type="button"
              className="btn-nav-date"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-nav-date"
              style={{ background: '#2E7D32', color: '#ffffff', borderColor: '#2E7D32' }}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Targets'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
