/**
 * cookingMethods.js
 * Comprehensive cooking methods guide for MealMate.
 * Explains meaning, execution, optimal use cases, and healthy cooking considerations.
 */
'use strict';

const COOKING_METHODS = [
  {
    id: 'steaming',
    name: 'Steaming',
    icon: '💨',
    meaning: 'Cooking food gently using the vapor emitted by boiling water, without submersing the food directly in water.',
    how_to: 'Bring 1-2 inches of water to a vigorous boil in a pot or steamer. Place food in a perforated basket above the water level, cover tightly with a lid, and steam on medium-high heat for the specified duration.',
    when_to_use: 'Ideal for delicate foods like idlis, dumplings, vegetables (broccoli, carrots, peas), lentils, fish, and sprouts.',
    healthy_considerations: 'One of the healthiest culinary methods available. Because food does not contact cooking liquid, water-soluble vitamins (such as vitamins C and B-complex) and phytochemicals are preserved with zero added fat.',
  },
  {
    id: 'boiling',
    name: 'Boiling',
    icon: '🍲',
    meaning: 'Cooking food completely submerged in a boiling liquid (water, broth, or stock) maintained at its boiling point (100°C / 212°F).',
    how_to: 'Fill a pot with sufficient water to cover the food. Bring to a rolling boil, add salt or aromatics if desired, add the food, and maintain a steady bubbling boil until tender.',
    when_to_use: 'Best for whole grains, rice, pasta, hardy lentils (dal), eggs, potatoes, and foundational soup broths.',
    healthy_considerations: 'Avoid prolonged boiling of vegetables as water-soluble nutrients can leach into the water. Whenever possible, reuse the nutrient-rich cooking broth for soups, gravies, or kneading dough.',
  },
  {
    id: 'grilling',
    name: 'Grilling',
    icon: '🔥',
    meaning: 'Cooking food on a rack or ridged pan directly over or under intense dry radiant heat.',
    how_to: 'Preheat grill or cast-iron grill pan until very hot. Lightly brush food with a thin layer of high smoke-point oil, season well, place on grates, and sear each side without frequent flipping until distinct grill marks form.',
    when_to_use: 'Excellent for paneer tikka, tofu slabs, bell peppers, zucchini, lean chicken breast, and fish fillets.',
    healthy_considerations: 'Allows excess fat to drip away from food. Use marinades with lemon juice, yogurt, and herbs (such as rosemary and oregano) to prevent excessive charring and retain moisture.',
  },
  {
    id: 'roasting',
    name: 'Roasting',
    icon: '🌰',
    meaning: 'Cooking food uncovered in an oven or heavy iron pan using dry circulating hot air at medium-high temperatures (180°C–220°C).',
    how_to: 'Cut vegetables or proteins into uniform pieces. Toss with a measured teaspoon of oil, sea salt, and spices. Spread in a single layer on a parchment-lined baking sheet or heavy kadai, ensuring space between pieces, and roast until caramelized.',
    when_to_use: 'Perfect for roasted chana, mixed nuts, root vegetables (sweet potatoes, beets), cauliflower florets, and whole poultry.',
    healthy_considerations: 'Concentrates natural sugars and flavors through caramelization without needing sugary glazes or heavy sauces. Keep oil measured with a teaspoon rather than pouring directly from a bottle.',
  },
  {
    id: 'baking',
    name: 'Baking',
    icon: '🥖',
    meaning: 'Cooking food in an enclosed oven surrounded by uniform dry heat, typically at lower temperatures than roasting (160°C–190°C).',
    how_to: 'Preheat oven thoroughly. Prepare batters or doughs using whole-grain or unrefined flours, pour into lightly lined or greased bakeware, place in center rack, and bake until a skewer inserted in the center emerges clean.',
    when_to_use: 'Used for whole wheat breads, healthy muffins, oat bakes, casserole bakes, and stuffed vegetables.',
    healthy_considerations: 'Substitute refined fats like butter with unsweetened Greek yogurt, applesauce, or mashed bananas to reduce calories and saturated fat without sacrificing moistness.',
  },
  {
    id: 'sauteing',
    name: 'Sautéing',
    icon: '🍳',
    meaning: 'Cooking food quickly in a wide, shallow pan using a very small amount of hot oil over medium-high heat while tossing or stirring.',
    how_to: 'Heat pan first, then add 1 teaspoon of healthy oil. Once oil shimmers, add aromatics (ginger, garlic, onions) followed by thinly sliced vegetables or proteins. Stir continuously for 3-6 minutes so ingredients remain crisp-tender.',
    when_to_use: 'Ideal for tempering spices (tadka), upma vegetables, bhurji, leafy greens (spinach, methi), and mushroom sautés.',
    healthy_considerations: 'Preserves vibrant natural color and crunch (al dente texture), keeping antioxidant levels high. A non-stick or well-seasoned iron pan minimizes oil requirements to just 1 teaspoon per portion.',
  },
  {
    id: 'stir-frying',
    name: 'Stir-Frying',
    icon: '🥢',
    meaning: 'A high-heat, rapid cooking technique where bite-sized ingredients are cooked in a wok while being constantly stirred and tossed.',
    how_to: 'Prep and measure all sauces and ingredients before starting. Heat wok until lightly smoking. Add a thin swirl of oil, immediately add dense vegetables first, followed by quick-cooking greens and proteins, tossing constantly for 2-4 minutes.',
    when_to_use: 'Best for vegetable fried brown rice, Asian-style greens, tofu stir-fries, and crunchy vegetable medleys.',
    healthy_considerations: 'Because cooking duration is minimal, heat-sensitive vitamins and phytonutrients are retained. Use low-sodium soy sauce and vegetable stock to deglaze rather than adding extra oil.',
  },
];

module.exports = {
  COOKING_METHODS,
};
