/**
 * healthyTips.js
 * Rule-based healthy cooking recommendations engine for MealMate.
 * Provides actionable, culinary suggestions tailored to recipe categories, ingredients, and goals.
 */
'use strict';

const GENERAL_HEALTHY_PRINCIPLES = [
  {
    title: 'Measure Oil with a Spoon',
    category: 'Lipid Management',
    description: 'Always measure cooking oils and ghee using a teaspoon rather than pouring freely from the bottle. A single tablespoon contains approximately 120 kcal.',
  },
  {
    title: 'Steam or Roast Over Deep-Frying',
    category: 'Cooking Technique',
    description: 'Whenever possible, prepare dishes using steaming, baking, or light roasting rather than deep-frying to preserve delicate micronutrients and avoid harmful oxidation products.',
  },
  {
    title: 'Double the Non-Starchy Vegetables',
    category: 'Fiber Enhancement',
    description: 'Enhance bulk and micronutrient density by adding extra colorful vegetables (carrots, capsicum, spinach, peas) to grain and pulse dishes to lower overall glycemic load.',
  },
  {
    title: 'Flavor with Fresh Herbs & Acid',
    category: 'Sodium Reduction',
    description: 'Use freshly squeezed lemon juice, amchur, coriander, mint, and toasted cumin to elevate flavors naturally while keeping sodium intake in check.',
  },
  {
    title: 'Choose Whole & Unpolished Grains',
    category: 'Complex Carbohydrates',
    description: 'Substitute polished grains with whole-wheat, oats, brown rice, or native millets (ragi, foxtail) for sustained satiety and steady energy release.',
  },
];

/**
 * Derives recipe-specific recommendations based on recipe attributes and ingredients.
 * @param {object} recipe - Full recipe row including ingredients list
 * @param {object} profile - Optional user profile (dietary preferences, restrictions, health goal)
 * @returns {Array<object>} List of tailored recommendations
 */
const getTailoredRecommendations = (recipe, profile = null) => {
  const recommendations = [];

  if (!recipe) return GENERAL_HEALTHY_PRINCIPLES.slice(0, 3);

  const ingNames = (recipe.ingredients || []).map((i) => (i.name || '').toLowerCase());
  const recipeName = (recipe.name || '').toLowerCase();
  const desc = (recipe.description || '').toLowerCase();

  // 1. Oil / Fat moderation rule
  const hasOilOrGhee = ingNames.some((n) => n.includes('oil') || n.includes('ghee') || n.includes('butter'));
  if (hasOilOrGhee) {
    recommendations.push({
      title: 'Minimize Cooking Fat for This Dish',
      icon: '🫒',
      tip: 'Use a non-stick or well-seasoned iron pan and measure oil strictly with a teaspoon (1 tsp = ~40 kcal). Consider an oil spray bottle for even coverage with minimal fat.',
      benefit: 'Reduces caloric density by up to 150 kcal per serving while maintaining authentic aroma.',
    });
  }

  // 2. Grain substitution / fiber boost rule
  const hasWhiteGrains = ingNames.some((n) => n.includes('rice') || n.includes('rava') || n.includes('maida') || n.includes('flour'));
  if (hasWhiteGrains) {
    recommendations.push({
      title: 'Upgrade Grains to Complex Carbohydrates',
      icon: '🌾',
      tip: 'Substitute or blend white grains with brown basmati rice, rolled oats, or foxtail millet to triple dietary fiber content and maintain steady blood sugar.',
      benefit: 'Increases dietary fiber and supports prolonged satiety.',
    });
  }

  // 3. Sodium / Salt control rule
  const hasSalt = ingNames.some((n) => n.includes('salt') || n.includes('chaat masala'));
  if (hasSalt) {
    recommendations.push({
      title: 'Season with Citrus & Herbs Before Adding More Salt',
      icon: '🍋',
      tip: 'Before adding additional salt, finish with fresh lemon juice and chopped coriander. The natural citric acid stimulates taste buds, reducing the perceived need for sodium.',
      benefit: 'Helps support healthy blood pressure without muting vibrant flavors.',
    });
  }

  // 4. Steaming recommendation for breakfast / snack items
  if (recipe.category === 'Breakfast' || recipe.category === 'Snacks') {
    recommendations.push({
      title: 'Preserve Heat-Sensitive Micronutrients',
      icon: '💨',
      tip: 'Keep cooking times under 15 minutes when steaming or boiling vegetables and batters to retain vitamins C and B-complex.',
      benefit: 'Maximizes antioxidant retention and ensures tender, vibrant texture.',
    });
  }

  // 5. Protein enrichment for vegetarian lunch / dinner
  if (recipe.dietary_type === 'Vegetarian' || recipe.dietary_type === 'Vegan') {
    const hasHighProtein = ingNames.some((n) => n.includes('dal') || n.includes('paneer') || n.includes('sprouts') || n.includes('tofu'));
    if (!hasHighProtein) {
      recommendations.push({
        title: 'Pair with a Lean Protein Source',
        icon: '💪',
        tip: 'Complement this meal with a side of sprouted moong salad, roasted chana, or a bowl of yellow dal to achieve a balanced macronutrient ratio.',
        benefit: 'Promotes muscle preservation and keeps you feeling full longer.',
      });
    }
  }

  // 6. User profile personalization rule (if user has restrictions)
  if (profile && Array.isArray(profile.food_restrictions)) {
    if (profile.food_restrictions.includes('Fried Foods')) {
      recommendations.push({
        title: 'Zero-Frying Preparation',
        icon: '✨',
        tip: 'Ensure this recipe is prepared strictly via dry pan roasting or steaming as per your profile preference against fried foods.',
        benefit: 'Completely avoids trans-fats and excessive oil absorption.',
      });
    }
    if (profile.food_restrictions.includes('Excess Sugar')) {
      recommendations.push({
        title: 'Zero Added Refined Sugar',
        icon: '🍯',
        tip: 'Avoid adding jaggery or table sugar to this dish. Rely exclusively on the natural sweetness of sautéed onions, carrots, and whole spices.',
        benefit: 'Prevents glycemic spikes and supports clean energy.',
      });
    }
  }

  // Ensure at least 3 tips are returned
  if (recommendations.length < 3) {
    GENERAL_HEALTHY_PRINCIPLES.forEach((gp) => {
      if (recommendations.length < 4 && !recommendations.some((r) => r.title === gp.title)) {
        recommendations.push({
          title: gp.title,
          icon: '🥗',
          tip: gp.description,
          benefit: gp.category,
        });
      }
    });
  }

  return recommendations;
};

module.exports = {
  GENERAL_HEALTHY_PRINCIPLES,
  getTailoredRecommendations,
};
