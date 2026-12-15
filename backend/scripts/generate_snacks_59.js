const fs = require('fs');
const path = require('path');

const helper = (name, desc, type, prep, cook, cal, p, c, f, fib, ings, instr, tips, restr = []) => ({
  name,
  description: desc,
  category: 'Snacks',
  dietary_type: type,
  image_url: `/images/recipes/snacks/${name}.jpg`,
  preparation_time: prep,
  cooking_time: cook,
  servings: 2,
  calories: cal,
  protein: p,
  carbohydrates: c,
  fat: f,
  fiber: fib,
  saturated_fat: parseFloat((f * 0.22).toFixed(2)),
  sugar: parseFloat((c * 0.08).toFixed(2)),
  sodium: 190,
  calcium: 60,
  iron: 2.2,
  potassium: 280,
  vitamin_a: 40,
  vitamin_c: 15,
  instructions: instr,
  cooking_tips: tips,
  allergen_verification_status: 'Unverified',
  restriction_tags: restr,
  is_active: 1,
  ingredients: ings,
});

const snacksRecipes = [
  // 1. Vegetarian (25)
  helper(
    "Baked Paneer Tikka Skewers",
    "Spiced paneer cubes, bell peppers, and red onions threaded on skewers and baked until delightfully charred.",
    "Vegetarian", 15, 12, 260, 16.0, 12.0, 16.5, 3.0,
    [
      { name: "Paneer", quantity: "150", unit: "g" },
      { name: "Capsicum (Bell Pepper)", quantity: "1", unit: "piece" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Curd", quantity: "3", unit: "tbsp" },
      { name: "Tikka Masala", quantity: "1", unit: "tbsp" },
      { name: "Mustard Oil", quantity: "1", unit: "tsp" }
    ],
    ["Whisk thick curd with mustard oil, ginger-garlic paste, tikka masala, and chaat masala.", "Cut paneer, onions, and bell peppers into 1-inch squares and coat with marinade for 15 minutes.", "Thread alternately onto soaked bamboo skewers.", "Arrange skewers on a baking sheet and bake at 220°C for 10-12 minutes until charred at edges.", "Sprinkle chaat masala and fresh lemon juice.", "Serve hot with green mint coriander chutney."],
    ["Soak wooden skewers in water for 20 minutes to prevent scorching.", "High heat produces the characteristic smoky tandoori spots."],
    ["Dairy"]
  ),
  helper(
    "Masala Makhana Roasted Lotus Seeds",
    "Crisp, airy foxnuts roasted in a touch of ghee and tossed with turmeric, black pepper, and Himalayan pink salt.",
    "Vegetarian", 5, 8, 160, 4.5, 24.0, 5.0, 3.5,
    [
      { name: "Foxnuts (Makhana)", quantity: "2", unit: "cups" },
      { name: "Ghee", quantity: "1", unit: "tsp" },
      { name: "Turmeric Powder", quantity: "0.25", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" },
      { name: "Chaat Masala", quantity: "0.5", unit: "tsp" }
    ],
    ["Heat ghee in a wide heavy-bottomed kadhai over low heat.", "Add makhana and roast slowly, stirring continuously for 6-8 minutes until crisp and brittle.", "Add turmeric, freshly crushed black pepper, pink salt, and chaat masala.", "Toss briskly for 1 minute on lowest heat so spices coat the makhana evenly.", "Turn off flame and let cool completely; makhana crisps up further as it cools.", "Store in an airtight container or serve immediately."],
    ["Roast on lowest flame; rushing on high heat browns exterior while leaving center chewy.", "Test crispness by pressing a makhana between thumb and finger; it should shatter easily."],
    ["Dairy"]
  ),
  helper(
    "Paneer and Corn Stuffed Bell Peppers",
    "Halved mini bell peppers stuffed with seasoned cottage cheese, sweet corn, herbs, and baked until bubbly.",
    "Vegetarian", 12, 15, 230, 13.5, 18.0, 12.0, 4.0,
    [
      { name: "Capsicum (Bell Pepper)", quantity: "2", unit: "pieces" },
      { name: "Paneer", quantity: "100", unit: "g" },
      { name: "Sweet Corn", quantity: "0.5", unit: "cup" },
      { name: "Oregano", quantity: "0.5", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Cut bell peppers in half lengthwise and scoop out seeds and membranes.", "In a bowl, mix crumbled paneer, boiled sweet corn, oregano, chili flakes, and salt.", "Stuff the pepper halves generously with the paneer-corn mixture.", "Brush edges with olive oil and place in an oven-safe dish.", "Bake at 200°C for 15 minutes until peppers are tender-crisp and filling turns golden.", "Serve warm with fresh mint sauce."],
    ["Pre-bake pepper shells for 5 minutes if you prefer softer peppers.", "Crumbled paneer stays juicier than grated paneer."],
    ["Dairy"]
  ),
  helper(
    "Dahi Ke Kebab with Mint Chutney",
    "Crisp melt-in-mouth patties crafted from hung curd, grated paneer, finely minced green chilies, and roasted cumin.",
    "Vegetarian", 15, 12, 240, 12.0, 16.0, 14.5, 2.5,
    [
      { name: "Hung Curd", quantity: "1", unit: "cup" },
      { name: "Paneer", quantity: "60", unit: "g" },
      { name: "Roasted Besan", quantity: "2", unit: "tbsp" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Coriander Leaves", quantity: "2", unit: "tbsp" },
      { name: "Ghee", quantity: "1", unit: "tsp" }
    ],
    ["Hang curd in cheesecloth for 4 hours until all whey drains and thick mass remains.", "Grate paneer and mix with hung curd, roasted besan, chopped ginger, green chilies, and salt.", "Shape gently into round patties with lightly oiled hands.", "Dust patties lightly with roasted besan or breadcrumbs.", "Heat a non-stick griddle with a teaspoon of ghee and shallow fry patties for 3 minutes per side until golden.", "Serve immediately with fresh mint chutney."],
    ["Ensure curd is drained thoroughly so patties hold shape during cooking.", "Handle gently on the griddle; interior remains delightfully creamy."],
    ["Dairy"]
  ),
  helper(
    "Baked Palak Paneer Cutlets",
    "Golden oven-baked savory patties loaded with fresh spinach, grated paneer, boiled potato, and aromatic spices.",
    "Vegetarian", 15, 18, 210, 11.0, 22.0, 8.5, 4.5,
    [
      { name: "Spinach", quantity: "2", unit: "cups" },
      { name: "Paneer", quantity: "80", unit: "g" },
      { name: "Potato", quantity: "1", unit: "piece" },
      { name: "Chaat Masala", quantity: "0.5", unit: "tsp" },
      { name: "Whole Wheat Breadcrumbs", quantity: "2", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Blanch spinach, squeeze completely dry, and chop finely.", "Grate boiled potato and paneer; combine with chopped spinach in a bowl.", "Add ginger paste, cumin powder, chaat masala, salt, and breadcrumbs to bind.", "Shape into oval cutlets and arrange on a parchment-lined baking sheet.", "Brush lightly with olive oil and bake at 200°C for 18 minutes, flipping halfway.", "Serve crisp and hot with date-tamarind dip."],
    ["Squeeze spinach dry to avoid sticky batter that needs excess binder.", "Baking on parchment guarantees a crisp bottom crust without deep-frying."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Roasted Chickpea Sundal",
    "South Indian festival style boiled white chickpeas tempered with mustard seeds, curry leaves, and fresh coconut.",
    "Vegetarian", 10, 10, 220, 10.5, 34.0, 5.0, 7.5,
    [
      { name: "Chickpeas (Kabuli Chana)", quantity: "1", unit: "cup" },
      { name: "Fresh Grated Coconut", quantity: "2", unit: "tbsp" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Urad Dal", quantity: "0.5", unit: "tsp" },
      { name: "Curry Leaves", quantity: "6", unit: "pieces" },
      { name: "Coconut Oil", quantity: "1", unit: "tsp" }
    ],
    ["Pressure cook soaked chickpeas with salt until tender; drain completely.", "Heat coconut oil in a pan, add mustard seeds, urad dal, and split dry red chili.", "When dal turns golden, add curry leaves and a generous pinch of asafoetida.", "Toss in the cooked chickpeas and sauté on medium heat for 2 minutes.", "Turn off heat, add freshly grated coconut and a squeeze of fresh lemon juice.", "Toss well and serve warm as an energy-rich snack."],
    ["Cook chickpeas until soft but not mushy so each grain stays separate.", "Urad dal in the tempering adds an irresistible nutty crunch."],
    []
  ),
  helper(
    "Paneer Chilly Dry Stir-Fry",
    "Indo-Chinese style wok-tossed paneer cubes with bell peppers, spring onions, green chilies, and light soy seasoning.",
    "Vegetarian", 12, 10, 270, 15.0, 14.0, 17.0, 3.0,
    [
      { name: "Paneer", quantity: "140", unit: "g" },
      { name: "Capsicum (Bell Pepper)", quantity: "1", unit: "piece" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Soy Sauce", quantity: "1", unit: "tbsp" },
      { name: "Green Chilli", quantity: "2", unit: "pieces" },
      { name: "Sesame Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Cut paneer into cubes and sear on a hot skillet until lightly golden; remove.", "In same wok, heat sesame oil on high flame; add minced garlic, ginger, and slit green chilies.", "Add diced onions and bell peppers, tossing briskly for 2 minutes until crisp-tender.", "Add soy sauce, vinegar, black pepper, and a pinch of salt.", "Return seared paneer to wok and toss on high flame for 1 minute.", "Garnish with chopped spring onion greens and serve immediately."],
    ["Keep burner on high throughout to get the smoky wok aroma.", "Do not overcook peppers; they should stay crunchy."],
    ["Dairy", "Soy"]
  ),
  helper(
    "Corn Cheese Whole Wheat Toast",
    "Crisp whole wheat bread topped with sweet corn kernels, melted light cheese, green chilies, and oregano.",
    "Vegetarian", 8, 10, 240, 10.0, 32.0, 8.5, 4.0,
    [
      { name: "Whole Wheat Bread", quantity: "2", unit: "slices" },
      { name: "Sweet Corn", quantity: "0.5", unit: "cup" },
      { name: "Cheddar / Mozzarella Cheese", quantity: "40", unit: "g" },
      { name: "Capsicum (Bell Pepper)", quantity: "0.25", unit: "cup" },
      { name: "Oregano", quantity: "0.5", unit: "tsp" },
      { name: "Butter", quantity: "1", unit: "tsp" }
    ],
    ["Toast whole wheat bread lightly in toaster or on a dry tawa.", "In a bowl, mix boiled sweet corn, finely chopped bell peppers, green chilies, and grated cheese.", "Spread mixture evenly over the toasted bread slices.", "Sprinkle dried oregano and chili flakes on top.", "Place toasts in a skillet covered with a tight lid on low heat until cheese melts completely (or broil 3 minutes).", "Slice diagonally and serve immediately."],
    ["Covering skillet with a lid traps steam and melts cheese without burning bread base.", "Light pre-toasting prevents bread from getting soggy from corn moisture."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Crispy Besan Methi Muthia",
    "Gujarati steamed and pan-crisped savory dumplings made with fresh fenugreek leaves, gram flour, and sesame tempering.",
    "Vegetarian", 15, 20, 210, 8.5, 30.0, 6.5, 5.0,
    [
      { name: "Fresh Methi Leaves", quantity: "1.5", unit: "cups" },
      { name: "Besan (Gram Flour)", quantity: "0.75", unit: "cup" },
      { name: "Sesame Seeds", quantity: "1", unit: "tbsp" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Curd", quantity: "2", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Wash and chop methi leaves; knead with besan, curd, turmeric, chili powder, and salt into soft dough.", "Shape into cylindrical logs and place in a steamer basket.", "Steam for 15 minutes until a toothpick inserted comes out clean; let cool, then slice into roundels.", "Heat oil in a pan, crackle mustard seeds, sesame seeds, and curry leaves.", "Add sliced muthias and pan-fry on medium flame until edges are crisp and golden brown.", "Serve with tea or mint chutney."],
    ["Let muthias cool completely before slicing so they don't crumble.", "Toasted sesame seeds give muthia its signature nutty crunch."],
    ["Dairy"]
  ),
  helper(
    "Soya Paneer Seekh Kebab",
    "Protein-packed spiced skewers made with minced soya granules, grated paneer, mint, and roasted gram flour.",
    "Vegetarian", 15, 15, 250, 18.0, 18.0, 12.0, 4.5,
    [
      { name: "Soya Granules (Keema)", quantity: "0.5", unit: "cup" },
      { name: "Paneer", quantity: "80", unit: "g" },
      { name: "Roasted Besan", quantity: "2", unit: "tbsp" },
      { name: "Mint Leaves", quantity: "2", unit: "tbsp" },
      { name: "Garam Masala", quantity: "1", unit: "tsp" },
      { name: "Ghee", quantity: "1", unit: "tsp" }
    ],
    ["Soak soya granules in boiling water for 10 minutes, drain, and squeeze out all liquid thoroughly.", "Pulse squeezed soya, grated paneer, roasted besan, ginger, mint, and garam masala into a pliable dough.", "Mould mixture onto soaked skewers into elongated seekh kebabs.", "Heat a grill pan brushed with ghee and place seekh kebabs.", "Grill on medium heat, turning gently every 2 minutes until all sides are evenly charred.", "Sprinkle lemon juice and chaat masala, serving with onion rings and chutney."],
    ["Squeeze soya granules completely to ensure seekh dough binds firmly.", "Roasting besan before adding enhances flavor and binds moisture."],
    ["Dairy", "Soy"]
  ),
  helper(
    "Oats and Paneer Patties",
    "Wholesome skillet patties made with rolled oats, crumbled cottage cheese, grated carrots, and roasted cumin.",
    "Vegetarian", 12, 12, 220, 12.0, 22.0, 9.0, 4.0,
    [
      { name: "Rolled Oats", quantity: "0.75", unit: "cup" },
      { name: "Paneer", quantity: "80", unit: "g" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Cumin Powder", quantity: "0.5", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Powder half the oats and keep the other half whole.", "In a bowl, mix powdered and whole oats with crumbled paneer, grated carrot, and chopped green chilies.", "Season with roasted cumin powder, chaat masala, and pink salt.", "Add 2 tablespoons of warm water and knead into a cohesive dough; let rest 5 minutes.", "Shape into round flat patties.", "Pan-roast on a griddle with olive oil for 4 minutes per side until golden and crisp.", "Serve warm with yogurt dip."],
    ["Letting oat dough rest for 5 minutes allows oats to absorb moisture and bind naturally.", "Carrot adds pleasant natural sweetness and beta-carotene."],
    ["Dairy"]
  ),
  helper(
    "Vegetable Cheese Quesadilla Triangles",
    "Whole wheat tortilla filled with sweet corn, diced bell peppers, melted cheddar, and toasted crisp on a tawa.",
    "Vegetarian", 10, 10, 260, 11.5, 30.0, 10.5, 4.5,
    [
      { name: "Whole Wheat Roti", quantity: "2", unit: "pieces" },
      { name: "Sweet Corn", quantity: "0.5", unit: "cup" },
      { name: "Capsicum (Bell Pepper)", quantity: "0.5", unit: "cup" },
      { name: "Cheddar / Mozzarella Cheese", quantity: "40", unit: "g" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Place one whole wheat roti flat on a cutting board.", "Cover one half with boiled corn, diced peppers, and grated cheese.", "Sprinkle oregano, chili flakes, and salt; fold the other half over to form a semicircle.", "Heat a skillet on medium heat with half a teaspoon of oil.", "Cook quesadilla for 3 minutes per side, pressing with spatula until crisp and cheese is fully melted.", "Cut into triangular wedges and serve with salsa."],
    ["Press gently with a flat spatula while toasting to seal the edges.", "Use moderate heat so cheese melts before roti burns."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Herbed Hung Curd Dip with Carrot Sticks",
    "Thick creamy Greek-style strained yogurt whipped with garlic, fresh dill, and olive oil served with crisp vegetable batons.",
    "Vegetarian", 10, 0, 150, 9.5, 12.0, 7.0, 3.0,
    [
      { name: "Hung Curd", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "1.5", unit: "cups" },
      { name: "Cucumber", quantity: "1", unit: "cup" },
      { name: "Garlic", quantity: "2", unit: "cloves" },
      { name: "Dill Leaves", quantity: "1", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Whisk hung curd in a bowl with minced garlic, chopped fresh dill, and sea salt.", "Drizzle extra virgin olive oil over the top and dust with smoked paprika.", "Wash and peel carrots and cucumbers.", "Cut vegetables into uniform 3-inch finger batons.", "Chill dip in refrigerator for 15 minutes to let herbal flavors infuse.", "Serve cold with crisp vegetable crudités for dipping."],
    ["Straining curd completely yields a dip that rivals sour cream in richness.", "Chill before serving to let garlic and herb notes develop."],
    ["Dairy"]
  ),
  helper(
    "Paneer Stuffed Mushroom Caps",
    "Plump white button mushroom caps filled with herbed paneer, sweet corn, and baked until tender and juicy.",
    "Vegetarian", 12, 15, 190, 11.0, 10.0, 12.0, 3.0,
    [
      { name: "Mushroom", quantity: "10", unit: "pieces" },
      { name: "Paneer", quantity: "80", unit: "g" },
      { name: "Garlic", quantity: "3", unit: "cloves" },
      { name: "Sweet Corn", quantity: "2", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" }
    ],
    ["Wipe mushrooms clean; gently twist out stems and finely chop the stems.", "Sauté chopped mushroom stems and minced garlic in olive oil for 2 minutes.", "Mix sautéed stems with crumbled paneer, corn, black pepper, and salt.", "Stuff each mushroom cap generously with the paneer filling.", "Arrange on a baking tray and bake at 190°C for 14-16 minutes until mushrooms are tender.", "Serve warm as an elegant bite-sized appetizer."],
    ["Do not peel mushrooms; gently wipe clean with a damp towel.", "Using mushroom stems in filling minimizes waste and intensifies earthy flavor."],
    ["Dairy"]
  ),
  helper(
    "Baked Beetroot Paneer Tikki",
    "Ruby-red oven-baked cutlets combining sweet grated beetroot, protein-dense cottage cheese, and roasted peanuts.",
    "Vegetarian", 15, 18, 220, 11.5, 20.0, 10.5, 4.0,
    [
      { name: "Beetroot", quantity: "1", unit: "cup" },
      { name: "Paneer", quantity: "80", unit: "g" },
      { name: "Roasted Peanuts", quantity: "2", unit: "tbsp" },
      { name: "Chaat Masala", quantity: "0.5", unit: "tsp" },
      { name: "Roasted Besan", quantity: "2", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Grate beetroot and paneer finely into a mixing bowl.", "Add coarsely crushed roasted peanuts, roasted besan, chaat masala, and salt.", "Mix thoroughly until ingredients form a soft, workable dough.", "Shape into round flat patties.", "Arrange on a baking tray, brush lightly with olive oil, and bake at 200°C for 18 minutes.", "Serve hot with cooling mint curd chutney."],
    ["Crushed peanuts provide texture and healthy unsaturated fats.", "Beetroot lends vibrant color and natural antioxidants."],
    ["Dairy", "Peanuts"]
  ),
  helper(
    "Moong Dal Dahi Chaat",
    "Sprouted green gram tossed with chilled whisked yogurt, sweet tamarind chutney, and roasted cumin powder.",
    "Vegetarian", 10, 5, 210, 11.0, 32.0, 4.5, 6.0,
    [
      { name: "Green Gram Sprouts (Moong Sprouts)", quantity: "1", unit: "cup" },
      { name: "Curd", quantity: "0.75", unit: "cup" },
      { name: "Tamarind Chutney", quantity: "1", unit: "tbsp" },
      { name: "Green Chutney", quantity: "1", unit: "tbsp" },
      { name: "Roasted Cumin Powder", quantity: "0.5", unit: "tsp" },
      { name: "Chaat Masala", quantity: "0.5", unit: "tsp" }
    ],
    ["Steam sprouted moong for 4 minutes so they soften slightly while retaining crunch.", "Whisk fresh curd with a pinch of black salt and sugar until smooth.", "In serving bowls, layer warm steamed moong sprouts.", "Pour generous spoonfuls of chilled whisked curd over sprouts.", "Drizzle sweet tamarind chutney and spicy mint coriander chutney.", "Sprinkle roasted cumin, chaat masala, and pomegranate pearls; serve immediately."],
    ["Steaming sprouts briefly makes them easier on digestion.", "Whisk curd cold right before assembling."],
    ["Dairy"]
  ),
  helper(
    "Spiced Cottage Cheese Bites",
    "Tender paneer cubes lightly dusted with peri-peri spices, dry oregano, and pan-seared to a golden finish.",
    "Vegetarian", 8, 8, 230, 14.5, 6.0, 16.5, 1.5,
    [
      { name: "Paneer", quantity: "140", unit: "g" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" },
      { name: "Peri Peri Seasoning", quantity: "1", unit: "tsp" },
      { name: "Lemon Juice", quantity: "1", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.25", unit: "tsp" }
    ],
    ["Cut paneer into bite-sized half-inch cubes.", "In a small bowl, combine olive oil, peri-peri seasoning, black pepper, and lemon juice.", "Toss paneer cubes gently in spice mixture until evenly coated.", "Heat a non-stick griddle over medium heat.", "Sear paneer cubes for 2 minutes per side until all surfaces develop a golden crust.", "Transfer to a bowl, insert toothpicks, and serve hot."],
    ["Cook on medium-high for quick searing without toughening the interior.", "Peri-peri seasoning adds zesty heat with zero added sugar."],
    ["Dairy"]
  ),
  helper(
    "Sweet Corn Chaat with Chaat Masala",
    "Steamed golden corn kernels tossed with butter, amchur, green chilies, cilantro, and fresh lime juice.",
    "Vegetarian", 5, 8, 180, 5.5, 34.0, 3.5, 4.5,
    [
      { name: "Sweet Corn", quantity: "1.5", unit: "cups" },
      { name: "Butter", quantity: "1", unit: "tsp" },
      { name: "Chaat Masala", quantity: "0.5", unit: "tsp" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Coriander Leaves", quantity: "2", unit: "tbsp" }
    ],
    ["Steam sweet corn kernels for 6 minutes until tender and juicy.", "Transfer steaming hot corn to a mixing bowl.", "Add butter and stir immediately so it melts into the warm kernels.", "Add finely minced green chili, chaat masala, red chili powder, and black salt.", "Squeeze fresh lemon juice and toss thoroughly.", "Garnish with fresh cilantro and serve hot in paper cups."],
    ["Toss butter into the corn while steaming hot to glaze evenly.", "Fresh lemon juice cuts the sweetness and awakens the spices."],
    ["Dairy"]
  ),
  helper(
    "Grilled Zucchini Paneer Roll-Ups",
    "Thinly shaved zucchini ribbons rolled around spiced paneer filling and pan-grilled until golden and tender.",
    "Vegetarian", 12, 10, 190, 11.5, 8.0, 13.0, 3.0,
    [
      { name: "Zucchini", quantity: "2", unit: "pieces" },
      { name: "Paneer", quantity: "100", unit: "g" },
      { name: "Garlic", quantity: "2", unit: "cloves" },
      { name: "Oregano", quantity: "0.5", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Slice zucchini lengthwise into thin flexible ribbons using a mandoline or vegetable peeler.", "Mash paneer with minced garlic, oregano, chili flakes, and sea salt.", "Lay zucchini strips flat and place a spoonful of paneer mixture at one end.", "Roll tightly into neat cylinders and secure with a toothpick.", "Heat olive oil in a grill pan and place roll-ups seam-side down.", "Grill 2 minutes per side until zucchini has grill marks, serving warm."],
    ["Use a vegetable peeler to get uniformly thin ribbons that roll without snapping.", "Grilling seam-side down first seals the roll."],
    ["Dairy"]
  ),
  helper(
    "Baked Samosa with Potato Mint Filling",
    "Golden, crispy whole wheat pastry pockets stuffed with spiced potatoes, green peas, and fresh mint leaves.",
    "Vegetarian", 20, 22, 230, 6.0, 36.0, 7.5, 4.5,
    [
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Potato", quantity: "1.5", unit: "pieces" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Mint Leaves", quantity: "2", unit: "tbsp" },
      { name: "Carom Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Knead whole wheat flour, carom seeds, 1 tsp oil, and water into a firm dough; rest 15 minutes.", "Sauté boiled diced potatoes and peas with ginger, cumin, mint, and garam masala for filling.", "Roll dough into ovals, cut in half, form cones, and fill with potato mixture.", "Seal edges with a dab of water.", "Brush samosas lightly with oil and arrange on baking sheet.", "Bake at 190°C for 22 minutes until crisp and golden brown; serve with chutney."],
    ["Knead stiff dough for flaky pastry crust.", "Baking provides traditional samosa flavor with 70% less fat."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Roasted Cashew and Almond Trail Mix",
    "Crunchy oven-toasted almonds, cashews, and pumpkin seeds lightly seasoned with rosemary and sea salt.",
    "Vegetarian", 5, 10, 240, 7.5, 12.0, 19.0, 4.0,
    [
      { name: "Almonds", quantity: "0.5", unit: "cup" },
      { name: "Cashews", quantity: "0.5", unit: "cup" },
      { name: "Pumpkin Seeds", quantity: "2", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" },
      { name: "Rosemary", quantity: "0.5", unit: "tsp" }
    ],
    ["Toss whole almonds, raw cashews, and pumpkin seeds with olive oil in a bowl.", "Season with dried rosemary, sea salt, and a pinch of black pepper.", "Spread in a single layer on a baking sheet.", "Roast at 170°C for 8-10 minutes, stirring once halfway, until fragrant and golden.", "Let cool completely on the tray before snacking.", "Store in a glass jar for up to two weeks."],
    ["Roast at moderate heat (170°C) to toast evenly through without burning.", "Nuts crisp up significantly as they cool down."],
    ["Nuts"]
  ),
  helper(
    "Spinach Corn Sandwich Triangles",
    "Toasted whole wheat sandwich with a savory, creamy filling of blanched spinach, sweet corn, and mild spices.",
    "Vegetarian", 10, 8, 230, 9.0, 34.0, 7.5, 4.5,
    [
      { name: "Whole Wheat Bread", quantity: "2", unit: "slices" },
      { name: "Spinach", quantity: "1.5", unit: "cups" },
      { name: "Sweet Corn", quantity: "0.5", unit: "cup" },
      { name: "Milk", quantity: "2", unit: "tbsp" },
      { name: "Butter", quantity: "1", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" }
    ],
    ["Blanch spinach and chop finely; boil sweet corn.", "Sauté spinach and corn in butter with garlic, black pepper, and milk until thick.", "Spread filling between two slices of whole wheat bread.", "Toast on a hot griddle with a touch of butter until bread is golden and crisp.", "Slice into triangles and serve warm with tomato ketchup."],
    ["Simmer spinach and milk until thick so sandwich does not get soggy.", "Toast on medium heat for even crispness."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Baked Cheese and Herb Crisps",
    "Bite-sized whole wheat lavash triangles topped with light cheese, dried herbs, and baked until shatteringly crisp.",
    "Vegetarian", 10, 12, 190, 8.0, 26.0, 6.5, 3.5,
    [
      { name: "Whole Wheat Flour", quantity: "0.75", unit: "cup" },
      { name: "Cheddar / Mozzarella Cheese", quantity: "30", unit: "g" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" },
      { name: "Oregano", quantity: "0.5", unit: "tsp" },
      { name: "Sesame Seeds", quantity: "1", unit: "tsp" }
    ],
    ["Knead whole wheat flour, olive oil, and water into a smooth dough.", "Roll out as thinly as paper on a floured surface.", "Brush with olive oil, sprinkle finely grated cheese, oregano, and sesame seeds.", "Cut into small diamond or triangle crisps with a pizza cutter.", "Bake at 180°C for 10-12 minutes until bubbly and golden crisp.", "Cool on wire rack and serve with salsa."],
    ["Roll dough paper-thin for the crunchiest crackers.", "Watch carefully in final 2 minutes as thin crackers bake fast."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Paneer Pudina Bruschetta",
    "Toasted whole wheat baguette slices topped with fresh mint-cilantro paste and marinated crumbled paneer.",
    "Vegetarian", 10, 8, 220, 11.5, 24.0, 9.5, 3.5,
    [
      { name: "Whole Wheat Baguette", quantity: "4", unit: "slices" },
      { name: "Paneer", quantity: "80", unit: "g" },
      { name: "Mint Leaves", quantity: "0.5", unit: "cup" },
      { name: "Coriander Leaves", quantity: "0.5", unit: "cup" },
      { name: "Lemon Juice", quantity: "1", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Toast baguette slices on a skillet until golden and crusty.", "Blend mint, coriander, green chili, and lemon juice into vibrant thick pesto.", "Toss crumbled paneer with salt and chaat masala.", "Spread mint pesto over toasted baguette slices.", "Top with seasoned paneer crumbles and sliced cherry tomatoes.", "Serve immediately."],
    ["Keep chutney thick so bread stays delightfully crisp.", "Crumbled paneer creates rustic artisanal appearance."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Mixed Sprout Dahi Vada",
    "Steamed savory lentil-sprout dumplings soaked in seasoned whisked yogurt, cumin, and tamarind chutney.",
    "Vegetarian", 15, 15, 220, 12.0, 32.0, 4.0, 5.5,
    [
      { name: "Mixed Sprouts", quantity: "1", unit: "cup" },
      { name: "Yellow Moong Dal", quantity: "0.5", unit: "cup" },
      { name: "Curd", quantity: "1", unit: "cup" },
      { name: "Cumin Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Tamarind Chutney", quantity: "1", unit: "tbsp" }
    ],
    ["Grind soaked moong dal and mixed sprouts with ginger and green chili into a thick batter.", "Whisk batter vigorously to incorporate air.", "Pour batter into idli moulds and steam for 12 minutes until cooked; soak in warm water for 2 minutes and press gently.", "Whisk curd with black salt, cumin, and roasted chili powder.", "Place soft vadas in a shallow bowl and pour curd mixture over them.", "Garnish with sweet tamarind chutney, cilantro, and pomegranate pearls; serve chilled."],
    ["Steaming instead of deep-frying reduces fat by over 80%.", "Soaking steamed vadas briefly in warm water makes them incredibly soft and spongy."],
    ["Dairy"]
  ),

  // 2. Vegan (18)
  helper(
    "Roasted Masala Chana Jor Garam",
    "Flattened roasted black chickpeas tossed with chopped onions, tomatoes, green chilies, and tangy amchur.",
    "Vegan", 8, 5, 180, 9.0, 30.0, 2.5, 6.5,
    [
      { name: "Chana Jor Garam (Flattened Roasted Bengal Gram)", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "0.5", unit: "piece" },
      { name: "Tomato", quantity: "0.5", unit: "piece" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Chaat Masala", quantity: "0.5", unit: "tsp" }
    ],
    ["In a mixing bowl, combine roasted chana jor garam with finely chopped onions and tomatoes.", "Add minced green chilies and freshly chopped coriander.", "Sprinkle chaat masala, roasted cumin powder, and Himalayan pink salt.", "Squeeze fresh lemon juice over everything.", "Toss briskly with a spoon and serve immediately in paper cones."],
    ["Assemble right before eating so flattened chickpeas stay shatteringly crisp.", "Chana jor garam is an extraordinary source of plant protein and dietary fiber."],
    []
  ),
  helper(
    "Crispy Air-Fried Sweet Potato Wedges",
    "Thick-cut sweet potato wedges tossed with smoked paprika, garlic powder, and air-fried until crisp on edges.",
    "Vegan", 10, 18, 190, 3.5, 38.0, 3.5, 5.0,
    [
      { name: "Sweet Potato", quantity: "2", unit: "pieces" },
      { name: "Smoked Paprika", quantity: "1", unit: "tsp" },
      { name: "Garlic Powder", quantity: "0.5", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Scrub sweet potatoes and cut into uniform wedges.", "Soak wedges in cold water for 15 minutes to release starch; pat thoroughly dry.", "Toss wedges with olive oil, paprika, garlic powder, and salt.", "Arrange in air fryer basket in a single layer.", "Air-fry at 200°C for 16-18 minutes, shaking basket halfway through.", "Serve crisp with spicy mustard or guacamole."],
    ["Soaking in cold water and drying completely guarantees crisp edges.", "Do not overcrowd air fryer basket; cook in batches if necessary."],
    []
  ),
  helper(
    "Boiled Peanut Chaat with Raw Mango",
    "Tender boiled peanuts tossed with tart raw mango cubes, tomatoes, fresh coriander, and chaat spices.",
    "Vegan", 10, 10, 220, 9.5, 18.0, 14.0, 5.5,
    [
      { name: "Raw Peanuts", quantity: "1", unit: "cup" },
      { name: "Raw Mango", quantity: "0.25", unit: "cup" },
      { name: "Tomato", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "0.5", unit: "cup" },
      { name: "Chaat Masala", quantity: "0.5", unit: "tsp" }
    ],
    ["Pressure cook raw peanuts with salted water for 4 whistles until tender; drain.", "In a bowl, combine warm boiled peanuts, finely diced raw mango, onions, and tomatoes.", "Add chaat masala, black salt, and finely chopped green chilies.", "Toss thoroughly with fresh cilantro.", "Serve warm or chilled as a revitalizing afternoon snack."],
    ["Boiled peanuts are lower in free fats and easier to digest than fried peanuts.", "Raw mango adds crisp natural sourness without bottled vinegar."],
    ["Peanuts"]
  ),
  helper(
    "Sesame Roasted Edamame Pods",
    "Whole green edamame pods blistered in a skillet with toasted sesame oil, garlic, and coarse sea salt.",
    "Vegan", 5, 8, 160, 13.0, 12.0, 6.5, 5.0,
    [
      { name: "Edamame Pods", quantity: "2", unit: "cups" },
      { name: "Sesame Oil", quantity: "1", unit: "tsp" },
      { name: "Garlic", quantity: "2", unit: "cloves" },
      { name: "Sesame Seeds", quantity: "1", unit: "tsp" },
      { name: "Coarse Sea Salt", quantity: "0.5", unit: "tsp" }
    ],
    ["Boil edamame pods in salted water for 3 minutes; drain and pat dry.", "Heat sesame oil in a cast iron skillet on high flame.", "Add edamame pods and sear without stirring for 2 minutes to blister skin.", "Toss in minced garlic, toasted sesame seeds, and chili flakes; sauté 1 minute.", "Transfer to a bowl, sprinkle coarse sea salt, and serve hot."],
    ["Blistering pods in a smoking-hot skillet adds smoky flavor to outer skin.", "Pucker and pop beans directly into mouth."],
    ["Soy", "Sesame"]
  ),
  helper(
    "Steamed Vegetable Momos with Spicy Dip",
    "Translucent steamed dumplings filled with finely shredded cabbage, carrots, ginger, and garlic served with fiery tomato dip.",
    "Vegan", 20, 12, 190, 5.5, 36.0, 2.5, 4.0,
    [
      { name: "Whole Wheat Flour", quantity: "0.75", unit: "cup" },
      { name: "Cabbage", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Garlic", quantity: "3", unit: "cloves" },
      { name: "Soy Sauce", quantity: "1", unit: "tsp" }
    ],
    ["Knead flour and water into a smooth, soft dough; rest 15 minutes.", "Sauté finely shredded cabbage, carrots, ginger, and garlic in a teaspoon of oil with soy sauce for 2 minutes.", "Roll dough into paper-thin circles.", "Place a spoonful of filling in center, pleat edges together, and pinch to seal.", "Arrange momos in a greased steamer basket.", "Steam for 10-12 minutes until skin is shiny and non-sticky; serve hot with spicy chili dip."],
    ["Roll dumpling wrapper edges thinner than the center so pleats cook evenly.", "Do not over-steam or momo skin turns rubbery."],
    ["Gluten-containing foods", "Soy"]
  ),
  helper(
    "Poha Chivda Roasted Flattened Rice",
    "Light and crispy roasted flattened rice snack tossed with peanuts, roasted gram dal, curry leaves, and turmeric.",
    "Vegan", 8, 12, 190, 5.0, 32.0, 5.5, 3.5,
    [
      { name: "Thin Poha", quantity: "2", unit: "cups" },
      { name: "Roasted Peanuts", quantity: "2", unit: "tbsp" },
      { name: "Curry Leaves", quantity: "10", unit: "pieces" },
      { name: "Turmeric Powder", quantity: "0.25", unit: "tsp" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Dry roast thin poha in a heavy pan on low flame for 6-8 minutes until crisp; transfer to plate.", "In same pan, heat oil, add mustard seeds, peanuts, and curry leaves; fry until leaves are crisp.", "Add turmeric, green chilies, hing, and a pinch of salt.", "Turn off heat, immediately add roasted poha, and toss gently until golden.", "Let cool completely and store in an airtight jar."],
    ["Use thin poha (nylon poha) for the crispest chivda without frying.", "Roast on low heat while stirring gently so flakes don't break into powder."],
    ["Peanuts"]
  ),
  helper(
    "Spicy Roasted Kala Chana",
    "Crunchy roasted black chickpeas tossed with black pepper, dry mango powder, and Himalayan pink salt.",
    "Vegan", 5, 8, 195, 10.5, 30.0, 3.0, 7.5,
    [
      { name: "Roasted Kala Chana (Black Chickpeas)", quantity: "1", unit: "cup" },
      { name: "Amchur Powder", quantity: "0.5", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" },
      { name: "Cumin Powder", quantity: "0.5", unit: "tsp" },
      { name: "Mustard Oil", quantity: "0.5", unit: "tsp" }
    ],
    ["Place roasted kala chana in a mixing bowl.", "Add half a teaspoon of mustard oil and toss so spices adhere.", "Sprinkle amchur powder, black pepper, roasted cumin, and pink salt.", "Toss vigorously for 30 seconds until chickpeas are uniformly seasoned.", "Serve immediately as an ultra-convenient, high-protein snack."],
    ["A few drops of mustard oil allow dry spices to coat each chickpea without adding significant fat.", "Kala chana has one of the highest fiber-to-calorie ratios among legumes."],
    []
  ),
  helper(
    "Guacamole Stuffed Mini Peppers",
    "Sweet mini bell peppers sliced and stuffed with creamy fresh avocado guacamole, lime, and crushed chili flakes.",
    "Vegan", 10, 0, 160, 3.0, 14.0, 11.5, 5.0,
    [
      { name: "Sweet Mini Peppers", quantity: "6", unit: "pieces" },
      { name: "Avocado", quantity: "1", unit: "piece" },
      { name: "Tomato", quantity: "0.5", unit: "piece" },
      { name: "Onion", quantity: "0.25", unit: "piece" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Cilantro", quantity: "2", unit: "tbsp" }
    ],
    ["Slice sweet mini peppers in half lengthwise and scoop out seeds.", "Mash ripe avocado with fresh lime juice, finely diced red onion, minced tomato, and pink salt.", "Stir in chopped cilantro and a pinch of cumin powder.", "Spoon fresh guacamole generously into each mini pepper half.", "Dust with chili flakes or smoked paprika.", "Serve chilled immediately."],
    ["Mini sweet peppers provide bright, crisp crunch without spicy heat.", "Lime juice preserves the bright green color of avocado."],
    []
  ),
  helper(
    "Air-Fried Crispy Okra Fries",
    "Thinly sliced okra batons dusted with chickpea flour, amchur, and air-fried until light and shatteringly crisp.",
    "Vegan", 12, 14, 160, 5.0, 24.0, 4.5, 6.5,
    [
      { name: "Bhindi (Okra)", quantity: "250", unit: "g" },
      { name: "Besan (Gram Flour)", quantity: "2", unit: "tbsp" },
      { name: "Amchur Powder", quantity: "0.5", unit: "tsp" },
      { name: "Chili Powder", quantity: "0.5", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Wash okra and wipe completely dry with a towel; slice vertically into thin quarters.", "Toss okra with olive oil, amchur, chili powder, and besan until lightly coated.", "Preheat air fryer to 190°C.", "Spread okra in a single layer in the air fryer basket.", "Air-fry for 12-14 minutes, shaking basket every 4 minutes until crisp and golden.", "Sprinkle chaat masala and serve warm."],
    ["Ensure okra is bone-dry before slicing to eliminate slime completely.", "Besan coating gives a crispy exterior while air-frying."],
    []
  ),
  helper(
    "Baked Kale and Sesame Chips",
    "Crisp, paper-thin roasted curly kale leaves coated with olive oil, toasted sesame seeds, and sea salt.",
    "Vegan", 8, 12, 110, 4.0, 10.0, 6.5, 3.0,
    [
      { name: "Kale Leaves", quantity: "3", unit: "cups" },
      { name: "Sesame Seeds", quantity: "1", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" },
      { name: "Sea Salt", quantity: "0.5", unit: "tsp" }
    ],
    ["Wash kale, tear into bite-sized pieces, discarding thick center ribs.", "Dry kale thoroughly using a salad spinner or towels (moisture prevents crisping).", "Massage olive oil gently into every fold of the kale leaves.", "Spread in a single layer on a parchment-lined baking sheet; sprinkle sesame seeds and salt.", "Bake at 150°C for 10-12 minutes until crisp but still green.", "Let cool on tray for 3 minutes before enjoying."],
    ["Bake at low heat (150°C) so leaves dry into crisps without browning bitter.", "Tear out the fibrous central stems for the best crunch."],
    ["Sesame"]
  ),
  helper(
    "Millet and Vegetable Tikki",
    "Golden pan-seared patties made with cooked foxtail millet, mashed green peas, grated carrot, and ginger.",
    "Vegan", 15, 12, 210, 6.5, 36.0, 4.5, 5.5,
    [
      { name: "Foxtail Millet", quantity: "0.75", unit: "cup" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Cook foxtail millet in water until soft; mash lightly with a fork.", "Mash boiled green peas and combine with cooked millet, grated carrot, and ginger paste.", "Season with roasted cumin powder, chaat masala, and salt.", "Shape into round flat tikkis.", "Heat oil on a griddle and sear tikkis for 4 minutes per side until golden brown and crispy.", "Serve hot with green coriander chutney."],
    ["Foxtail millet provides low-glycemic sustained energy.", "Pan-sear on medium-low heat to ensure crisp crust without drying."],
    []
  ),
  helper(
    "Roasted Pumpkin and Sunflower Seeds",
    "Crunchy oven-toasted pumpkin and sunflower seeds seasoned with turmeric, smoked paprika, and sea salt.",
    "Vegan", 5, 10, 190, 8.0, 10.0, 15.0, 3.5,
    [
      { name: "Pumpkin Seeds", quantity: "0.5", unit: "cup" },
      { name: "Sunflower Seeds", quantity: "0.5", unit: "cup" },
      { name: "Olive Oil", quantity: "0.5", unit: "tsp" },
      { name: "Smoked Paprika", quantity: "0.5", unit: "tsp" },
      { name: "Turmeric Powder", quantity: "0.25", unit: "tsp" }
    ],
    ["Toss raw pumpkin and sunflower seeds with olive oil in a bowl.", "Add smoked paprika, turmeric, and sea salt; mix well.", "Spread in an even layer on a baking sheet.", "Roast at 160°C for 8-10 minutes, stirring once, until lightly golden and popping.", "Cool completely and enjoy as a nutrient-packed snack."],
    ["Seeds contain high concentrations of zinc and magnesium.", "Watch closely during the last 2 minutes as seeds toast rapidly."],
    []
  ),
  helper(
    "Stuffed Rice Paper Spring Rolls",
    "Crisp fresh Vietnamese style rolls packed with shredded carrots, cucumber, cabbage, and tofu with peanut-lime dipping sauce.",
    "Vegan", 15, 0, 180, 7.5, 26.0, 5.5, 3.5,
    [
      { name: "Rice Paper Wrappers", quantity: "4", unit: "pieces" },
      { name: "Tofu", quantity: "80", unit: "g" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Cucumber", quantity: "0.5", unit: "cup" },
      { name: "Mint Leaves", quantity: "12", unit: "pieces" },
      { name: "Peanut Butter", quantity: "1", unit: "tbsp" }
    ],
    ["Cut tofu, carrots, and cucumber into thin matchsticks.", "Dip a rice paper sheet in warm water for 5 seconds until pliable; lay on a clean damp cutting board.", "Arrange fresh mint leaves, tofu batons, and vegetable matchsticks in the center.", "Fold sides in and roll tightly from bottom into a neat cylinder.", "Whisk peanut butter, soy sauce, lime juice, and warm water for dipping sauce.", "Serve fresh rolls alongside creamy peanut dipping sauce."],
    ["Do not over-soak rice paper; it will soften further as you roll.", "Keep rolls separated on plate so they don't stick to each other."],
    ["Soy", "Peanuts"]
  ),
  helper(
    "Crispy Baked Beetroot Chips",
    "Thinly sliced ruby beetroot rounds seasoned with rosemary and pink salt, baked until delightfully crisp.",
    "Vegan", 10, 20, 130, 3.0, 24.0, 3.0, 4.5,
    [
      { name: "Beetroot", quantity: "2", unit: "pieces" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" },
      { name: "Rosemary", quantity: "0.5", unit: "tsp" },
      { name: "Pink Salt", quantity: "0.5", unit: "tsp" }
    ],
    ["Peel beetroots and slice as thinly as paper using a mandoline slicer.", "Toss slices with olive oil and dried rosemary in a bowl.", "Lay slices in a single layer on parchment-lined baking sheets without overlapping.", "Bake at 150°C for 18-20 minutes, flipping halfway through.", "Turn off oven and leave door ajar for 5 minutes so chips crisp up completely.", "Sprinkle with pink salt and serve."],
    ["Uniformly thin slices are essential for even dehydration and crunch.", "Beetroot shrinks significantly while baking."],
    []
  ),
  helper(
    "Steamed Corn on the Cob with Lime",
    "Sweet, juicy tender corn on the cob steamed hot and rubbed with fresh lime, red chili, and chaat masala.",
    "Vegan", 5, 10, 150, 4.5, 32.0, 1.5, 4.0,
    [
      { name: "Corn on the Cob", quantity: "2", unit: "pieces" },
      { name: "Lemon / Lime", quantity: "1", unit: "piece" },
      { name: "Chaat Masala", quantity: "0.5", unit: "tsp" },
      { name: "Red Chilli Powder", quantity: "0.25", unit: "tsp" },
      { name: "Black Salt", quantity: "0.5", unit: "tsp" }
    ],
    ["Husk corn and remove all silks.", "Steam corn in a steamer or pressure cooker for 8-10 minutes until tender and bright yellow.", "Mix chaat masala, red chili powder, and black salt on a small plate.", "Cut lime in half and dip the cut surface directly into the spice mix.", "Rub the spiced lime vigorously over all sides of the steaming corn cob.", "Serve piping hot on the cob."],
    ["Steaming retains natural sugars better than boiling in excess water.", "Rubbing spiced lime releases tart citrus juice directly into corn grooves."],
    []
  ),
  helper(
    "Roasted Black Bean Salsa Cups",
    "Crisp baked whole wheat cups filled with seasoned black beans, diced tomatoes, sweet corn, and lime juice.",
    "Vegan", 12, 12, 180, 8.5, 32.0, 2.5, 6.5,
    [
      { name: "Whole Wheat Tortilla / Roti", quantity: "2", unit: "pieces" },
      { name: "Black Beans", quantity: "0.75", unit: "cup" },
      { name: "Tomato", quantity: "0.5", unit: "cup" },
      { name: "Sweet Corn", quantity: "0.25", unit: "cup" },
      { name: "Cumin Powder", quantity: "0.5", unit: "tsp" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" }
    ],
    ["Cut whole wheat tortillas into small circles and press into muffin tin cups.", "Bake cups at 190°C for 8 minutes until crisp and golden.", "In a bowl, toss cooked black beans, diced tomatoes, sweet corn, cumin, cilantro, and lime juice.", "Spoon fresh black bean salsa into the crisp baked cups.", "Garnish with jalapeno slices and serve immediately."],
    ["Bake tortilla cups until firm so they don't soften quickly from salsa.", "Black beans offer substantial dietary fiber and folate."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Energy Date Nut Ladoo Bites",
    "Naturally sweet, no-bake energy bites made with Medjool dates, toasted almonds, walnuts, and chia seeds.",
    "Vegan", 10, 0, 190, 4.5, 26.0, 9.0, 4.0,
    [
      { name: "Dates (Khajoor)", quantity: "1", unit: "cup" },
      { name: "Almonds", quantity: "0.25", unit: "cup" },
      { name: "Walnuts", quantity: "0.25", unit: "cup" },
      { name: "Chia Seeds", quantity: "1", unit: "tbsp" },
      { name: "Cardamom", quantity: "0.25", unit: "tsp" }
    ],
    ["Pit dates and pulse in a food processor until a sticky paste forms.", "Add almonds, walnuts, and chia seeds; pulse until nuts are coarsely chopped and incorporated.", "Stir in ground cardamom powder.", "Grease hands lightly and roll mixture into small 1-inch spherical energy balls.", "Roll balls in desiccated coconut or chia seeds if desired.", "Refrigerate for 15 minutes to firm up and enjoy."],
    ["Dates provide natural sweetness with zero refined sugar.", "Store in refrigerator for up to 3 weeks for an on-the-go snack."],
    ["Nuts"]
  ),
  helper(
    "Raw Banana Chips Baked with Turmeric",
    "Thinly sliced raw plantains tossed with cold-pressed coconut oil, turmeric, and sea salt, baked to golden perfection.",
    "Vegan", 10, 15, 170, 2.5, 32.0, 4.5, 3.5,
    [
      { name: "Raw Banana (Plantain)", quantity: "2", unit: "pieces" },
      { name: "Turmeric Powder", quantity: "0.5", unit: "tsp" },
      { name: "Coconut Oil", quantity: "1", unit: "tsp" },
      { name: "Sea Salt", quantity: "0.5", unit: "tsp" }
    ],
    ["Peel raw bananas and slice thinly into rounds using a mandoline.", "Soak slices in water with turmeric and salt for 5 minutes; drain and dry thoroughly on paper towels.", "Toss slices with coconut oil.", "Arrange in a single layer on parchment-lined baking sheets.", "Bake at 180°C for 14-16 minutes until crisp and edges curl slightly.", "Cool completely for maximum crispness and enjoy."],
    ["Drying raw banana slices completely prevents soggy chips.", "Coconut oil gives authentic Kerala flavor."],
    []
  ),

  // 3. Eggetarian (8)
  helper(
    "Deviled Eggs with Paprika and Mustard",
    "Hard-boiled egg whites filled with a creamy yolk emulsion whipped with Dijon mustard, Greek yogurt, and smoked paprika.",
    "Eggetarian", 12, 10, 180, 13.0, 2.0, 13.5, 0.5,
    [
      { name: "Egg", quantity: "3", unit: "pieces" },
      { name: "Curd / Greek Yogurt", quantity: "2", unit: "tbsp" },
      { name: "Mustard Paste", quantity: "1", unit: "tsp" },
      { name: "Smoked Paprika", quantity: "0.5", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.25", unit: "tsp" }
    ],
    ["Hard boil eggs, cool in ice water, peel, and cut in half lengthwise.", "Gently remove yolks and transfer to a small mixing bowl.", "Mash yolks with Greek yogurt, Dijon mustard, black pepper, and salt until silky smooth.", "Spoon or pipe yolk mixture back into egg white halves.", "Dust tops with smoked paprika and garnish with micro-greens.", "Chill for 15 minutes before serving."],
    ["Using Greek yogurt instead of mayo provides creamy richness with lower saturated fat.", "Ice bath makes peeling eggshells effortless."],
    ["Eggs", "Dairy"]
  ),
  helper(
    "Baked Egg and Spinach Muffin Cups",
    "Individual savory egg muffins baked with chopped baby spinach, sweet red peppers, and a touch of cheddar.",
    "Eggetarian", 10, 15, 190, 14.5, 4.0, 13.0, 1.5,
    [
      { name: "Egg", quantity: "3", unit: "pieces" },
      { name: "Spinach", quantity: "1.5", unit: "cups" },
      { name: "Capsicum (Bell Pepper)", quantity: "0.5", unit: "cup" },
      { name: "Cheddar / Mozzarella Cheese", quantity: "30", unit: "g" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" }
    ],
    ["Chop spinach and bell peppers finely.", "Whisk eggs with a splash of milk, black pepper, and salt in a bowl.", "Grease a 4-cup muffin tin lightly with oil.", "Distribute chopped vegetables evenly into the muffin cups.", "Pour whisked egg mixture over vegetables until two-thirds full.", "Top with grated cheese and bake at 180°C for 15 minutes until puffed and golden."],
    ["Bake until egg centers are springy to touch.", "These keep refrigerated for 4 days for grab-and-go snacking."],
    ["Eggs", "Dairy"]
  ),
  helper(
    "Boiled Egg Chaat with Sev and Onions",
    "Sliced boiled eggs topped with diced onions, tomatoes, green chilies, tamarind chutney, and a sprinkle of sev.",
    "Eggetarian", 8, 8, 210, 13.5, 14.0, 11.5, 2.5,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Onion", quantity: "0.5", unit: "piece" },
      { name: "Tomato", quantity: "0.5", unit: "piece" },
      { name: "Chaat Masala", quantity: "0.5", unit: "tsp" },
      { name: "Tamarind Chutney", quantity: "1", unit: "tbsp" },
      { name: "Sev", quantity: "1", unit: "tbsp" }
    ],
    ["Hard boil eggs, peel, and slice each into thick roundels.", "Arrange egg slices neatly on a serving platter.", "Top each slice with finely chopped onions, tomatoes, and green chilies.", "Drizzle sweet tamarind date chutney and mint chutney.", "Sprinkle chaat masala and roasted cumin powder.", "Garnish with crisp sev and fresh cilantro, serving immediately."],
    ["Slice eggs with a wet knife for clean, sharp edges.", "Assemble right before serving so sev remains crunchy."],
    ["Eggs"]
  ),
  helper(
    "Spiced Egg Cutlets with Green Chutney",
    "Grated boiled eggs and mashed potatoes blended with herbs and spices, pan-crisped into savory cutlets.",
    "Eggetarian", 12, 12, 220, 11.0, 22.0, 10.0, 3.5,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Potato", quantity: "1", unit: "piece" },
      { name: "Garam Masala", quantity: "0.5", unit: "tsp" },
      { name: "Whole Wheat Breadcrumbs", quantity: "2", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Grate hard-boiled eggs and boiled potato into a mixing bowl.", "Add finely chopped green chilies, ginger, cilantro, garam masala, and salt.", "Mix gently to form a workable dough; shape into oval cutlets.", "Coat cutlets lightly with whole wheat breadcrumbs.", "Heat a non-stick pan with a teaspoon of oil and place cutlets.", "Shallow fry for 3-4 minutes per side until golden brown and crispy; serve with mint chutney."],
    ["Grate eggs when completely cold to prevent mushiness.", "Breadcrumbs provide a light, crispy outer shell."],
    ["Eggs", "Gluten-containing foods"]
  ),
  helper(
    "Hard-Boiled Egg Salad Lettuce Cups",
    "Creamy chopped boiled egg salad with celery, mustard, and dill scooped into crisp, fresh romaine lettuce boats.",
    "Eggetarian", 10, 8, 170, 13.0, 4.0, 11.5, 1.5,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Romaine Lettuce Leaves", quantity: "4", unit: "pieces" },
      { name: "Curd / Greek Yogurt", quantity: "2", unit: "tbsp" },
      { name: "Celery", quantity: "2", unit: "tbsp" },
      { name: "Mustard Paste", quantity: "0.5", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" }
    ],
    ["Hard boil eggs, cool, peel, and dice into half-inch pieces.", "In a bowl, mix Greek yogurt, mustard, chopped celery, salt, and black pepper.", "Gently fold diced eggs into the yogurt dressing.", "Wash and dry crisp romaine lettuce leaves.", "Spoon egg salad into each lettuce leaf boat.", "Garnish with freshly cracked pepper and chopped chives; serve immediately."],
    ["Romaine lettuce leaves make refreshing, zero-carb edible serving cups.", "Finely diced celery provides delightful crisp contrast."],
    ["Eggs", "Dairy"]
  ),
  helper(
    "Egg and Herb Toast Fingers",
    "Whole wheat toast topped with mashed soft-boiled eggs, fresh chives, sea salt, and extra virgin olive oil.",
    "Eggetarian", 8, 6, 210, 12.0, 22.0, 8.5, 3.0,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Whole Wheat Bread", quantity: "2", unit: "slices" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" },
      { name: "Fresh Chives", quantity: "1", unit: "tbsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" }
    ],
    ["Boil eggs for 7 minutes so yolks are jammy; plunge into ice water and peel.", "Toast whole wheat bread slices until golden and crisp.", "Cut toast slices into 1-inch wide fingers.", "Coarsely fork-mash jammy eggs with sea salt and black pepper.", "Spread mashed eggs evenly across toast fingers.", "Drizzle with extra virgin olive oil, scatter fresh chives, and serve."],
    ["A 7-minute boil produces the perfect jammy yolk texture.", "Toast bread well so fingers remain sturdy."],
    ["Eggs", "Gluten-containing foods"]
  ),
  helper(
    "Egg Pepper Fry Skewers",
    "Boiled egg halves seasoned with crushed black pepper, fennel, and curry leaves skewered with bell peppers.",
    "Eggetarian", 10, 8, 190, 13.0, 8.0, 12.0, 2.0,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Capsicum (Bell Pepper)", quantity: "1", unit: "piece" },
      { name: "Black Pepper", quantity: "1", unit: "tsp" },
      { name: "Fennel Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Coconut Oil", quantity: "1", unit: "tsp" }
    ],
    ["Hard boil eggs, peel, and cut into quarters.", "Heat coconut oil, toast fennel seeds, curry leaves, and freshly ground pepper.", "Toss bell pepper cubes and egg wedges gently in the spiced oil for 2 minutes.", "Thread seasoned bell peppers and egg wedges onto bamboo skewers.", "Sprinkle with pink salt and lemon juice.", "Serve warm with mint chutney."],
    ["Toss gently so egg yolks don't detach from whites.", "Freshly crushed black pepper gives pungent warmth."],
    ["Eggs"]
  ),
  helper(
    "Mini Masala Omelette Bites",
    "Bite-sized baked mini omelettes studded with green chilies, onions, tomatoes, and fresh coriander leaves.",
    "Eggetarian", 8, 12, 170, 13.5, 4.5, 11.0, 1.5,
    [
      { name: "Egg", quantity: "3", unit: "pieces" },
      { name: "Onion", quantity: "0.5", unit: "piece" },
      { name: "Tomato", quantity: "0.5", unit: "piece" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Coriander Leaves", quantity: "2", unit: "tbsp" }
    ],
    ["Whisk eggs with finely chopped onions, tomatoes, green chilies, cilantro, turmeric, and salt.", "Grease mini muffin tins with olive oil.", "Pour egg mixture into cups until three-quarters full.", "Bake at 180°C for 10-12 minutes until eggs puff and set.", "Cool for 2 minutes and pop out mini omelettes.", "Serve warm with toast or chutney."],
    ["Mini muffin tins produce portion-controlled snack bites.", "Turmeric adds warm yellow color and anti-inflammatory benefit."],
    ["Eggs"]
  ),

  // 4. Non-Vegetarian (8)
  helper(
    "Baked Lemon Herb Chicken Skewers",
    "Bite-sized chicken breast cubes marinated in lemon juice, oregano, garlic, and baked until tender and juicy.",
    "Non-Vegetarian", 12, 12, 220, 28.0, 4.0, 10.0, 1.0,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Lemon Juice", quantity: "1.5", unit: "tbsp" },
      { name: "Oregano", quantity: "1", unit: "tsp" },
      { name: "Garlic", quantity: "3", unit: "cloves" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Cut chicken breast into 1-inch bite-sized cubes.", "Toss with olive oil, lemon juice, minced garlic, oregano, and black pepper; marinate 15 minutes.", "Thread chicken cubes onto soaked skewers.", "Place on a baking rack over a tray.", "Bake at 200°C for 12 minutes, turning once, until cooked through and lightly browned.", "Serve hot with lemon wedges and mint dip."],
    ["Bake on an elevated wire rack for even heat circulation.", "Do not overbake to keep chicken breast juicy."],
    []
  ),
  helper(
    "Crispy Baked Chicken Tenders",
    "Lean chicken breast strips coated with seasoned whole wheat breadcrumbs and baked until crisp on the outside.",
    "Non-Vegetarian", 12, 15, 240, 30.0, 14.0, 6.5, 2.0,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Whole Wheat Breadcrumbs", quantity: "0.5", unit: "cup" },
      { name: "Egg", quantity: "1", unit: "piece" },
      { name: "Paprika", quantity: "0.5", unit: "tsp" },
      { name: "Garlic Powder", quantity: "0.5", unit: "tsp" }
    ],
    ["Cut chicken breast into finger-sized strips.", "Season strips with salt and garlic powder.", "Dip each chicken strip into beaten egg, then roll in whole wheat breadcrumbs mixed with paprika.", "Arrange on a parchment-lined baking sheet.", "Bake at 200°C for 14-16 minutes until breadcrumbs are golden and crisp.", "Serve warm with homemade yogurt honey-mustard dip."],
    ["Press breadcrumbs firmly onto chicken strips so coating stays intact.", "Whole wheat breadcrumbs add nutty flavor and extra fiber."],
    ["Eggs", "Gluten-containing foods"]
  ),
  helper(
    "Spiced Fish Cutlets with Mint Chutney",
    "Steamed white fish mashed with boiled potato, ginger, green chilies, and pan-crisped into patties.",
    "Non-Vegetarian", 15, 12, 210, 20.0, 16.0, 7.5, 2.5,
    [
      { name: "Fish Fillet (Tilapia / Cod)", quantity: "160", unit: "g" },
      { name: "Potato", quantity: "1", unit: "piece" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Green Chilli", quantity: "1", unit: "piece" },
      { name: "Whole Wheat Breadcrumbs", quantity: "2", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Steam fish fillet with turmeric and salt for 6 minutes; flake thoroughly, removing any bones.", "Combine flaked fish with mashed boiled potato, ginger, green chili, and garam masala.", "Shape into round patties and dust lightly with breadcrumbs.", "Heat oil on a skillet and shallow fry patties for 3 minutes per side until golden brown.", "Drain on paper towels.", "Serve hot with green mint chutney and lemon wedges."],
    ["Steam fish rather than boiling to avoid waterlogged cutlet mixture.", "Check carefully for any stray bones while flaking fish."],
    ["Fish", "Gluten-containing foods"]
  ),
  helper(
    "Shredded Chicken Lettuce Wrap Bites",
    "Savory seasoned shredded chicken tossed with spring onions, ginger, and hoisin scooped into chilled lettuce cups.",
    "Non-Vegetarian", 10, 10, 180, 24.0, 6.0, 6.5, 2.0,
    [
      { name: "Chicken Breast", quantity: "160", unit: "g" },
      { name: "Iceberg / Romaine Lettuce", quantity: "4", unit: "cups" },
      { name: "Ginger", quantity: "1", unit: "tsp" },
      { name: "Soy Sauce", quantity: "1", unit: "tbsp" },
      { name: "Sesame Oil", quantity: "1", unit: "tsp" }
    ],
    ["Poach chicken breast until tender and shred with two forks.", "Heat sesame oil in a skillet, sauté minced ginger, garlic, and chopped water chestnuts or celery.", "Add shredded chicken, soy sauce, and a dash of rice vinegar; toss for 2 minutes on high heat.", "Wash and separate crisp iceberg lettuce cups.", "Spoon warm shredded chicken mixture into chilled lettuce cups.", "Garnish with sliced spring onions and serve immediately."],
    ["Temperature contrast between hot chicken and crisp chilled lettuce is delicious.", "Poach chicken breast gently on low heat to keep it tender."],
    ["Soy"]
  ),
  helper(
    "Chicken Tikka Bites with Lemon Dip",
    "Bite-sized chicken tikka pieces roasted with tandoori spices and served with a zesty lemon-yogurt dipping sauce.",
    "Non-Vegetarian", 15, 12, 230, 27.0, 6.0, 11.0, 1.5,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Curd", quantity: "0.25", unit: "cup" },
      { name: "Tandoori Masala", quantity: "1", unit: "tbsp" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Cut chicken into bite-sized half-inch cubes.", "Marinate chicken in curd, tandoori masala, lemon juice, ginger-garlic paste, and salt for 15 minutes.", "Thread onto mini skewers or spread on a baking tray.", "Bake at 220°C for 10-12 minutes until charred and cooked through.", "Whisk curd with lemon juice and chaat masala for the dip.", "Serve hot bites with lemon dip."],
    ["Bake at high heat for authentic tandoor char.", "Cut chicken small for quick, even cooking."],
    ["Dairy"]
  ),
  helper(
    "Garlic Pepper Prawn Skewers",
    "Succulent prawns marinated with crushed black pepper, minced garlic, lemon juice, and pan-grilled on skewers.",
    "Non-Vegetarian", 10, 8, 170, 22.0, 4.0, 7.5, 1.0,
    [
      { name: "Prawns (Shrimp)", quantity: "180", unit: "g" },
      { name: "Garlic", quantity: "4", unit: "cloves" },
      { name: "Black Pepper", quantity: "1", unit: "tsp" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Peel and devein prawns; pat completely dry.", "Toss with olive oil, minced garlic, crushed black pepper, sea salt, and lemon juice.", "Thread 3-4 prawns per bamboo skewer.", "Heat a grill pan on medium-high heat.", "Grill skewers for 2 minutes per side until prawns turn pink and opaque.", "Serve hot with lemon wedges and cilantro."],
    ["Do not overcook prawns; 4 minutes total keeps them tender and juicy.", "Dry prawns thoroughly before grilling so they sear with char marks."],
    ["Crustaceans"]
  ),
  helper(
    "Baked Chicken Meatball Bites",
    "Tender minced chicken meatballs seasoned with Italian herbs, garlic, parmesan, and baked to golden perfection.",
    "Non-Vegetarian", 12, 15, 210, 26.0, 6.0, 9.5, 1.5,
    [
      { name: "Minced Chicken Breast", quantity: "180", unit: "g" },
      { name: "Garlic", quantity: "3", unit: "cloves" },
      { name: "Oregano", quantity: "0.5", unit: "tsp" },
      { name: "Whole Wheat Breadcrumbs", quantity: "2", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["In a bowl, mix minced chicken, minced garlic, dried oregano, breadcrumbs, salt, and black pepper.", "Shape into 1-inch mini meatballs with damp hands.", "Place meatballs on a baking sheet greased with olive oil.", "Bake at 200°C for 12-14 minutes until cooked through and lightly browned on top.", "Insert toothpicks into each meatball.", "Serve warm with marinara dipping sauce."],
    ["Damp hands prevent minced chicken from sticking when shaping.", "Baking produces tender meatballs without excess frying oil."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Pan-Seared Salmon Cucumber Bites",
    "Crisp cucumber rounds topped with flaky pan-seared salmon, fresh dill sprigs, and lemon zest.",
    "Non-Vegetarian", 10, 8, 180, 18.0, 4.0, 10.5, 1.0,
    [
      { name: "Salmon Fillet", quantity: "140", unit: "g" },
      { name: "Cucumber", quantity: "1.5", unit: "pieces" },
      { name: "Lemon Juice", quantity: "1", unit: "tsp" },
      { name: "Dill Leaves", quantity: "1", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Season salmon fillet with salt, black pepper, and lemon juice.", "Sear salmon in a skillet with olive oil for 3 minutes per side until cooked through.", "Flake salmon gently with a fork into bite-sized flakes.", "Slice cucumber into thick half-inch rounds.", "Place a warm flake of salmon on each cucumber round.", "Garnish with fresh dill and lemon zest; serve immediately."],
    ["Salmon provides heart-healthy omega-3 fatty acids.", "Crisp cucumber rounds make an elegant low-carb vehicle for seared fish."],
    ["Fish"]
  )
];

console.log('Generated snacks recipes:', snacksRecipes.length);

fs.writeFileSync(
  path.join(__dirname, 'data_snacks_59.js'),
  '/**\n * 59 Unique Snacks Recipes for MealMate Expansion\n */\nmodule.exports = ' +
    JSON.stringify(snacksRecipes, null, 2) +
    ';\n'
);
console.log('Successfully wrote data_snacks_59.js');
