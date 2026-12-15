const fs = require('fs');
const path = require('path');

const EXPANSION_DIR = path.join(__dirname, '..', 'data', 'expansion');
fs.mkdirSync(EXPANSION_DIR, { recursive: true });

const breakfast59 = [
  // 1-42: Vegetarian & Vegan
  {
    name: "Moong Dal Palak Cheela",
    description: "Savory crepes made with soaked yellow moong dal, finely chopped spinach, ginger, and green chilies.",
    category: "Breakfast",
    dietary_type: "Vegan",
    prep_time: 15,
    cook_time: 12,
    servings: 2,
    calories: 210,
    protein: 11.5,
    carbs: 32.0,
    fiber: 5.8,
    fat: 3.5,
    sat_fat: 0.5,
    sugar: 1.2,
    sodium: 210,
    calcium: 65,
    iron: 3.2,
    potassium: 380,
    vit_a: 85,
    vit_c: 18,
    instructions: [
      "Soak yellow moong dal for 3 hours, then blend with green chillies and ginger into a smooth batter.",
      "Stir finely chopped fresh spinach, cumin powder, and pink salt into the batter.",
      "Heat a cast iron tawa on medium heat and grease lightly with vegetable oil.",
      "Pour a ladleful of batter and spread into a thin circle.",
      "Cook for 2-3 minutes until golden brown, flip and cook the other side.",
      "Serve warm with fresh mint coriander chutney."
    ],
    cooking_tips: [
      "Add a tablespoon of besan if batter turns too watery.",
      "Use fresh tender baby spinach for milder taste."
    ],
    restriction_tags: [],
    ingredients: [
      { name: "Yellow Moong Dal", quantity: "1", unit: "cup" },
      { name: "Spinach", quantity: "1", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Cumin Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ]
  },
  {
    name: "Barnyard Millet Upma",
    description: "Fluffy, wholesome barnyard millet upma infused with mustard seeds, curry leaves, ginger, and diced vegetables.",
    category: "Breakfast",
    dietary_type: "Vegan",
    prep_time: 10,
    cook_time: 15,
    servings: 2,
    calories: 235,
    protein: 6.2,
    carbs: 42.0,
    fiber: 6.5,
    fat: 4.2,
    sat_fat: 0.6,
    sugar: 1.5,
    sodium: 195,
    calcium: 30,
    iron: 2.8,
    potassium: 290,
    vit_a: 45,
    vit_c: 12,
    instructions: [
      "Rinse barnyard millet thoroughly and drain completely.",
      "Heat oil in a pan, add mustard seeds, urad dal, green chillies, and curry leaves.",
      "Add finely diced carrots, green peas, and French beans, sautéing for 3 minutes.",
      "Add 2.5 cups of water and salt, bringing it to a rolling boil.",
      "Gradually stir in the millet, cover with a tight lid, and simmer on low for 10-12 minutes.",
      "Fluff with a fork and garnish with freshly chopped cilantro."
    ],
    cooking_tips: [
      "Roast the millet lightly before cooking for non-sticky grains.",
      "Maintain 1:2.5 ratio of millet to water."
    ],
    restriction_tags: [],
    ingredients: [
      { name: "Barnyard Millet", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Curry Leaves", quantity: "6", unit: "pieces" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ]
  },
  {
    name: "Foxtail Millet Khichdi",
    description: "Comforting, nutrient-rich one-pot khichdi prepared with foxtail millet, yellow lentils, and mild turmeric tempering.",
    category: "Breakfast",
    dietary_type: "Vegan",
    prep_time: 10,
    cook_time: 20,
    servings: 2,
    calories: 245,
    protein: 9.0,
    carbs: 44.0,
    fiber: 7.2,
    fat: 3.5,
    sat_fat: 0.5,
    sugar: 1.0,
    sodium: 220,
    calcium: 35,
    iron: 3.5,
    potassium: 310,
    vit_a: 50,
    vit_c: 10,
    instructions: [
      "Rinse foxtail millet and moong dal together until water runs clear.",
      "Heat vegetable oil in a pressure cooker and splutter cumin seeds and asafoetida.",
      "Add chopped tomatoes, ginger, and turmeric powder.",
      "Stir in the rinsed millet and dal, then add 3.5 cups of water and rock salt.",
      "Pressure cook on medium heat for 3 whistles, then let pressure release naturally.",
      "Stir gently and serve hot with roasted papad or lime pickle."
    ],
    cooking_tips: [
      "Soaking the millet for 20 minutes ensures softer texture.",
      "Adjust water level to achieve desired porridge consistency."
    ],
    restriction_tags: [],
    ingredients: [
      { name: "Foxtail Millet", quantity: "0.75", unit: "cup" },
      { name: "Yellow Moong Dal", quantity: "0.25", unit: "cup" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Cumin Seeds", quantity: "1", unit: "tsp" },
      { name: "Turmeric Powder", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ]
  },
  {
    name: "Quinoa Vegetable Upma",
    description: "Protein-dense South Indian style upma substituting semolina with organic quinoa and fresh garden vegetables.",
    category: "Breakfast",
    dietary_type: "Vegan",
    prep_time: 10,
    cook_time: 15,
    servings: 2,
    calories: 220,
    protein: 8.5,
    carbs: 36.0,
    fiber: 5.2,
    fat: 4.5,
    sat_fat: 0.6,
    sugar: 1.8,
    sodium: 180,
    calcium: 40,
    iron: 2.9,
    potassium: 340,
    vit_a: 60,
    vit_c: 15,
    instructions: [
      "Rinse quinoa under cold running water in a fine mesh sieve to remove saponins.",
      "Heat oil in a pan, crackle mustard seeds, urad dal, ginger, and green chillies.",
      "Add diced carrots, onions, and bell peppers, cooking for 3 minutes.",
      "Add 2 cups of water and salt, bringing to a boil.",
      "Add the rinsed quinoa, lower the heat, cover with a lid, and cook for 12 minutes.",
      "Remove from heat, rest for 5 minutes, fluff with a fork, and finish with lemon juice."
    ],
    cooking_tips: [
      "Always wash quinoa thoroughly to eliminate any natural bitter coating.",
      "Resting after cooking allows steam to create fluffy grains."
    ],
    restriction_tags: [],
    ingredients: [
      { name: "Quinoa", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "0.5", unit: "cup" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ]
  },
  {
    name: "Ragi Vermicelli Upma",
    description: "Steamed finger millet vermicelli lightly tossed with crunchy mustard tempering, green chilies, and roasted peanuts.",
    category: "Breakfast",
    dietary_type: "Vegan",
    prep_time: 10,
    cook_time: 10,
    servings: 2,
    calories: 215,
    protein: 5.5,
    carbs: 40.0,
    fiber: 6.0,
    fat: 3.8,
    sat_fat: 0.5,
    sugar: 1.0,
    sodium: 190,
    calcium: 120,
    iron: 3.0,
    potassium: 240,
    vit_a: 20,
    vit_c: 8,
    instructions: [
      "Soak ragi vermicelli in cold water for exactly 2 minutes, then drain completely.",
      "Steam the damp vermicelli in an idli steamer or colander for 5 minutes.",
      "Heat oil in a pan, add mustard seeds, curry leaves, and roasted peanuts.",
      "Add finely chopped onions and sauté until translucent.",
      "Gently fold in the steamed ragi vermicelli and salt without breaking the strands.",
      "Sprinkle fresh grated coconut on top and serve hot."
    ],
    cooking_tips: [
      "Do not soak ragi vermicelli for more than 2 minutes to prevent sogginess.",
      "Use steam method for firm, separate vermicelli strands."
    ],
    restriction_tags: ["Peanuts"],
    ingredients: [
      { name: "Ragi Vermicelli", quantity: "1.5", unit: "cups" },
      { name: "Peanuts", quantity: "2", unit: "tbsp" },
      { name: "Onion", quantity: "0.5", unit: "cup" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Curry Leaves", quantity: "6", unit: "pieces" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ]
  },
  {
    name: "Oats Moong Dal Idli",
    description: "Soft steamed savory cakes prepared with powdered rolled oats and ground yellow lentils, naturally fermented.",
    category: "Breakfast",
    dietary_type: "Vegan",
    prep_time: 20,
    cook_time: 12,
    servings: 2,
    calories: 190,
    protein: 8.0,
    carbs: 33.0,
    fiber: 4.5,
    fat: 2.2,
    sat_fat: 0.3,
    sugar: 1.0,
    sodium: 185,
    calcium: 35,
    iron: 2.2,
    potassium: 260,
    vit_a: 15,
    vit_c: 5,
    instructions: [
      "Dry roast rolled oats until fragrant and grind into a coarse flour.",
      "Soak yellow moong dal for 2 hours and grind into a thick, smooth paste.",
      "Combine the oats flour, moong dal paste, grated carrot, and rock salt with water.",
      "Grease idli plates lightly and pour batter into the cavities.",
      "Steam for 10-12 minutes on medium heat until cooked through.",
      "Unmold carefully with a moist knife and serve with coconut chutney."
    ],
    cooking_tips: [
      "Dry roasting oats deepens the nutty aroma of the idlis.",
      "Let the batter rest for 10 minutes before steaming so oats absorb liquid evenly."
    ],
    restriction_tags: [],
    ingredients: [
      { name: "Rolled Oats", quantity: "1", unit: "cup" },
      { name: "Yellow Moong Dal", quantity: "0.5", unit: "cup" },
      { name: "Carrot", quantity: "0.25", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Salt", quantity: "0.5", unit: "tsp" }
    ]
  },
  {
    name: "Bajra Methi Khakhra with Curd",
    description: "Crispy roasted pearl millet flatbreads spiced with dried fenugreek leaves, served alongside plain probiotic curd.",
    category: "Breakfast",
    dietary_type: "Vegetarian",
    prep_time: 15,
    cook_time: 15,
    servings: 2,
    calories: 230,
    protein: 7.5,
    carbs: 38.0,
    fiber: 6.2,
    fat: 5.5,
    sat_fat: 1.8,
    sugar: 2.5,
    sodium: 200,
    calcium: 140,
    iron: 4.0,
    potassium: 320,
    vit_a: 40,
    vit_c: 8,
    instructions: [
      "Mix bajra flour, kasuri methi, turmeric, carom seeds, and salt in a bowl.",
      "Knead into a stiff dough using warm water.",
      "Divide into small balls and roll into paper-thin rounds using rolling pin.",
      "Roast on a hot griddle on low heat, pressing gently with a clean cloth until crisp.",
      "Cool slightly and serve crispy khakhra with chilled low-fat curd."
    ],
    cooking_tips: [
      "Continuous gentle pressing with a wooden press or cloth is key to uniform crispness.",
      "Store completely cooled khakhras in an airtight jar."
    ],
    restriction_tags: ["Dairy"],
    ingredients: [
      { name: "Bajra Flour", quantity: "1", unit: "cup" },
      { name: "Fenugreek Leaves", quantity: "2", unit: "tbsp" },
      { name: "Carom Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Salt", quantity: "0.5", unit: "tsp" }
    ]
  },
  {
    name: "Jowar Vegetable Roti",
    description: "Gluten-free sorghum flatbread infused with finely shredded bottle gourd, coriander, and roasted cumin.",
    category: "Breakfast",
    dietary_type: "Vegan",
    prep_time: 15,
    cook_time: 12,
    servings: 2,
    calories: 205,
    protein: 5.8,
    carbs: 41.0,
    fiber: 6.5,
    fat: 2.0,
    sat_fat: 0.3,
    sugar: 1.2,
    sodium: 175,
    calcium: 30,
    iron: 3.1,
    potassium: 280,
    vit_a: 35,
    vit_c: 10,
    instructions: [
      "Combine jowar flour with grated bottle gourd, chopped green chillies, and cumin seeds.",
      "Knead gently with warm water into a soft pliable dough.",
      "Pat out thin flatbreads directly onto parchment paper or wet cloth using wet fingers.",
      "Transfer carefully onto a heated iron skillet.",
      "Apply a drop of water on top, cook both sides until light brown spots appear.",
      "Serve warm with fresh mint chutney."
    ],
    cooking_tips: [
      "Hot water makes gluten-free jowar dough softer and easier to handle.",
      "Patting directly on wet cloth prevents tearing."
    ],
    restriction_tags: [],
    ingredients: [
      { name: "Jowar Flour", quantity: "1", unit: "cup" },
      { name: "Bottle Gourd", quantity: "0.5", unit: "cup" },
      { name: "Coriander Leaves", quantity: "2", unit: "tbsp" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Cumin Seeds", quantity: "0.5", unit: "tsp" }
    ]
  },
  {
    name: "Methi Thepla with Green Chutney",
    description: "Classic Gujarati flatbreads infused with fresh fenugreek leaves, yogurt, and whole spices, paired with spicy mint chutney.",
    category: "Breakfast",
    dietary_type: "Vegetarian",
    prep_time: 15,
    cook_time: 12,
    servings: 2,
    calories: 240,
    protein: 6.5,
    carbs: 39.0,
    fiber: 5.0,
    fat: 6.5,
    sat_fat: 1.5,
    sugar: 1.5,
    sodium: 215,
    calcium: 75,
    iron: 3.5,
    potassium: 290,
    vit_a: 90,
    vit_c: 14,
    instructions: [
      "In a bowl, mix whole wheat flour, fresh chopped methi leaves, turmeric, and carom seeds.",
      "Add low-fat yogurt and a teaspoon of oil, kneading into a soft dough.",
      "Divide into small portions and roll out thin round discs.",
      "Cook on a medium-hot tawa, brushing very lightly with oil on both sides until spots appear.",
      "Stack cooked theplas in a clean towel to keep them soft.",
      "Serve with tangy green mint-coriander chutney."
    ],
    cooking_tips: [
      "Yogurt in the dough keeps the theplas incredibly soft throughout the day.",
      "Wash and thoroughly dry methi leaves to prevent moisture overload."
    ],
    restriction_tags: ["Gluten-containing foods", "Dairy"],
    ingredients: [
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Fresh Methi Leaves", quantity: "1", unit: "cup" },
      { name: "Curd", quantity: "2", unit: "tbsp" },
      { name: "Carom Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ]
  },
  {
    name: "Vegetable Poha Cutlet",
    description: "Pan-roasted savory patties made with flattened rice, mashed green peas, grated carrots, and roasted cumin.",
    category: "Breakfast",
    dietary_type: "Vegan",
    prep_time: 15,
    cook_time: 15,
    servings: 2,
    calories: 220,
    protein: 5.2,
    carbs: 38.0,
    fiber: 4.8,
    fat: 5.0,
    sat_fat: 0.6,
    sugar: 2.0,
    sodium: 230,
    calcium: 35,
    iron: 2.5,
    potassium: 270,
    vit_a: 55,
    vit_c: 16,
    instructions: [
      "Rinse poha in a colander for 30 seconds and drain thoroughly until soft.",
      "Mash boiled green peas and mix with softened poha, grated carrots, and ginger paste.",
      "Season with chaat masala, cumin powder, and pink salt.",
      "Shape into round flat patties.",
      "Shallow fry on a non-stick griddle with minimal oil until exterior is golden crisp.",
      "Serve warm with coriander chutney."
    ],
    cooking_tips: [
      "Do not over-soak poha, drain immediately to maintain structure.",
      "Pan-roast on medium heat for optimum crispness without excess oil."
    ],
    restriction_tags: [],
    ingredients: [
      { name: "Poha", quantity: "1", unit: "cup" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ]
  }
];

console.log('Sample breakfast recipes generated so far:', breakfast59.length);
