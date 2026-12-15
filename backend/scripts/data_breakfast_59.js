/**
 * 59 Unique Breakfast Recipes for MealMate Expansion
 */
const helper = (name, desc, type, prep, cook, cal, p, c, f, fib, ings, instr, tips, restr = []) => ({
  name,
  description: desc,
  category: 'Breakfast',
  dietary_type: type,
  image_url: `/images/recipes/breakfast/${name}.jpg`,
  preparation_time: prep,
  cooking_time: cook,
  servings: 2,
  calories: cal,
  protein: p,
  carbohydrates: c,
  fat: f,
  fiber: fib,
  saturated_fat: parseFloat((f * 0.25).toFixed(2)),
  sugar: parseFloat((c * 0.08).toFixed(2)),
  sodium: 220,
  calcium: 50,
  iron: 2.5,
  potassium: 300,
  vitamin_a: 30,
  vitamin_c: 12,
  instructions: instr,
  cooking_tips: tips,
  allergen_verification_status: 'Unverified',
  restriction_tags: restr,
  is_active: 1,
  ingredients: ings,
});

const breakfastRecipes = [
  helper(
    "Moong Dal Palak Cheela",
    "Savory crepes made with soaked yellow moong dal, finely chopped spinach, ginger, and green chilies.",
    "Vegan", 15, 12, 210, 11.5, 32.0, 3.5, 5.8,
    [
      { name: "Yellow Moong Dal", quantity: "1", unit: "cup" },
      { name: "Spinach", quantity: "1", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Cumin Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Soak dal for 3 hours and blend with ginger and chilli.", "Fold in chopped spinach, cumin and salt.", "Cook thin crepes on heated skillet until golden.", "Flip and finish for 1 minute.", "Serve hot with mint chutney."],
    ["Use tender baby spinach for mild flavor.", "Do not make batter overly watery."]
  ),
  helper(
    "Barnyard Millet Upma",
    "Fluffy, wholesome barnyard millet upma infused with mustard seeds, curry leaves, ginger, and diced vegetables.",
    "Vegan", 10, 15, 235, 6.2, 42.0, 4.2, 6.5,
    [
      { name: "Barnyard Millet", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Curry Leaves", quantity: "6", unit: "pieces" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Rinse barnyard millet thoroughly and drain.", "Sauté mustard seeds, curry leaves, and vegetables in oil.", "Add 2.5 cups water and salt, bringing to boil.", "Stir in millet, cover and cook on low for 12 minutes.", "Fluff gently with fork before serving."],
    ["Dry roast millet lightly for separate fluffy grains.", "Rest for 5 minutes after cooking."]
  ),
  helper(
    "Foxtail Millet Khichdi",
    "Comforting, nutrient-rich one-pot khichdi prepared with foxtail millet, yellow lentils, and mild turmeric tempering.",
    "Vegan", 10, 20, 245, 9.0, 44.0, 3.5, 7.2,
    [
      { name: "Foxtail Millet", quantity: "0.75", unit: "cup" },
      { name: "Yellow Moong Dal", quantity: "0.25", unit: "cup" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Cumin Seeds", quantity: "1", unit: "tsp" },
      { name: "Turmeric Powder", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Rinse millet and dal thoroughly.", "Sauté cumin, tomatoes, and turmeric in cooker.", "Add millet, dal, 3.5 cups water, and salt.", "Pressure cook for 3 whistles.", "Stir gently and serve hot."],
    ["Soaking millet for 20 minutes softens texture.", "Adjust water for desired porridge consistency."]
  ),
  helper(
    "Quinoa Vegetable Upma",
    "Protein-dense South Indian style upma substituting semolina with organic quinoa and fresh garden vegetables.",
    "Vegan", 10, 15, 220, 8.5, 36.0, 4.5, 5.2,
    [
      { name: "Quinoa", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "0.5", unit: "cup" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Rinse quinoa in fine mesh sieve.", "Temper mustard seeds, ginger, and sauté vegetables.", "Add 2 cups water and salt, bringing to boil.", "Stir in quinoa, cover and cook for 12 minutes.", "Finish with fresh lemon juice and coriander."],
    ["Rinsing removes natural saponin bitterness.", "Let stand covered 5 minutes after cooking."]
  ),
  helper(
    "Ragi Vermicelli Upma",
    "Steamed finger millet vermicelli lightly tossed with crunchy mustard tempering, green chilies, and roasted peanuts.",
    "Vegan", 10, 10, 215, 5.5, 40.0, 3.8, 6.0,
    [
      { name: "Ragi Vermicelli", quantity: "1.5", unit: "cups" },
      { name: "Peanuts", quantity: "2", unit: "tbsp" },
      { name: "Onion", quantity: "0.5", unit: "cup" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Curry Leaves", quantity: "6", unit: "pieces" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Soak ragi vermicelli in cold water for 2 minutes and drain.", "Steam for 5 minutes in steamer.", "Temper mustard, peanuts, curry leaves, and onions in pan.", "Fold in steamed vermicelli gently with salt.", "Serve warm."],
    ["Do not soak beyond 2 minutes to prevent breaking.", "Steam thoroughly for fluffy strands."],
    ["Peanuts"]
  ),
  helper(
    "Oats Moong Dal Idli",
    "Soft steamed savory cakes prepared with powdered rolled oats and ground yellow lentils, naturally fermented.",
    "Vegan", 20, 12, 190, 8.0, 33.0, 2.2, 4.5,
    [
      { name: "Rolled Oats", quantity: "1", unit: "cup" },
      { name: "Yellow Moong Dal", quantity: "0.5", unit: "cup" },
      { name: "Carrot", quantity: "0.25", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Salt", quantity: "0.5", unit: "tsp" }
    ],
    ["Roast oats lightly and powder coarsely.", "Grind soaked moong dal into smooth batter.", "Mix oats, dal paste, grated carrot, and salt.", "Pour into greased idli cavities and steam for 12 minutes.", "Demold and serve with chutney."],
    ["Rest batter 10 minutes before steaming.", "Serve immediately while warm."]
  ),
  helper(
    "Bajra Methi Khakhra with Curd",
    "Crispy roasted pearl millet flatbreads spiced with dried fenugreek leaves, served alongside plain probiotic curd.",
    "Vegetarian", 15, 15, 230, 7.5, 38.0, 5.5, 6.2,
    [
      { name: "Bajra Flour", quantity: "1", unit: "cup" },
      { name: "Fenugreek Leaves", quantity: "2", unit: "tbsp" },
      { name: "Carom Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Salt", quantity: "0.5", unit: "tsp" }
    ],
    ["Mix bajra flour, methi, carom seeds, and salt.", "Knead stiff dough with warm water.", "Roll paper-thin rounds and roast on low tawa.", "Press continuously with cloth until crisp.", "Serve with fresh curd."],
    ["Kneading with warm water improves elasticity.", "Press gently for uniform golden crispness."],
    ["Dairy"]
  ),
  helper(
    "Jowar Vegetable Roti",
    "Gluten-free sorghum flatbread infused with finely shredded bottle gourd, coriander, and roasted cumin.",
    "Vegan", 15, 12, 205, 5.8, 41.0, 2.0, 6.5,
    [
      { name: "Jowar Flour", quantity: "1", unit: "cup" },
      { name: "Bottle Gourd", quantity: "0.5", unit: "cup" },
      { name: "Coriander Leaves", quantity: "2", unit: "tbsp" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Cumin Seeds", quantity: "0.5", unit: "tsp" }
    ],
    ["Mix jowar flour, grated bottle gourd, coriander, and cumin.", "Knead soft dough with warm water.", "Pat out thin flatbreads on damp cloth.", "Cook on hot tawa on both sides until done.", "Serve hot with tomato chutney."],
    ["Use hot water for easy dough rolling.", "Cook on high heat initially then medium."]
  ),
  helper(
    "Methi Thepla with Green Chutney",
    "Classic Gujarati flatbreads infused with fresh fenugreek leaves, yogurt, and whole spices, paired with spicy mint chutney.",
    "Vegetarian", 15, 12, 240, 6.5, 39.0, 6.5, 5.0,
    [
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Fresh Methi Leaves", quantity: "1", unit: "cup" },
      { name: "Curd", quantity: "2", unit: "tbsp" },
      { name: "Carom Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Combine wheat flour, washed methi, curd, carom seeds, and salt.", "Knead into smooth soft dough.", "Roll into thin discs.", "Cook on medium skillet brushing lightly with oil.", "Serve warm with mint chutney."],
    ["Yogurt keeps the theplas soft for hours.", "Wash fenugreek thoroughly to eliminate dirt."],
    ["Gluten-containing foods", "Dairy"]
  ),
  helper(
    "Vegetable Poha Cutlet",
    "Pan-roasted savory patties made with flattened rice, mashed green peas, grated carrots, and roasted cumin.",
    "Vegan", 15, 15, 220, 5.2, 38.0, 5.0, 4.8,
    [
      { name: "Poha", quantity: "1", unit: "cup" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Rinse poha and drain completely.", "Mash boiled peas and mix with softened poha and carrots.", "Shape into round patties.", "Pan-sear with minimal oil until golden brown.", "Serve hot with coriander dip."],
    ["Drain poha immediately to avoid mushiness.", "Cook on medium heat for crisp exterior."]
  ),
  helper(
    "Amaranth Almond Porridge",
    "Warm, comforting amaranth grain porridge simmered with almond milk, a touch of cinnamon, and sliced figs.",
    "Vegan", 5, 20, 230, 7.0, 38.0, 5.5, 5.2,
    [
      { name: "Amaranth Grain", quantity: "0.5", unit: "cup" },
      { name: "Almond Milk", quantity: "1.5", unit: "cups" },
      { name: "Cinnamon Powder", quantity: "0.25", unit: "tsp" },
      { name: "Almonds", quantity: "1", unit: "tbsp" },
      { name: "Dried Fig", quantity: "2", unit: "pieces" }
    ],
    ["Combine amaranth grain with 1.5 cups water and bring to simmer.", "Cook covered on low for 18 minutes until creamy.", "Stir in almond milk and cinnamon powder.", "Garnish with sliced almonds and figs.", "Serve warm."],
    ["Stir occasionally to avoid sticking at base.", "Add almond milk at the end to preserve nutrients."],
    ["Nuts"]
  ),
  helper(
    "Sweet Corn Dalia",
    "Cracked wheat porridge cooked with sweet corn kernels, ginger, and fresh green chili tempering.",
    "Vegan", 10, 15, 225, 6.8, 43.0, 3.2, 5.5,
    [
      { name: "Broken Wheat", quantity: "0.75", unit: "cup" },
      { name: "Sweet Corn", quantity: "0.5", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Cumin Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Dry roast broken wheat until aromatic.", "Temper cumin and ginger in a cooker with oil.", "Add sweet corn and roasted dalia with 2.5 cups water.", "Pressure cook for 3 whistles.", "Stir and serve hot."],
    ["Roasting dalia prevents it from becoming sticky.", "Fresh sweet corn adds natural sweetness."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Sprouted Horsegram Sundal",
    "High-protein South Indian morning sundal prepared with sprouted horsegram, mustard seeds, curry leaves, and grated coconut.",
    "Vegan", 10, 15, 210, 12.0, 31.0, 4.0, 7.5,
    [
      { name: "Sprouted Horsegram", quantity: "1", unit: "cup" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Curry Leaves", quantity: "6", unit: "pieces" },
      { name: "Grated Coconut", quantity: "2", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Pressure cook sprouted horsegram with salt until soft.", "Heat oil in pan and crackle mustard seeds and curry leaves.", "Add cooked horsegram and toss on high heat.", "Turn off flame and finish with grated coconut.", "Serve warm."],
    ["Sprouting increases protein bioavailability.", "Do not overcook horsegram to retain pleasant bite."]
  ),
  helper(
    "Green Pea Poha",
    "Light flattened rice breakfast tossed with tender sweet green peas, turmeric, mustard seeds, and lemon juice.",
    "Vegan", 10, 10, 215, 5.8, 39.0, 4.2, 4.8,
    [
      { name: "Poha", quantity: "1.5", unit: "cups" },
      { name: "Green Peas", quantity: "0.75", unit: "cup" },
      { name: "Onion", quantity: "0.5", unit: "cup" },
      { name: "Turmeric Powder", quantity: "0.25", unit: "tsp" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Rinse poha and set aside in strainer.", "Sauté mustard seeds, onions, and peas in oil until tender.", "Add turmeric, salt, and drained poha.", "Toss gently on low heat for 3 minutes.", "Drizzle lemon juice and serve."],
    ["Steam green peas first if using mature fresh peas.", "Toss gently to keep poha grains whole."]
  ),
  helper(
    "Mixed Sprouts Thepla",
    "Nutrient-dense flatbread made by kneading coarsely ground mixed sprouts into whole wheat dough with carom seeds.",
    "Vegetarian", 15, 12, 235, 8.5, 38.0, 5.0, 6.0,
    [
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Mixed Sprouts", quantity: "0.75", unit: "cup" },
      { name: "Curd", quantity: "2", unit: "tbsp" },
      { name: "Carom Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Coarsely crush mixed sprouts with green chilli.", "Mix with wheat flour, curd, carom seeds, and salt.", "Knead soft dough and roll into medium discs.", "Cook on tawa until golden brown spots appear.", "Serve hot with curd."],
    ["Coarse grinding gives good texture without tearing dough.", "Curd helps retain tenderness."],
    ["Gluten-containing foods", "Dairy"]
  ),
  helper(
    "Kodo Millet Pongal",
    "Wholesome South Indian breakfast dish cooked with kodo millet, yellow moong dal, crushed black pepper, and ginger.",
    "Vegan", 10, 20, 240, 8.5, 42.0, 4.0, 6.8,
    [
      { name: "Kodo Millet", quantity: "0.75", unit: "cup" },
      { name: "Yellow Moong Dal", quantity: "0.25", unit: "cup" },
      { name: "Black Pepper", quantity: "1", unit: "tsp" },
      { name: "Ginger", quantity: "1", unit: "tbsp" },
      { name: "Cumin Seeds", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Roast dal lightly and wash along with kodo millet.", "Pressure cook with 4 cups water and salt for 4 whistles.", "Temper cumin, black pepper, and minced ginger in oil.", "Pour tempering into hot pongal and mix well.", "Serve warm with coconut chutney."],
    ["Crush peppercorns coarsely rather than grinding into fine powder.", "Consistency should be soft and porridge-like."]
  ),
  helper(
    "Brown Rice Idli with Sambar",
    "Steamed fiber-rich brown rice and urad dal cakes paired with a vegetable-packed lentil sambar.",
    "Vegan", 20, 15, 200, 6.8, 38.0, 2.0, 4.8,
    [
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Whole Urad Dal", quantity: "0.5", unit: "cup" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Drumstick", quantity: "0.5", unit: "cup" },
      { name: "Sambar Powder", quantity: "1", unit: "tbsp" }
    ],
    ["Soak brown rice and urad dal separately for 5 hours.", "Grind into batter and ferment overnight.", "Pour into greased idli molds and steam for 14 minutes.", "Simmer vegetables, dal, and sambar powder for accompaniment.", "Serve hot."],
    ["Brown rice requires longer soaking than white rice.", "Allow 2 extra minutes of steaming."]
  ),
  helper(
    "Beetroot Ragi Dosa",
    "Vibrant crimson fermented crepes made from finger millet flour, grated beetroot, and rice batter.",
    "Vegan", 15, 10, 210, 5.0, 40.0, 3.2, 5.5,
    [
      { name: "Ragi Flour", quantity: "0.75", unit: "cup" },
      { name: "Beetroot", quantity: "0.5", unit: "cup" },
      { name: "Rice Flour", quantity: "0.25", unit: "cup" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Purée grated beetroot with green chilli and water.", "Whisk ragi flour, rice flour, beetroot purée, and salt into pouring batter.", "Spread ladleful on hot griddle into a thin crepe.", "Drizzle drops of oil and cook until edges lift.", "Serve crisp with coconut chutney."],
    ["Rice flour gives crispness to ragi batter.", "Ensure griddle is uniformly hot."]
  ),
  helper(
    "Carrot Moong Dal Idli",
    "Light and fluffy steamed lentil cakes enriched with finely grated juicy carrots and fresh cilantro.",
    "Vegan", 15, 12, 195, 8.2, 34.0, 2.2, 4.6,
    [
      { name: "Yellow Moong Dal", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Coriander Leaves", quantity: "2", unit: "tbsp" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Salt", quantity: "0.5", unit: "tsp" }
    ],
    ["Grind soaked moong dal into medium thick paste.", "Fold in grated carrot, ginger, cilantro, and salt.", "Pour into molds and steam for 12 minutes.", "Let cool for 2 minutes and demold.", "Serve with tomato dip."],
    ["Grated carrots add moisture and natural sweetness.", "Do not overmix after adding carrots."]
  ),
  helper(
    "Zucchini Tomato Toast",
    "Toasted artisan sourdough bread topped with thinly sliced zucchini, juicy cherry tomatoes, and fresh basil.",
    "Vegan", 10, 8, 190, 6.0, 32.0, 4.0, 4.5,
    [
      { name: "Whole Grain Bread", quantity: "2", unit: "slices" },
      { name: "Zucchini", quantity: "0.5", unit: "cup" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.25", unit: "tsp" }
    ],
    ["Toast bread slices until golden brown.", "Sauté zucchini slices and tomatoes in olive oil for 3 minutes.", "Season with black pepper and sea salt.", "Mound vegetables onto warm toast.", "Serve immediately."],
    ["Sauté on high heat to prevent zucchini from turning watery.", "Use hearty sourdough or whole wheat bread."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Chia Coconut Pudding with Mango",
    "Overnight chia pudding soaked in creamy coconut milk and topped with fresh sweet Alphonso mango cubes.",
    "Vegan", 10, 0, 220, 4.5, 28.0, 10.5, 7.5,
    [
      { name: "Chia Seeds", quantity: "3", unit: "tbsp" },
      { name: "Coconut Milk", quantity: "1", unit: "cup" },
      { name: "Mango", quantity: "0.5", unit: "cup" },
      { name: "Cardamom Powder", quantity: "0.25", unit: "tsp" }
    ],
    ["Whisk chia seeds and cardamom into coconut milk in a mason jar.", "Rest for 15 minutes, whisk again, and refrigerate overnight.", "Top with freshly diced ripe mango.", "Serve chilled."],
    ["Whisking twice prevents seeds clumping at the bottom.", "Naturally sweet ripe mango eliminates need for added sugar."]
  ),
  helper(
    "Avocado Flaxseed Toast",
    "Crushed ripe avocado with lime and roasted ground flaxseeds spread over toasted whole wheat multigrain loaf.",
    "Vegan", 5, 5, 215, 6.0, 24.0, 11.0, 6.2,
    [
      { name: "Whole Wheat Bread", quantity: "2", unit: "slices" },
      { name: "Avocado", quantity: "0.5", unit: "piece" },
      { name: "Flaxseeds", quantity: "1", unit: "tbsp" },
      { name: "Lemon Juice", quantity: "1", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.25", unit: "tsp" }
    ],
    ["Toast bread slices until crisp.", "Mash avocado with lemon juice, salt, and pepper.", "Spread avocado evenly on toasts.", "Sprinkle roasted ground flaxseeds on top.", "Serve fresh."],
    ["Grinding flaxseeds enhances nutrient absorption.", "Lemon juice preserves bright green avocado color."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Buckwheat Vegetable Pancakes",
    "Nutty gluten-free buckwheat flour pancakes packed with grated carrots, bell peppers, and fresh coriander.",
    "Vegan", 15, 12, 210, 6.5, 36.0, 4.2, 5.0,
    [
      { name: "Buckwheat Flour", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Capsicum", quantity: "0.5", unit: "cup" },
      { name: "Coriander Leaves", quantity: "2", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Mix buckwheat flour with grated vegetables, salt, and water.", "Whisk into a smooth pancake batter.", "Pour ladleful onto medium hot nonstick tawa.", "Cook both sides until golden brown.", "Serve warm with mint chutney."],
    ["Rest batter 5 minutes for buckwheat starch to hydrate.", "Keep heat moderate for thorough cooking."]
  ),
  helper(
    "Little Millet Lemon Rice",
    "Fragrant South Indian breakfast rice prepared with fluffy little millet, mustard, roasted peanuts, and fresh lemon juice.",
    "Vegan", 10, 15, 240, 6.0, 42.0, 5.5, 5.8,
    [
      { name: "Little Millet", quantity: "1", unit: "cup" },
      { name: "Peanuts", quantity: "2", unit: "tbsp" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Turmeric Powder", quantity: "0.25", unit: "tsp" },
      { name: "Lemon Juice", quantity: "2", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Cook little millet in 2 cups water until fluffy and spread to cool.", "Heat oil and splutter mustard seeds, peanuts, and turmeric.", "Turn off heat, stir in lemon juice and salt.", "Gently fold cooled millet into the tempering.", "Serve at room temperature."],
    ["Cooling the millet prevents grains from breaking.", "Add lemon juice off the flame to avoid bitterness."],
    ["Peanuts"]
  ),
  helper(
    "Spinach Oats Waffles",
    "Crisp golden waffles prepared with blended whole rolled oats, puréed baby spinach, and a hint of garlic.",
    "Vegetarian", 10, 10, 220, 8.0, 34.0, 5.5, 4.8,
    [
      { name: "Rolled Oats", quantity: "1", unit: "cup" },
      { name: "Spinach", quantity: "1", unit: "cup" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Baking Powder", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Blend oats, spinach, curd, baking powder, and salt into thick batter.", "Preheat waffle maker and brush with oil.", "Pour batter and cook for 5-6 minutes until crisp.", "Carefully remove waffle and serve with yogurt dip."],
    ["Ensure waffle iron is fully preheated before pouring.", "Eat immediately for best crispness."],
    ["Dairy"]
  ),
  helper(
    "Spiced Tofu Paratha",
    "Wholesome whole wheat flatbread stuffed with crumbled firm tofu spiced with roasted cumin, amchur, and green chilies.",
    "Vegan", 20, 12, 250, 11.0, 36.0, 6.5, 5.2,
    [
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Tofu", quantity: "100", unit: "g" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Amchur Powder", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Knead soft dough from whole wheat flour and water.", "Mash tofu and season with green chilli, amchur, and cumin.", "Stuff dough balls with tofu filling and roll into parathas.", "Cook on hot tawa brushing lightly with oil.", "Serve hot with green chutney."],
    ["Squeeze excess moisture from tofu before crumbling.", "Do not overfill to avoid tearing."],
    ["Gluten-containing foods", "Soy"]
  ),
  helper(
    "Chickpea Flour Scramble",
    "Eggless high-protein scramble prepared with seasoned chickpea flour, onions, tomatoes, and fresh herbs.",
    "Vegan", 10, 10, 195, 9.5, 26.0, 5.0, 4.5,
    [
      { name: "Besan", quantity: "0.75", unit: "cup" },
      { name: "Onion", quantity: "0.5", unit: "cup" },
      { name: "Tomato", quantity: "0.5", unit: "cup" },
      { name: "Turmeric Powder", quantity: "0.25", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Whisk besan with water into a thin slurry.", "Sauté onions, tomatoes, and turmeric in oil.", "Pour besan liquid and scramble continuously over medium heat.", "Cook until clumps form and texture resembles scrambled eggs.", "Garnish with fresh coriander."],
    ["Stir constantly to avoid sticking to bottom.", "Cook on medium-low for soft texture."]
  ),
  helper(
    "Steamed Corn Methi Dumplings",
    "Nutritious Gujarati-style muthia prepared with fresh fenugreek leaves, yellow cornmeal, and ginger tempering.",
    "Vegan", 15, 18, 205, 5.5, 38.0, 3.8, 5.5,
    [
      { name: "Cornmeal", quantity: "1", unit: "cup" },
      { name: "Fresh Methi Leaves", quantity: "1", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Mix cornmeal, chopped methi leaves, ginger, and salt with water.", "Shape into cylindrical rolls.", "Steam in a steamer for 15 minutes until firm.", "Slice rolls and temper with mustard seeds in oil.", "Serve warm."],
    ["Test with a knife; it should come out clean when cooked.", "Tempering gives a light exterior crispness."]
  ),
  helper(
    "Tomato Basil Bruschetta Toast",
    "Toasted whole grain baguette slices rubbed with garlic and piled with diced ripe tomatoes and fresh sweet basil.",
    "Vegan", 10, 6, 180, 5.0, 30.0, 4.5, 3.8,
    [
      { name: "Whole Grain Bread", quantity: "2", unit: "slices" },
      { name: "Tomato", quantity: "2", unit: "pieces" },
      { name: "Fresh Basil", quantity: "2", unit: "tbsp" },
      { name: "Garlic", quantity: "1", unit: "clove" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Toast bread slices until golden crisp.", "Rub a cut clove of garlic over warm toast.", "Toss diced tomatoes with torn basil, olive oil, and salt.", "Spoon tomato mixture over toasts.", "Serve fresh."],
    ["Use ripe vine tomatoes for best sweetness.", "Assemble right before serving to maintain crunch."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Coconut Rice Porridge with Nuts",
    "Fragrant rice porridge slow-cooked in coconut milk, seasoned with green cardamom and garnished with toasted pistachios.",
    "Vegan", 5, 20, 240, 4.5, 38.0, 8.0, 3.0,
    [
      { name: "Brown Rice", quantity: "0.5", unit: "cup" },
      { name: "Coconut Milk", quantity: "1", unit: "cup" },
      { name: "Cardamom Powder", quantity: "0.25", unit: "tsp" },
      { name: "Pistachios", quantity: "1", unit: "tbsp" },
      { name: "Jaggery", quantity: "1", unit: "tbsp" }
    ],
    ["Cook brown rice with water until very soft.", "Stir in coconut milk, jaggery, and cardamom powder.", "Simmer for 8 minutes until creamy and fragrant.", "Garnish with toasted pistachios.", "Serve warm."],
    ["Mash rice lightly for a creamier consistency.", "Keep heat low after adding coconut milk."],
    ["Nuts"]
  ),
  helper(
    "Apple Walnut Steel Cut Oats",
    "Nutritious steel cut oats simmered until tender, topped with sautéed cinnamon apple slices and crunchy chopped walnuts.",
    "Vegan", 5, 20, 235, 6.5, 39.0, 6.5, 5.5,
    [
      { name: "Steel Cut Oats", quantity: "0.5", unit: "cup" },
      { name: "Apple", quantity: "1", unit: "piece" },
      { name: "Walnuts", quantity: "1", unit: "tbsp" },
      { name: "Cinnamon Powder", quantity: "0.5", unit: "tsp" }
    ],
    ["Simmer steel cut oats in 2 cups water for 20 minutes.", "Sauté sliced apple with cinnamon in a separate small pan.", "Spoon cooked oatmeal into a bowl.", "Top with warm cinnamon apples and chopped walnuts.", "Serve hot."],
    ["Steel cut oats provide a pleasant chewy texture.", "Toast walnuts lightly for intense aroma."],
    ["Nuts", "Gluten-containing foods"]
  ),
  helper(
    "Banana Chia Overnight Oats",
    "Rolled oats soaked overnight with mashed ripe banana, chia seeds, and plant milk for an effortless nutritious breakfast.",
    "Vegan", 5, 0, 225, 6.0, 41.0, 4.5, 6.5,
    [
      { name: "Rolled Oats", quantity: "0.5", unit: "cup" },
      { name: "Banana", quantity: "1", unit: "piece" },
      { name: "Chia Seeds", quantity: "1", unit: "tbsp" },
      { name: "Almond Milk", quantity: "0.75", unit: "cup" }
    ],
    ["Mash half the banana in a jar with fork.", "Add oats, chia seeds, and almond milk, stirring well.", "Refrigerate overnight for at least 6 hours.", "Top with remaining sliced banana before serving.", "Enjoy chilled."],
    ["Ripe spotted bananas provide natural sweetness.", "Use rolled oats for optimal overnight texture."],
    ["Nuts"]
  ),
  helper(
    "Blueberry Almond Porridge",
    "Whole oat porridge simmered to a creamy finish, swirled with crushed wild blueberries and slivered raw almonds.",
    "Vegan", 5, 10, 215, 6.5, 36.0, 5.5, 5.0,
    [
      { name: "Rolled Oats", quantity: "0.5", unit: "cup" },
      { name: "Blueberries", quantity: "0.5", unit: "cup" },
      { name: "Almonds", quantity: "1", unit: "tbsp" },
      { name: "Almond Milk", quantity: "1", unit: "cup" }
    ],
    ["Cook oats in almond milk for 6-8 minutes until thick.", "Stir in half of the blueberries until they release their color.", "Pour into bowl and top with remaining fresh blueberries and almonds.", "Serve warm."],
    ["Frozen blueberries work just as well as fresh.", "Slivered almonds add satisfying crunch."],
    ["Nuts"]
  ),
  helper(
    "Mixed Seed Fruit Bowl",
    "Refreshing bowl of diced seasonal fruits sprinkled with roasted pumpkin seeds, sunflower seeds, and chia seeds.",
    "Vegan", 10, 0, 185, 4.5, 32.0, 5.5, 5.5,
    [
      { name: "Apple", quantity: "0.5", unit: "cup" },
      { name: "Papaya", quantity: "0.5", unit: "cup" },
      { name: "Pomegranate Seeds", quantity: "0.25", unit: "cup" },
      { name: "Pumpkin Seeds", quantity: "1", unit: "tbsp" },
      { name: "Chia Seeds", quantity: "1", unit: "tsp" }
    ],
    ["Chop seasonal fruits into bite-sized pieces.", "Combine fruits in a breakfast bowl.", "Scatter roasted pumpkin seeds, chia seeds, and pomegranate arils.", "Toss with a squeeze of fresh lime juice.", "Serve immediately."],
    ["Assemble just before eating to keep seeds crunchy.", "Vary fruit selection according to season."]
  ),
  helper(
    "Vegetable Rava Idli with Sambar",
    "Steamed semolina savory cakes dotted with mustard seeds, grated carrots, and green chilies, served with lentil vegetable sambar.",
    "Vegetarian", 15, 12, 210, 6.0, 36.0, 4.5, 3.8,
    [
      { name: "Semolina", quantity: "1", unit: "cup" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Roast semolina lightly in a pan with mustard seeds.", "Mix with curd, grated carrots, salt, and water.", "Rest batter for 10 minutes.", "Steam in idli stand for 12 minutes on medium heat.", "Serve hot with vegetable sambar."],
    ["Resting batter allows semolina to absorb curd properly.", "Do not over-steam to keep idlis soft."],
    ["Gluten-containing foods", "Dairy"]
  ),
  helper(
    "Peanut Butter Banana Toast",
    "Toasted whole wheat bread slices slathered with pure peanut butter and layered with ripe banana coins and cinnamon.",
    "Vegan", 5, 4, 230, 8.0, 32.0, 8.5, 4.5,
    [
      { name: "Whole Wheat Bread", quantity: "2", unit: "slices" },
      { name: "Peanut Butter", quantity: "2", unit: "tbsp" },
      { name: "Banana", quantity: "1", unit: "piece" },
      { name: "Cinnamon Powder", quantity: "0.25", unit: "tsp" }
    ],
    ["Toast whole wheat bread until crisp.", "Spread natural peanut butter evenly across both slices.", "Layer sliced banana rounds on top.", "Dust with ground cinnamon.", "Serve immediately."],
    ["Choose unsweetened natural peanut butter.", "Lightly toast bread so it stays sturdy under toppings."],
    ["Peanuts", "Gluten-containing foods"]
  ),
  helper(
    "Spinach Moong Dal Pancakes",
    "Wholesome savory pancakes crafted with blended green moong sprouts, spinach purée, and cumin seasoning.",
    "Vegan", 15, 10, 205, 10.5, 30.0, 3.5, 6.0,
    [
      { name: "Sprouted Moong", quantity: "1", unit: "cup" },
      { name: "Spinach", quantity: "1", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Cumin Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Blend sprouted moong and spinach with ginger and salt.", "Whisk batter to smooth pouring consistency.", "Pour onto medium hot nonstick pan.", "Cook for 2 minutes on each side until golden.", "Serve warm with chutney."],
    ["Sprouted moong makes the pancake easier to digest.", "Add a pinch of hing for digestive ease."]
  ),
  helper(
    "Roasted Vegetable Breakfast Wrap",
    "Whole wheat tortilla rolled with roasted bell peppers, zucchini, baby spinach, and seasoned hummus.",
    "Vegan", 15, 10, 230, 7.0, 37.0, 6.0, 5.5,
    [
      { name: "Whole Wheat Tortilla", quantity: "1", unit: "piece" },
      { name: "Capsicum", quantity: "0.5", unit: "cup" },
      { name: "Zucchini", quantity: "0.5", unit: "cup" },
      { name: "Hummus", quantity: "2", unit: "tbsp" },
      { name: "Spinach", quantity: "0.5", unit: "cup" }
    ],
    ["Sauté bell pepper and zucchini slices in a dry skillet.", "Warm the whole wheat tortilla on tawa.", "Spread hummus along center of tortilla.", "Layer roasted vegetables and fresh spinach leaves.", "Roll tightly, slice in half, and serve."],
    ["Warming tortilla makes it pliable and easy to wrap.", "Keep vegetable slices uniform for neat rolling."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Mushroom Bell Pepper Sauté on Toast",
    "Sautéed button mushrooms and sweet tri-color bell peppers seasoned with oregano and piled high on garlic toast.",
    "Vegan", 10, 8, 185, 6.5, 28.0, 4.5, 4.0,
    [
      { name: "Whole Wheat Bread", quantity: "2", unit: "slices" },
      { name: "Mushroom", quantity: "1", unit: "cup" },
      { name: "Capsicum", quantity: "0.5", unit: "cup" },
      { name: "Garlic", quantity: "1", unit: "clove" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Toast bread slices with garlic rub.", "Sauté mushrooms and capsicum in olive oil on high heat.", "Season with dried oregano, salt, and pepper.", "Spoon vegetables generously over warm toast.", "Serve immediately."],
    ["Cook mushrooms on high heat to avoid liquid build-up.", "Do not salt mushrooms until they begin to brown."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Spiced Oatmeal with Dates and Flax",
    "Rolled oats simmered with cinnamon and cardamom, naturally sweetened with chopped Medjool dates and topped with flaxseeds.",
    "Vegan", 5, 10, 225, 6.0, 42.0, 4.0, 5.8,
    [
      { name: "Rolled Oats", quantity: "0.75", unit: "cup" },
      { name: "Dates", quantity: "3", unit: "pieces" },
      { name: "Flaxseeds", quantity: "1", unit: "tbsp" },
      { name: "Cinnamon Powder", quantity: "0.5", unit: "tsp" }
    ],
    ["Simmer oats in 1.5 cups water with chopped dates.", "Cook for 8 minutes until creamy.", "Stir in cinnamon powder.", "Transfer to bowl and top with ground flaxseeds.", "Serve hot."],
    ["Cooking dates with oats releases natural sweetness into the porridge.", "Ground flaxseeds offer superior absorption compared to whole seeds."]
  ),
  helper(
    "Sweet Potato Roti with Mint Dip",
    "Soft unleavened flatbread prepared with mashed boiled sweet potatoes, whole wheat flour, and roasted cumin.",
    "Vegan", 15, 12, 220, 5.0, 44.0, 2.5, 5.0,
    [
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Sweet Potato", quantity: "0.75", unit: "cup" },
      { name: "Cumin Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Green Chilli", quantity: "1", unit: "piece" }
    ],
    ["Mash boiled sweet potato until completely smooth.", "Knead with whole wheat flour, cumin, and salt into soft dough.", "Roll out thin rotis and cook on hot griddle.", "Turn over when bubbles appear and cook both sides.", "Serve warm with mint dip."],
    ["Sweet potatoes add natural moisture so little water is needed for kneading.", "Keep griddle hot for soft rotis."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Warm Millet Milk Porridge",
    "Creamy millet porridge gently simmered in low-fat dairy milk, scented with crushed cardamom and topped with toasted almonds.",
    "Vegetarian", 5, 15, 235, 8.0, 38.0, 5.5, 4.5,
    [
      { name: "Foxtail Millet", quantity: "0.5", unit: "cup" },
      { name: "Low Fat Milk", quantity: "1.5", unit: "cups" },
      { name: "Cardamom Powder", quantity: "0.25", unit: "tsp" },
      { name: "Almonds", quantity: "1", unit: "tbsp" }
    ],
    ["Simmer washed millet in 1 cup water until tender.", "Add milk and cardamom powder, cooking on low for 6 minutes.", "Stir until creamy porridge consistency is achieved.", "Garnish with toasted almonds.", "Serve warm."],
    ["Pre-cook millet in water first before adding milk to prevent curdling.", "Stir constantly on low heat."],
    ["Dairy", "Nuts"]
  ),

  // 43-51: Eggetarian Breakfasts
  helper(
    "Boiled Egg Avocado Toast",
    "Toasted whole grain bread layered with seasoned mashed avocado and topped with sliced hard-boiled eggs and chili flakes.",
    "Eggetarian", 10, 8, 260, 13.0, 24.0, 12.5, 5.2,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Whole Grain Bread", quantity: "2", unit: "slices" },
      { name: "Avocado", quantity: "0.5", unit: "piece" },
      { name: "Lemon Juice", quantity: "1", unit: "tsp" },
      { name: "Chilli Flakes", quantity: "0.25", unit: "tsp" }
    ],
    ["Boil eggs for 8 minutes, cool in ice water, peel and slice.", "Toast bread slices until golden brown.", "Mash avocado with lemon juice, salt, and pepper.", "Spread avocado on toast and arrange egg slices on top.", "Sprinkle chilli flakes and serve."],
    ["Ice bath shock makes eggs easy to peel cleanly.", "Slice eggs using a clean wet knife."],
    ["Eggs", "Gluten-containing foods"]
  ),
  helper(
    "Egg White Vegetable Frittata",
    "Fluffy baked egg white skillet packed with bell peppers, baby spinach, onions, and fresh parsley.",
    "Eggetarian", 10, 15, 190, 18.0, 10.0, 4.5, 3.0,
    [
      { name: "Egg", quantity: "4", unit: "pieces" },
      { name: "Spinach", quantity: "1", unit: "cup" },
      { name: "Capsicum", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "0.25", unit: "cup" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Separate egg whites and whisk until frothy.", "Sauté onions, capsicum, and spinach in an ovenproof skillet.", "Pour whisked egg whites evenly over vegetables.", "Cook on stove for 3 minutes until edges set.", "Finish under broiler for 4 minutes until puffed.", "Slice into wedges and serve."],
    ["Whisking whites vigorously creates light fluffy texture.", "Use oven-safe skillet like cast iron."],
    ["Eggs"]
  ),
  helper(
    "Poached Egg over Sautéed Spinach",
    "Perfect soft-poached farm eggs resting on a bed of garlic-sautéed spinach with whole grain toast.",
    "Eggetarian", 10, 6, 210, 14.0, 18.0, 9.0, 3.8,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Spinach", quantity: "2", unit: "cups" },
      { name: "Whole Grain Bread", quantity: "1", unit: "slice" },
      { name: "Garlic", quantity: "1", unit: "clove" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Sauté minced garlic and spinach in olive oil until wilted.", "Poach eggs in gently simmering water with vinegar for 3 minutes.", "Toast whole grain bread slice.", "Mound spinach onto toast and top with poached eggs.", "Season with salt and pepper and serve."],
    ["Fresh eggs hold together best during poaching.", "A dash of vinegar in poaching water prevents white from spreading."],
    ["Eggs", "Gluten-containing foods"]
  ),
  helper(
    "Scrambled Egg Wrap with Capsicum",
    "Soft scrambled eggs cooked with diced tri-color bell peppers, rolled in a warm whole wheat flatbread.",
    "Eggetarian", 10, 8, 255, 15.0, 26.0, 9.5, 4.0,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Whole Wheat Tortilla", quantity: "1", unit: "piece" },
      { name: "Capsicum", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "0.25", unit: "cup" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Beat eggs with salt and black pepper.", "Sauté onions and diced capsicum in oil for 2 minutes.", "Pour beaten eggs and scramble gently on low heat.", "Warm tortilla on skillet.", "Spoon scrambled eggs into tortilla, roll snugly, and serve."],
    ["Cook eggs on low heat and take off heat slightly soft.", "Warm tortilla prevents cracking when rolled."],
    ["Eggs", "Gluten-containing foods"]
  ),
  helper(
    "Tomato Bell Pepper Shakshuka",
    "Traditional Mediterranean breakfast of eggs gently poached in a simmering spiced tomato, garlic, and bell pepper sauce.",
    "Eggetarian", 10, 15, 220, 13.0, 18.0, 10.0, 4.5,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Tomato", quantity: "2", unit: "pieces" },
      { name: "Capsicum", quantity: "1", unit: "piece" },
      { name: "Garlic", quantity: "2", unit: "cloves" },
      { name: "Cumin Powder", quantity: "0.5", unit: "tsp" }
    ],
    ["Sauté garlic, capsicum, and chopped tomatoes with cumin and paprika.", "Simmer until sauce thickens into rich gravy.", "Create 2 small wells in sauce with a spoon.", "Crack an egg gently into each well.", "Cover pan and simmer for 5-6 minutes until whites set but yolks remain runny.", "Garnish with parsley and serve."],
    ["Simmer covered on low heat so eggs poach evenly.", "Serve straight from the pan with crusty toast."],
    ["Eggs"]
  ),
  helper(
    "Sunny Side Up Egg on Rye Toast",
    "Crispy toasted artisan rye bread topped with a gently pan-fried sunny side up egg and cracked black peppercorns.",
    "Eggetarian", 5, 5, 200, 11.0, 20.0, 8.0, 3.5,
    [
      { name: "Egg", quantity: "1", unit: "piece" },
      { name: "Rye Bread", quantity: "1", unit: "slice" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.25", unit: "tsp" },
      { name: "Salt", quantity: "0.25", unit: "tsp" }
    ],
    ["Toast rye bread until crisp and warm.", "Heat olive oil in non-stick skillet on low heat.", "Crack egg gently into skillet.", "Cook undisturbed until whites are fully opaque and edges crisp.", "Slide onto toast, season with pepper and salt, and serve."],
    ["Cook on gentle heat to avoid rubbery egg whites.", "Cover skillet for 1 minute if top white is too soft."],
    ["Eggs", "Gluten-containing foods"]
  ),
  helper(
    "Egg Onion Uttapam",
    "Thick fermented rice and lentil pancake topped with spiced beaten egg, chopped red onions, and green chilies.",
    "Eggetarian", 10, 12, 245, 12.0, 34.0, 6.0, 4.2,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Dosa Batter", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "0.5", unit: "cup" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Spread thick layer of dosa batter on hot griddle.", "Sprinkle finely chopped onions and green chillies on top.", "Pour beaten seasoned egg over the batter.", "Drizzle oil around edges, flip and cook egg side until set.", "Serve hot with tomato chutney."],
    ["Pour beaten egg gently so it coats the uttapam evenly.", "Cook on medium heat to ensure batter cooks through."],
    ["Eggs"]
  ),
  helper(
    "Egg Methi Paratha",
    "Whole wheat flatbread dough layered with fresh fenugreek leaves and stuffed with seasoned scrambled eggs.",
    "Eggetarian", 15, 12, 260, 13.0, 33.0, 8.0, 4.8,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Fresh Methi Leaves", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "0.25", unit: "cup" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Knead wheat flour and chopped methi leaves into soft dough.", "Scramble eggs lightly with onions, green chillies, and salt.", "Roll out dough, place scrambled egg filling, and seal edges.", "Roll out gently into paratha.", "Roast on hot tawa brushing with oil until golden.", "Serve hot with curd."],
    ["Let scrambled eggs cool completely before stuffing.", "Roll with light hands to prevent egg spilling out."],
    ["Eggs", "Gluten-containing foods"]
  ),
  helper(
    "Baked Egg in Avocado Cup",
    "Ripe avocado halved and pitted, filled with a fresh egg and baked until whites are set and yolk is warm and runny.",
    "Eggetarian", 5, 15, 230, 9.0, 9.0, 18.0, 6.5,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Avocado", quantity: "1", unit: "piece" },
      { name: "Chilli Flakes", quantity: "0.25", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.25", unit: "tsp" }
    ],
    ["Preheat oven to 200°C.", "Cut avocado in half and remove pit; scoop out a little extra flesh to fit eggs.", "Crack an egg gently into each avocado half.", "Place in baking dish to balance securely.", "Bake for 14-16 minutes until egg whites are set.", "Garnish with pepper and chilli flakes and serve."],
    ["Use a muffin tin to hold avocado halves upright while baking.", "Season right out of the oven."],
    ["Eggs"]
  ),

  // 52-59: Non-Vegetarian Breakfasts
  helper(
    "Grilled Chicken Breakfast Sausage with Eggs",
    "Lean grilled chicken sausages served alongside sunny side eggs and grilled cherry tomatoes.",
    "Non-Vegetarian", 10, 12, 280, 24.0, 8.0, 16.0, 2.0,
    [
      { name: "Chicken Sausage", quantity: "2", unit: "pieces" },
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Score chicken sausages lightly and grill on skillet for 8 minutes.", "Pan-fry eggs sunny side up in same pan.", "Sear cherry tomatoes alongside until skins blister.", "Plate sausages with eggs and tomatoes.", "Serve warm with toast."],
    ["Use lean chicken sausages with minimal added preservatives.", "Grill on medium heat for juicy sausages."],
    ["Eggs"]
  ),
  helper(
    "Smoked Salmon Whole Wheat Bagel",
    "Toasted whole wheat bagel layered with light cream cheese, delicate smoked salmon slices, capers, and cucumber.",
    "Non-Vegetarian", 10, 0, 290, 21.0, 32.0, 8.5, 4.2,
    [
      { name: "Whole Wheat Bagel", quantity: "1", unit: "piece" },
      { name: "Smoked Salmon", quantity: "60", unit: "g" },
      { name: "Cream Cheese", quantity: "1", unit: "tbsp" },
      { name: "Cucumber", quantity: "0.25", unit: "cup" },
      { name: "Dill Leaves", quantity: "1", unit: "tsp" }
    ],
    ["Slice bagel in half and toast until golden.", "Spread light cream cheese over warm bagel halves.", "Layer thinly sliced cucumber and smoked salmon ribbons.", "Garnish with fresh dill and capers.", "Serve immediately."],
    ["Toast bagel just before assembling to retain contrast with chilled salmon.", "A squeeze of fresh lemon juice cuts through richness."],
    ["Fish", "Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Shredded Chicken Toast with Herbs",
    "Poached and shredded lean chicken breast tossed with Greek yogurt, dijon mustard, and celery on toasted rye.",
    "Non-Vegetarian", 10, 10, 250, 23.0, 22.0, 6.0, 3.5,
    [
      { name: "Chicken Breast", quantity: "100", unit: "g" },
      { name: "Whole Grain Bread", quantity: "2", unit: "slices" },
      { name: "Greek Yogurt", quantity: "2", unit: "tbsp" },
      { name: "Celery", quantity: "2", unit: "tbsp" },
      { name: "Black Pepper", quantity: "0.25", unit: "tsp" }
    ],
    ["Poach chicken breast in simmering salted water for 10 minutes until done.", "Shred chicken finely using two forks.", "Toss shredded chicken with Greek yogurt, celery, and pepper.", "Pile chicken mixture onto toasted bread.", "Serve fresh."],
    ["Poach chicken with a bay leaf for enhanced aroma.", "Greek yogurt provides creamy binding with less fat than mayonnaise."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Chicken Ham and Cheese Roll",
    "Lean smoked chicken ham wrapped with low-fat cheddar and fresh lettuce leaves in a warm whole wheat tortilla.",
    "Non-Vegetarian", 5, 5, 270, 20.0, 24.0, 10.0, 3.0,
    [
      { name: "Whole Wheat Tortilla", quantity: "1", unit: "piece" },
      { name: "Chicken Ham", quantity: "2", unit: "slices" },
      { name: "Cheddar Cheese", quantity: "25", unit: "g" },
      { name: "Lettuce", quantity: "2", unit: "leaves" },
      { name: "Tomato", quantity: "0.5", unit: "piece" }
    ],
    ["Warm tortilla lightly on dry tawa.", "Layer chicken ham slices and grated cheddar along center.", "Add crisp lettuce leaves and tomato slices.", "Roll up tightly and warm on tawa for 1 minute until cheese melts slightly.", "Slice diagonally and serve."],
    ["Warming melts the cheese and binds the roll together.", "Choose nitrate-free chicken ham when available."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Chicken Keema Toast",
    "Spiced minced chicken cooked with onions, tomatoes, and aromatic garam masala, served over toasted multi-seed bread.",
    "Non-Vegetarian", 10, 15, 265, 22.0, 25.0, 8.5, 3.8,
    [
      { name: "Minced Chicken", quantity: "120", unit: "g" },
      { name: "Whole Grain Bread", quantity: "2", unit: "slices" },
      { name: "Onion", quantity: "0.5", unit: "cup" },
      { name: "Tomato", quantity: "0.5", unit: "cup" },
      { name: "Garam Masala", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Sauté onions, ginger, and garlic in oil until translucent.", "Add minced chicken and break up clumps over high heat.", "Add chopped tomato, turmeric, and garam masala.", "Cook for 10-12 minutes until keema is dry and cooked through.", "Spoon over toasted bread and serve hot."],
    ["Brown the chicken well before adding tomatoes for deeper flavor.", "Garnish with chopped mint for freshness."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Turkey Breast Spinach Wrap",
    "Thinly sliced roasted turkey breast rolled with baby spinach, sliced red onions, and honey mustard in a whole wheat wrap.",
    "Non-Vegetarian", 5, 3, 240, 22.0, 24.0, 5.5, 3.5,
    [
      { name: "Whole Wheat Tortilla", quantity: "1", unit: "piece" },
      { name: "Turkey Breast", quantity: "80", unit: "g" },
      { name: "Spinach", quantity: "1", unit: "cup" },
      { name: "Mustard Sauce", quantity: "1", unit: "tsp" },
      { name: "Onion", quantity: "0.25", unit: "cup" }
    ],
    ["Spread mustard sauce over warm whole wheat tortilla.", "Layer fresh baby spinach leaves across surface.", "Arrange roasted turkey slices and thinly sliced onions.", "Roll tightly into a neat wrap.", "Cut in half and serve."],
    ["Use lean roasted turkey breast for high-protein breakfast.", "Pack spinach tightly to keep wrap intact."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Scrambled Egg with Smoked Salmon",
    "Creamy soft scrambled eggs folded with smoked salmon ribbons and fresh chopped chives, served with rye toast.",
    "Non-Vegetarian", 5, 6, 260, 20.0, 16.0, 12.0, 2.5,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Smoked Salmon", quantity: "50", unit: "g" },
      { name: "Rye Bread", quantity: "1", unit: "slice" },
      { name: "Fresh Chives", quantity: "1", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Whisk eggs with a pinch of black pepper.", "Heat oil in non-stick skillet on low heat and pour eggs.", "Scramble gently using spatula into soft creamy folds.", "Fold in smoked salmon pieces just before removing from heat.", "Serve over toasted rye bread garnished with chives."],
    ["Remove eggs from heat slightly wet as residual heat finishes cooking.", "Salmon will gently warm in the eggs."],
    ["Fish", "Eggs", "Gluten-containing foods"]
  ),
  helper(
    "Masala Chicken Omelette",
    "Two-egg omelette filled with seasoned shredded chicken breast, green chilies, onions, and fresh coriander leaves.",
    "Non-Vegetarian", 10, 8, 275, 25.0, 6.0, 15.0, 1.8,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Chicken Breast", quantity: "60", unit: "g" },
      { name: "Onion", quantity: "0.25", unit: "cup" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Coriander Leaves", quantity: "2", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Pre-cook and shred chicken breast into thin strips.", "Whisk eggs with chopped onions, green chillies, coriander, and salt.", "Heat oil in skillet and pour egg mixture.", "Scatter shredded chicken evenly over setting omelette.", "Fold in half when bottom is golden and cook 1 minute more.", "Serve hot."],
    ["Pre-cooking chicken ensures it is tender and food-safe.", "Cook omelette on medium-low for soft texture."],
    ["Eggs"]
  )
];

module.exports = breakfastRecipes;
