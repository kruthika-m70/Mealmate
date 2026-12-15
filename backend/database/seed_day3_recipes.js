/**
 * Day 3 Recipe and Ingredient Seed Script
 * Inserts 24 realistic, healthy recipes across 4 categories and 4 dietary types.
 * Populates recipes, ingredients, and recipe_ingredients tables with realistic nutritional & allergen data.
 */
const path = require('path');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');

dotenv.config({ path: path.join(__dirname, '../.env') });

const recipesData = [
  // ==============================================================
  // BREAKFAST RECIPES
  // ==============================================================
  {
    name: 'Idli',
    description: 'Steamed fluffy rice and lentil cakes served with freshly ground coconut chutney and sambar.',
    category: 'Breakfast',
    dietary_type: 'Vegan',
    image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
    preparation_time: 25,
    servings: 2,
    calories: 180,
    protein: 6.5,
    carbohydrates: 36.0,
    fiber: 3.2,
    fat: 0.8,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Wash parboiled rice and whole urad dal thoroughly in cold water.',
      'Soak urad dal for 4 hours and rice for 5 hours in separate bowls.',
      'Grind urad dal into a smooth fluffy batter, then grind rice to a slightly coarse texture.',
      'Mix both batters thoroughly with rock salt and allow natural fermentation overnight for 8 to 10 hours.',
      'Grease idli molds lightly with sesame oil and pour ladlefuls of batter into each indentation.',
      'Steam in an idli steamer on medium-high heat for 10-12 minutes until a toothpick inserted comes out clean.',
      'Allow to rest for 2 minutes, demold with a wet spoon, and serve hot with sambar and mint chutney.'
    ],
    ingredients: [
      { name: 'Idli Rice', quantity: '1', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Whole White Urad Dal', quantity: '1/4', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Fenugreek Seeds', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Rock Salt', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Water', quantity: '1.5', unit: 'cups', allergens: [], restrictions: [] },
      { name: 'Sesame Oil', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Vegetable Dosa',
    description: 'Crispy golden fermented crepe infused with finely grated fresh carrots, capsicum, and herbs.',
    category: 'Breakfast',
    dietary_type: 'Vegetarian',
    image_url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80',
    preparation_time: 20,
    servings: 2,
    calories: 220,
    protein: 5.5,
    carbohydrates: 42.0,
    fiber: 4.1,
    fat: 3.8,
    allergen_verification_status: 'Verified',
    restriction_tags: ['Dairy products'],
    instructions: [
      'Heat a seasoned cast iron tawa or non-stick griddle over medium flame until droplets of water sizzle.',
      'Pour a large ladle of fermented dosa batter into the center and quickly spread in outward spirals.',
      'Drizzle half a teaspoon of pure cow ghee or cold-pressed oil along the edges.',
      'Sprinkle finely grated carrots, minced green chilies, bell peppers, and fresh coriander leaves on top.',
      'Gently press the vegetables into the cooking batter with a flat spatula.',
      'Cook for 2-3 minutes until golden and crisp, fold in half, and serve hot with fresh tomato chutney.'
    ],
    ingredients: [
      { name: 'Dosa Batter', quantity: '2', unit: 'cups', allergens: [], restrictions: [] },
      { name: 'Grated Carrot', quantity: '1/2', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Finely Chopped Capsicum', quantity: '1/4', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Fresh Coriander', quantity: '2', unit: 'tbsp', allergens: [], restrictions: [] },
      { name: 'Green Chilies', quantity: '1', unit: 'piece', allergens: [], restrictions: [] },
      { name: 'Pure Cow Ghee', quantity: '1', unit: 'tsp', allergens: ['Milk'], restrictions: ['Dairy products'] }
    ]
  },
  {
    name: 'Vegetable Upma',
    description: 'Wholesome semolina porridge tempered with mustard seeds, crunchy cashews, and fresh garden veggies.',
    category: 'Breakfast',
    dietary_type: 'Vegetarian',
    image_url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
    preparation_time: 20,
    servings: 2,
    calories: 250,
    protein: 6.8,
    carbohydrates: 45.0,
    fiber: 4.5,
    fat: 5.2,
    allergen_verification_status: 'Verified',
    restriction_tags: ['Gluten-containing foods'],
    instructions: [
      'Dry roast semolina (sooji/rava) in a heavy-bottomed kadai on low heat for 5 minutes until aromatic.',
      'Heat oil or ghee in a pan; add mustard seeds, urad dal, curry leaves, and broken cashews.',
      'Sauté chopped onions, ginger, and green chilies until fragrant.',
      'Add finely diced carrots, green peas, and French beans; sauté for 3 minutes.',
      'Pour 2.5 cups of boiling water into the pan and add rock salt.',
      'Gradually whisk in the roasted semolina in a steady stream to prevent lump formation.',
      'Cover with a lid and simmer on low flame for 3 minutes until all water is absorbed.',
      'Garnish with chopped fresh coriander and a squeeze of fresh lemon juice before serving.'
    ],
    ingredients: [
      { name: 'Roasted Semolina (Rava)', quantity: '1', unit: 'cup', allergens: ['Wheat'], restrictions: ['Gluten-containing foods'] },
      { name: 'Mustard Seeds', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Curry Leaves', quantity: '8', unit: 'leaves', allergens: [], restrictions: [] },
      { name: 'Cashew Nuts', quantity: '1', unit: 'tbsp', allergens: ['Tree Nuts'], restrictions: [] },
      { name: 'Green Peas', quantity: '1/4', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Diced Carrots', quantity: '1/4', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Lemon Juice', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Oats Porridge',
    description: 'Creamy rolled oats simmered in warm milk, topped with chia seeds, fresh sliced bananas, and honey.',
    category: 'Breakfast',
    dietary_type: 'Vegetarian',
    image_url: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?auto=format&fit=crop&w=800&q=80',
    preparation_time: 12,
    servings: 1,
    calories: 260,
    protein: 9.5,
    carbohydrates: 48.0,
    fiber: 6.8,
    fat: 4.2,
    allergen_verification_status: 'Verified',
    restriction_tags: ['Dairy products'],
    instructions: [
      'Add rolled oats and water or milk into a medium saucepan.',
      'Bring the mixture to a gentle simmer over medium heat, stirring regularly.',
      'Reduce heat to low and cook for 5 to 7 minutes until creamy and smooth.',
      'Stir in ground cinnamon and a dash of vanilla extract.',
      'Transfer porridge to a serving bowl and top with banana slices, chia seeds, and raw organic honey.'
    ],
    ingredients: [
      { name: 'Rolled Oats', quantity: '1/2', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Low-Fat Milk', quantity: '1', unit: 'cup', allergens: ['Milk'], restrictions: ['Dairy products'] },
      { name: 'Chia Seeds', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Sliced Banana', quantity: '1/2', unit: 'medium', allergens: [], restrictions: [] },
      { name: 'Ground Cinnamon', quantity: '1/4', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Honey', quantity: '1', unit: 'tsp', allergens: [], restrictions: ['Excess sugar'] }
    ]
  },
  {
    name: 'Poha',
    description: 'Flattened rice tossed with golden turmeric, soft boiled potatoes, roasted crunchy peanuts, and lemon.',
    category: 'Breakfast',
    dietary_type: 'Vegan',
    image_url: 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&w=800&q=80',
    preparation_time: 15,
    servings: 2,
    calories: 230,
    protein: 5.2,
    carbohydrates: 44.0,
    fiber: 3.5,
    fat: 4.8,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Place flattened rice (thick poha) in a colander and rinse gently under cold running water for 30 seconds.',
      'Drain completely and let it soften for 5 minutes, sprinkling a pinch of turmeric and salt.',
      'Heat oil in a kadai and fry raw peanuts until crunchy and fragrant; set aside.',
      'In the same pan, add mustard seeds, cumin seeds, curry leaves, and slit green chilies.',
      'Sauté diced boiled potatoes and finely chopped onions until translucent.',
      'Add the softened poha and gently toss until evenly yellow and heated through.',
      'Turn off heat, mix in the roasted peanuts, fresh coriander, and a splash of lemon juice.'
    ],
    ingredients: [
      { name: 'Flattened Rice (Poha)', quantity: '1.5', unit: 'cups', allergens: [], restrictions: [] },
      { name: 'Peanuts', quantity: '2', unit: 'tbsp', allergens: ['Peanuts'], restrictions: [] },
      { name: 'Turmeric Powder', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Diced Boiled Potato', quantity: '1/2', unit: 'medium', allergens: [], restrictions: [] },
      { name: 'Mustard Seeds', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Lemon Juice', quantity: '1', unit: 'tbsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Masala Egg Omelette with Brown Bread',
    description: 'Fluffy whole egg omelette whipped with onions, tomatoes, and cilantro, served with toasted whole wheat bread.',
    category: 'Breakfast',
    dietary_type: 'Eggetarian',
    image_url: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80',
    preparation_time: 15,
    servings: 1,
    calories: 310,
    protein: 18.2,
    carbohydrates: 26.0,
    fiber: 4.2,
    fat: 14.5,
    allergen_verification_status: 'Verified',
    restriction_tags: ['Gluten-containing foods'],
    instructions: [
      'Crack two farm-fresh eggs into a bowl and whisk vigorously until frothy.',
      'Add finely minced onions, ripe tomatoes, green chilies, coriander, salt, and black pepper.',
      'Heat olive oil in a non-stick pan over medium heat and pour the whisked egg mixture.',
      'Cook for 2 minutes until bottom edges set, gently flip and cook the other side for 1 minute.',
      'Toast two slices of whole wheat brown bread and serve alongside hot spiced omelette.'
    ],
    ingredients: [
      { name: 'Eggs', quantity: '2', unit: 'large', allergens: ['Eggs'], restrictions: [] },
      { name: 'Whole Wheat Brown Bread', quantity: '2', unit: 'slices', allergens: ['Wheat'], restrictions: ['Gluten-containing foods'] },
      { name: 'Chopped Onion', quantity: '2', unit: 'tbsp', allergens: [], restrictions: [] },
      { name: 'Chopped Tomato', quantity: '2', unit: 'tbsp', allergens: [], restrictions: [] },
      { name: 'Olive Oil', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },

  // ==============================================================
  // LUNCH RECIPES
  // ==============================================================
  {
    name: 'Vegetable Rice',
    description: 'Fragrant basmati rice gently cooked with fresh green beans, peas, diced carrots, and mild aromatic spices.',
    category: 'Lunch',
    dietary_type: 'Vegan',
    image_url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    preparation_time: 30,
    servings: 2,
    calories: 270,
    protein: 6.2,
    carbohydrates: 54.0,
    fiber: 4.8,
    fat: 3.5,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Rinse aged basmati rice until water runs clear and soak for 20 minutes.',
      'Heat sunflower oil in a thick pot; temper with whole cloves, bay leaf, and cinnamon stick.',
      'Sauté sliced onions until golden, followed by ginger-garlic paste for 1 minute.',
      'Add chopped carrots, French green beans, sweet corn, and green peas.',
      'Drain rice, add to the pot, and gently sauté for 1 minute so grains are coated.',
      'Pour 2 cups of boiling water, stir in rock salt, bring to a boil, then cover tightly.',
      'Cook on low flame for 12 minutes, turn off heat, and let it steam for 5 minutes before fluffing with a fork.'
    ],
    ingredients: [
      { name: 'Basmati Rice', quantity: '1', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Mixed Vegetables', quantity: '1', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Bay Leaf', quantity: '1', unit: 'leaf', allergens: [], restrictions: [] },
      { name: 'Cinnamon Stick', quantity: '1', unit: 'inch', allergens: [], restrictions: [] },
      { name: 'Ginger Garlic Paste', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Sunflower Oil', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Dal Rice',
    description: 'Traditional comforting yellow toor dal tempered with cumin, garlic, and ghee, served over steamed rice.',
    category: 'Lunch',
    dietary_type: 'Vegetarian',
    image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
    preparation_time: 25,
    servings: 2,
    calories: 320,
    protein: 11.5,
    carbohydrates: 58.0,
    fiber: 6.0,
    fat: 4.5,
    allergen_verification_status: 'Verified',
    restriction_tags: ['Dairy products'],
    instructions: [
      'Pressure cook rinsed toor dal with turmeric powder, chopped tomatoes, and water for 4 whistles.',
      'Whisk cooked dal into a velvety consistency.',
      'In a small tadka pan, heat pure cow ghee and add cumin seeds, crushed garlic, and dried red chili.',
      'Pour the aromatic sizzling tadka directly into the simmering dal.',
      'Garnish with fresh coriander leaves and serve piping hot over fluffy steamed white or brown rice.'
    ],
    ingredients: [
      { name: 'Toor Dal (Pigeon Peas)', quantity: '3/4', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Steamed Rice', quantity: '1.5', unit: 'cups', allergens: [], restrictions: [] },
      { name: 'Cumin Seeds', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Garlic Cloves', quantity: '3', unit: 'cloves', allergens: [], restrictions: [] },
      { name: 'Pure Cow Ghee', quantity: '1', unit: 'tsp', allergens: ['Milk'], restrictions: ['Dairy products'] },
      { name: 'Turmeric Powder', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Vegetable Pulao',
    description: 'Spiced aromatic basmati rice tossed with whole spices, paneer cubes, green peas, and fresh mint.',
    category: 'Lunch',
    dietary_type: 'Vegetarian',
    image_url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
    preparation_time: 35,
    servings: 2,
    calories: 340,
    protein: 10.8,
    carbohydrates: 56.0,
    fiber: 5.2,
    fat: 7.8,
    allergen_verification_status: 'Verified',
    restriction_tags: ['Dairy products'],
    instructions: [
      'Soak long-grain basmati rice for 30 minutes, then drain thoroughly.',
      'Lightly pan-sear low-fat paneer cubes in half a teaspoon of ghee; keep aside.',
      'In a cooker, heat ghee, add cumin seeds, star anise, cardamom, and sliced onions.',
      'Add ginger garlic paste, green chilies, mint leaves, peas, and carrots.',
      'Add soaked rice, 2 cups of water, garam masala, salt, and seared paneer cubes.',
      'Close cooker and cook on high flame for 1 whistle, allow steam to release naturally, and fluff.'
    ],
    ingredients: [
      { name: 'Basmati Rice', quantity: '1', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Low-Fat Paneer', quantity: '50', unit: 'grams', allergens: ['Milk'], restrictions: ['Dairy products'] },
      { name: 'Green Peas', quantity: '1/2', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Fresh Mint Leaves', quantity: '10', unit: 'leaves', allergens: [], restrictions: [] },
      { name: 'Garam Masala', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Pure Cow Ghee', quantity: '1', unit: 'tsp', allergens: ['Milk'], restrictions: ['Dairy products'] }
    ]
  },
  {
    name: 'Chapati with Dal',
    description: 'Handmade whole wheat soft chapatis paired with wholesome nutrient-dense yellow moong dal tadka.',
    category: 'Lunch',
    dietary_type: 'Vegetarian',
    image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=800&q=80',
    preparation_time: 30,
    servings: 2,
    calories: 330,
    protein: 13.0,
    carbohydrates: 62.0,
    fiber: 8.5,
    fat: 4.0,
    allergen_verification_status: 'Verified',
    restriction_tags: ['Gluten-containing foods'],
    instructions: [
      'Knead whole wheat flour with warm water and a pinch of salt into a soft pliable dough.',
      'Roll dough into thin discs and roast on a hot iron tawa until light brown spots appear on both sides.',
      'Boil yellow moong dal with chopped tomatoes, ginger, and turmeric until creamy.',
      'Temper dal with cumin seeds, asafoetida, and curry leaves in warm olive oil.',
      'Serve 2 warm soft chapatis with a hearty bowl of fresh hot dal and a side of sliced cucumber.'
    ],
    ingredients: [
      { name: 'Whole Wheat Atta', quantity: '1', unit: 'cup', allergens: ['Wheat'], restrictions: ['Gluten-containing foods'] },
      { name: 'Yellow Moong Dal', quantity: '1/2', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Tomatoes', quantity: '1', unit: 'medium', allergens: [], restrictions: [] },
      { name: 'Cumin Seeds', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Olive Oil', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Healthy Vegetable Khichdi',
    description: 'A comforting, gut-friendly one-pot meal made of rice, yellow lentils, spinach, and warming spices.',
    category: 'Lunch',
    dietary_type: 'Vegan',
    image_url: 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?auto=format&fit=crop&w=800&q=80',
    preparation_time: 30,
    servings: 2,
    calories: 280,
    protein: 10.5,
    carbohydrates: 52.0,
    fiber: 7.2,
    fat: 3.2,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Rinse rice and split yellow moong dal together and soak for 15 minutes.',
      'Heat vegetable oil in a pressure cooker; add cumin seeds, hing (asafoetida), and sliced ginger.',
      'Toss in diced carrots, cauliflower florets, green peas, and fresh baby spinach.',
      'Add soaked rice and dal with turmeric powder, black pepper, and 4 cups of water.',
      'Cook for 3 to 4 whistles until porridge-like and thoroughly cooked.',
      'Stir well to combine and serve warm with a squeeze of fresh lemon.'
    ],
    ingredients: [
      { name: 'Rice', quantity: '1/2', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Yellow Moong Dal', quantity: '1/2', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Fresh Baby Spinach', quantity: '1', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Diced Carrots', quantity: '1/2', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Cumin Seeds', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Turmeric Powder', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Grilled Chicken Rice Bowl',
    description: 'Lean chicken breast marinated in herbs and yogurt, grilled and served with brown rice and steamed broccoli.',
    category: 'Lunch',
    dietary_type: 'Non-Vegetarian',
    image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    preparation_time: 30,
    servings: 1,
    calories: 420,
    protein: 38.0,
    carbohydrates: 44.0,
    fiber: 5.5,
    fat: 9.0,
    allergen_verification_status: 'Verified',
    restriction_tags: ['Dairy products'],
    instructions: [
      'Marinate chicken breast with hung curd, lemon juice, garlic paste, oregano, and crushed pepper.',
      'Grill the marinated chicken on a grill pan for 6-8 minutes on each side until fully cooked.',
      'Steam fresh broccoli florets with a pinch of sea salt.',
      'Assemble bowl with warm cooked brown rice at the base, topped with sliced chicken and broccoli.',
      'Drizzle extra virgin olive oil and lemon juice on top before serving.'
    ],
    ingredients: [
      { name: 'Chicken Breast', quantity: '150', unit: 'grams', allergens: [], restrictions: [] },
      { name: 'Cooked Brown Rice', quantity: '1', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Fresh Broccoli', quantity: '1', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Greek Yogurt', quantity: '2', unit: 'tbsp', allergens: ['Milk'], restrictions: ['Dairy products'] },
      { name: 'Garlic Paste', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Extra Virgin Olive Oil', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },

  // ==============================================================
  // DINNER RECIPES
  // ==============================================================
  {
    name: 'Chapati with Vegetable Curry',
    description: 'Wholesome soft whole wheat chapatis served with mixed garden vegetables simmered in tomato gravy.',
    category: 'Dinner',
    dietary_type: 'Vegetarian',
    image_url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80',
    preparation_time: 30,
    servings: 2,
    calories: 310,
    protein: 8.5,
    carbohydrates: 55.0,
    fiber: 7.8,
    fat: 6.2,
    allergen_verification_status: 'Verified',
    restriction_tags: ['Gluten-containing foods'],
    instructions: [
      'Prepare soft whole wheat chapatis on an open flame tawa.',
      'In a skillet, sauté diced onions, tomatoes, ginger, and cumin seeds until soft and pulpy.',
      'Add chopped beans, carrots, potatoes, and peas along with coriander powder and turmeric.',
      'Add 1.5 cups of water, cover, and simmer for 15 minutes until vegetables are tender.',
      'Stir in fresh coriander and serve warm with 2 chapatis.'
    ],
    ingredients: [
      { name: 'Whole Wheat Atta', quantity: '1', unit: 'cup', allergens: ['Wheat'], restrictions: ['Gluten-containing foods'] },
      { name: 'Mixed Vegetables', quantity: '1.5', unit: 'cups', allergens: [], restrictions: [] },
      { name: 'Tomatoes', quantity: '2', unit: 'medium', allergens: [], restrictions: [] },
      { name: 'Coriander Powder', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Sunflower Oil', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Vegetable Soup',
    description: 'Light, clear, and nourishing broth packed with finely diced carrots, sweet corn, cabbage, and fresh parsley.',
    category: 'Dinner',
    dietary_type: 'Vegan',
    image_url: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80',
    preparation_time: 20,
    servings: 2,
    calories: 110,
    protein: 3.5,
    carbohydrates: 21.0,
    fiber: 4.8,
    fat: 1.5,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Heat half a teaspoon of olive oil in a soup pot and sauté minced garlic and spring onions.',
      'Add finely diced carrots, sweet corn kernels, shredded cabbage, and French beans.',
      'Sauté on high heat for 2 minutes to retain vegetable crunch.',
      'Pour 3 cups of vegetable broth or filtered water and bring to a rolling boil.',
      'Add sea salt, freshly cracked black peppercorns, and a dash of lemon juice.',
      'Simmer on low heat for 8 minutes, garnish with fresh parsley, and ladle into warm bowls.'
    ],
    ingredients: [
      { name: 'Carrots', quantity: '1/2', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Sweet Corn', quantity: '1/4', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Shredded Cabbage', quantity: '1/2', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Garlic Cloves', quantity: '2', unit: 'cloves', allergens: [], restrictions: [] },
      { name: 'Black Pepper', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Olive Oil', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Millet Dosa',
    description: 'Fiber-rich fermented foxtail and finger millet crepes, naturally gluten-free and light for digestion.',
    category: 'Dinner',
    dietary_type: 'Vegan',
    image_url: 'https://images.unsplash.com/photo-1505253758473-96b7015fcd40?auto=format&fit=crop&w=800&q=80',
    preparation_time: 20,
    servings: 2,
    calories: 195,
    protein: 6.2,
    carbohydrates: 38.0,
    fiber: 6.5,
    fat: 2.1,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Blend fermented foxtail millet and urad dal batter to a pouring consistency.',
      'Heat a flat cast-iron griddle and grease with two drops of sesame oil.',
      'Spread a ladle of millet batter evenly into a thin crepe.',
      'Cook for 2-3 minutes on medium flame until golden and lightly crisped.',
      'Flip gently for 30 seconds, fold, and serve alongside fresh mint coriander chutney.'
    ],
    ingredients: [
      { name: 'Foxtail Millet', quantity: '1', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Whole White Urad Dal', quantity: '1/4', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Fenugreek Seeds', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Sesame Oil', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Rock Salt', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Paneer Bhurji',
    description: 'Scrambled artisanal cottage cheese tossed with juicy tomatoes, crunchy onions, bell peppers, and spices.',
    category: 'Dinner',
    dietary_type: 'Vegetarian',
    image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80',
    preparation_time: 20,
    servings: 2,
    calories: 280,
    protein: 16.5,
    carbohydrates: 12.0,
    fiber: 3.2,
    fat: 18.5,
    allergen_verification_status: 'Verified',
    restriction_tags: ['Dairy products'],
    instructions: [
      'Crumble fresh paneer by hand into uneven soft pieces.',
      'Heat oil in a pan; add cumin seeds, chopped green chilies, ginger, and diced onions.',
      'Sauté until onions turn golden; add chopped tomatoes, turmeric, and coriander powder.',
      'Cook until tomatoes soften completely and release oil.',
      'Add crumbled paneer, garam masala, and salt. Sauté gently on medium heat for 3 minutes.',
      'Do not overcook to keep paneer soft. Finish with fresh chopped coriander and serve with roti.'
    ],
    ingredients: [
      { name: 'Fresh Paneer', quantity: '150', unit: 'grams', allergens: ['Milk'], restrictions: ['Dairy products'] },
      { name: 'Onions', quantity: '1', unit: 'medium', allergens: [], restrictions: [] },
      { name: 'Tomatoes', quantity: '2', unit: 'medium', allergens: [], restrictions: [] },
      { name: 'Green Chilies', quantity: '1', unit: 'piece', allergens: [], restrictions: [] },
      { name: 'Garam Masala', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Sunflower Oil', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Egg Fried Brown Rice',
    description: 'Nutritious brown basmati rice stir-fried with farm eggs, scallions, crisp bell peppers, and low-sodium tamari.',
    category: 'Dinner',
    dietary_type: 'Eggetarian',
    image_url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80',
    preparation_time: 20,
    servings: 2,
    calories: 330,
    protein: 15.0,
    carbohydrates: 46.0,
    fiber: 4.8,
    fat: 9.5,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Scramble 2 eggs in a hot wok with half a teaspoon of sesame oil; remove and set aside.',
      'In the same wok, toss minced garlic, spring onion whites, sliced carrots, and bell peppers on high heat.',
      'Add chilled pre-cooked brown rice and scrambled eggs to the wok.',
      'Drizzle gluten-free soy sauce / tamari, white pepper, and sea salt.',
      'Toss vigorously on high flame for 2 minutes, finish with spring onion greens, and serve hot.'
    ],
    ingredients: [
      { name: 'Eggs', quantity: '2', unit: 'large', allergens: ['Eggs'], restrictions: [] },
      { name: 'Cooked Brown Rice', quantity: '1.5', unit: 'cups', allergens: [], restrictions: [] },
      { name: 'Spring Onions', quantity: '1/4', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Soy Sauce', quantity: '1', unit: 'tbsp', allergens: ['Soy'], restrictions: [] },
      { name: 'Sesame Oil', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Steamed Fish with Herb Veggies',
    description: 'Delicate white fish fillet gently steamed with fresh ginger, lemongrass, asparagus, and lime cilantro dressing.',
    category: 'Dinner',
    dietary_type: 'Non-Vegetarian',
    image_url: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80',
    preparation_time: 25,
    servings: 1,
    calories: 260,
    protein: 34.0,
    carbohydrates: 8.0,
    fiber: 3.5,
    fat: 9.8,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Place fresh white fish fillet on a heat-proof dish lined with sliced ginger and lemongrass.',
      'Arrange tender asparagus spears and sliced bell peppers around the fillet.',
      'Steam in a covered bamboo steamer or pot for 10-12 minutes until the fish flakes easily with a fork.',
      'Whisk extra virgin olive oil, lime juice, sea salt, and minced coriander.',
      'Drizzle fresh herb dressing over the hot steamed fish and serve immediately.'
    ],
    ingredients: [
      { name: 'White Fish Fillet', quantity: '180', unit: 'grams', allergens: ['Fish'], restrictions: [] },
      { name: 'Fresh Asparagus', quantity: '6', unit: 'spears', allergens: [], restrictions: [] },
      { name: 'Sliced Ginger', quantity: '1', unit: 'tbsp', allergens: [], restrictions: [] },
      { name: 'Lime Juice', quantity: '1', unit: 'tbsp', allergens: [], restrictions: [] },
      { name: 'Extra Virgin Olive Oil', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },

  // ==============================================================
  // SNACKS RECIPES
  // ==============================================================
  {
    name: 'Fruit Salad',
    description: 'Refreshing bowl of seasonal diced apples, pomegranates, sweet kiwi, and oranges with mint and lime.',
    category: 'Snacks',
    dietary_type: 'Vegan',
    image_url: 'https://images.unsplash.com/photo-1568909344668-6f14a07b56a0?auto=format&fit=crop&w=800&q=80',
    preparation_time: 10,
    servings: 1,
    calories: 120,
    protein: 1.8,
    carbohydrates: 29.0,
    fiber: 5.2,
    fat: 0.5,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Wash, peel, and core crisp apples and sweet kiwi.',
      'Chop into bite-sized uniform chunks and place in a mixing bowl.',
      'Add fresh pomegranate arils and orange segments.',
      'Drizzle with freshly squeezed lime juice and a pinch of black salt.',
      'Toss gently with shredded mint leaves and serve chilled.'
    ],
    ingredients: [
      { name: 'Crisp Apple', quantity: '1/2', unit: 'medium', allergens: [], restrictions: [] },
      { name: 'Kiwi Fruit', quantity: '1', unit: 'piece', allergens: [], restrictions: [] },
      { name: 'Pomegranate Seeds', quantity: '1/4', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Orange Segments', quantity: '1/2', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Fresh Mint', quantity: '1', unit: 'tbsp', allergens: [], restrictions: [] },
      { name: 'Black Salt', quantity: '1/4', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Sprouts Salad',
    description: 'Crunchy sprouted green moong beans tossed with diced cucumbers, tomatoes, chaat masala, and lemon.',
    category: 'Snacks',
    dietary_type: 'Vegan',
    image_url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    preparation_time: 10,
    servings: 2,
    calories: 140,
    protein: 8.5,
    carbohydrates: 24.0,
    fiber: 6.8,
    fat: 1.0,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Steam sprouted green moong beans for 3 minutes to enhance digestibility while keeping crunch.',
      'Transfer to a salad bowl and let cool to room temperature.',
      'Add finely diced cucumbers, ripe tomatoes, and chopped green chilies.',
      'Season with chaat masala, roasted cumin powder, and fresh lime juice.',
      'Garnish with chopped coriander and enjoy fresh as a high-protein snack.'
    ],
    ingredients: [
      { name: 'Sprouted Moong Beans', quantity: '1.5', unit: 'cups', allergens: [], restrictions: [] },
      { name: 'Diced Cucumber', quantity: '1/2', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Diced Tomatoes', quantity: '1/2', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Chaat Masala', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Lemon Juice', quantity: '1', unit: 'tbsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Roasted Chana',
    description: 'Crunchy dry-roasted chickpeas tossed in aromatic turmeric, rock salt, and roasted cumin powder.',
    category: 'Snacks',
    dietary_type: 'Vegan',
    image_url: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=800&q=80',
    preparation_time: 8,
    servings: 2,
    calories: 160,
    protein: 8.0,
    carbohydrates: 26.0,
    fiber: 6.0,
    fat: 3.0,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Take good quality dry roasted yellow chickpeas with or without skin.',
      'Warm in a dry skillet over low heat for 3 minutes for maximum crispiness.',
      'Sprinkle a few drops of water or cold-pressed oil, followed by turmeric, chaat masala, and rock salt.',
      'Toss well so the spices adhere to the roasted chana evenly.',
      'Cool completely and store in an airtight container for a satisfying travel snack.'
    ],
    ingredients: [
      { name: 'Roasted Chickpeas (Chana)', quantity: '1', unit: 'cup', allergens: [], restrictions: [] },
      { name: 'Turmeric Powder', quantity: '1/4', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Rock Salt', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Chaat Masala', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Mixed Nuts',
    description: 'Nutrient-rich powerhouse blend of raw almonds, walnut halves, pistachios, and pumpkin seeds.',
    category: 'Snacks',
    dietary_type: 'Vegan',
    image_url: 'https://images.unsplash.com/photo-1536591375315-1b836814d48a?auto=format&fit=crop&w=800&q=80',
    preparation_time: 5,
    servings: 1,
    calories: 190,
    protein: 6.0,
    carbohydrates: 7.5,
    fiber: 3.5,
    fat: 16.0,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Measure out raw California almonds, high-omega-3 walnut halves, and shelled pistachios.',
      'Add raw pumpkin and sunflower seeds.',
      'Lightly dry-toast in a heavy pan on low heat for 2 minutes (optional, preserves raw nutrients).',
      'Enjoy as an energizing mid-morning or pre-workout snack.'
    ],
    ingredients: [
      { name: 'Almonds', quantity: '10', unit: 'pieces', allergens: ['Tree Nuts'], restrictions: [] },
      { name: 'Walnuts', quantity: '4', unit: 'halves', allergens: ['Tree Nuts'], restrictions: [] },
      { name: 'Pistachios', quantity: '10', unit: 'pieces', allergens: ['Tree Nuts'], restrictions: [] },
      { name: 'Pumpkin Seeds', quantity: '1', unit: 'tbsp', allergens: [], restrictions: [] }
    ]
  },
  {
    name: 'Yogurt with Fruits',
    description: 'Probiotic creamy Greek yogurt layered with wild blueberries, sliced strawberries, and a touch of raw honey.',
    category: 'Snacks',
    dietary_type: 'Vegetarian',
    image_url: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80',
    preparation_time: 8,
    servings: 1,
    calories: 170,
    protein: 12.0,
    carbohydrates: 22.0,
    fiber: 3.2,
    fat: 3.5,
    allergen_verification_status: 'Verified',
    restriction_tags: ['Dairy products'],
    instructions: [
      'Spoon chilled thick Greek yogurt into a glass parfait dish.',
      'Layer with freshly sliced strawberries and wild antioxidant-rich blueberries.',
      'Drizzle a teaspoon of raw organic honey over the top.',
      'Sprinkle with crushed flaxseeds and serve chilled.'
    ],
    ingredients: [
      { name: 'Greek Yogurt', quantity: '3/4', unit: 'cup', allergens: ['Milk'], restrictions: ['Dairy products'] },
      { name: 'Fresh Strawberries', quantity: '4', unit: 'pieces', allergens: [], restrictions: [] },
      { name: 'Blueberries', quantity: '2', unit: 'tbsp', allergens: [], restrictions: [] },
      { name: 'Honey', quantity: '1', unit: 'tsp', allergens: [], restrictions: ['Excess sugar'] }
    ]
  },
  {
    name: 'Boiled Egg Chaat',
    description: 'Hard-boiled farm eggs sliced and seasoned with crunchy onions, green chilies, chaat masala, and lemon.',
    category: 'Snacks',
    dietary_type: 'Eggetarian',
    image_url: 'https://images.unsplash.com/photo-1582169296194-e4d644c48063?auto=format&fit=crop&w=800&q=80',
    preparation_time: 12,
    servings: 1,
    calories: 160,
    protein: 13.0,
    carbohydrates: 4.5,
    fiber: 1.0,
    fat: 10.0,
    allergen_verification_status: 'Verified',
    restriction_tags: [],
    instructions: [
      'Boil two large eggs for 10 minutes, cool in ice water, peel, and slice in halves.',
      'Arrange on a plate yolk side facing up.',
      'Sprinkle with finely diced red onions, chopped tomatoes, and green chilies.',
      'Dust generously with chaat masala, roasted cumin, and black pepper.',
      'Drizzle fresh lemon juice and garnish with coriander leaves.'
    ],
    ingredients: [
      { name: 'Eggs', quantity: '2', unit: 'large', allergens: ['Eggs'], restrictions: [] },
      { name: 'Chopped Onion', quantity: '2', unit: 'tbsp', allergens: [], restrictions: [] },
      { name: 'Chaat Masala', quantity: '1/2', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Lemon Juice', quantity: '1', unit: 'tsp', allergens: [], restrictions: [] },
      { name: 'Fresh Coriander', quantity: '1', unit: 'tbsp', allergens: [], restrictions: [] }
    ]
  }
];

async function seed() {
  console.log('Connecting to MySQL database:', process.env.DB_NAME || 'mealmate');
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mealmate',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
  });

  try {
    console.log('Clearing existing recipe and ingredient data for clean seed...');
    // Disable foreign key checks momentarily for clean reset
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    await connection.query('TRUNCATE TABLE recipe_ingredients');
    await connection.query('TRUNCATE TABLE user_favorites');
    await connection.query('TRUNCATE TABLE recipes');
    await connection.query('TRUNCATE TABLE ingredients');
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log(`Seeding ${recipesData.length} healthy recipes...`);

    for (const recipe of recipesData) {
      // 1. Insert recipe
      const [recResult] = await connection.execute(
        `INSERT INTO recipes (
          name, description, category, dietary_type, image_url,
          preparation_time, servings, calories, protein, carbohydrates,
          fiber, fat, instructions, allergen_verification_status, restriction_tags
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          recipe.name,
          recipe.description,
          recipe.category,
          recipe.dietary_type,
          recipe.image_url,
          recipe.preparation_time,
          recipe.servings,
          recipe.calories,
          recipe.protein,
          recipe.carbohydrates,
          recipe.fiber,
          recipe.fat,
          JSON.stringify(recipe.instructions),
          recipe.allergen_verification_status,
          JSON.stringify(recipe.restriction_tags || [])
        ]
      );
      const recipeId = recResult.insertId;

      // 2. Insert or find ingredients and link
      for (const ing of recipe.ingredients) {
        // Upsert ingredient
        const [existingIng] = await connection.execute(
          `SELECT id FROM ingredients WHERE name = ? LIMIT 1`,
          [ing.name]
        );

        let ingredientId;
        if (existingIng.length > 0) {
          ingredientId = existingIng[0].id;
        } else {
          const [ingResult] = await connection.execute(
            `INSERT INTO ingredients (name, allergen_tags, restriction_tags) VALUES (?, ?, ?)`,
            [
              ing.name,
              JSON.stringify(ing.allergens || []),
              JSON.stringify(ing.restrictions || [])
            ]
          );
          ingredientId = ingResult.insertId;
        }

        // Link in recipe_ingredients
        await connection.execute(
          `INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES (?, ?, ?, ?)`,
          [recipeId, ingredientId, ing.quantity, ing.unit]
        );
      }

      console.log(`✓ Inserted recipe #${recipeId}: ${recipe.name} [${recipe.category} | ${recipe.dietary_type}]`);
    }

    console.log('\nSeed completed successfully!');
    const [counts] = await connection.query(`
      SELECT 
        (SELECT COUNT(*) FROM recipes) as recipeCount,
        (SELECT COUNT(*) FROM ingredients) as ingredientCount,
        (SELECT COUNT(*) FROM recipe_ingredients) as linkCount
    `);
    console.table(counts);

  } catch (err) {
    console.error('Error seeding recipes:', err);
    throw err;
  } finally {
    await connection.end();
  }
}

if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = { seed, recipesData };

