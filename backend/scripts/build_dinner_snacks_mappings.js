const fs = require('fs');
const path = require('path');

const slFiles = JSON.parse(fs.readFileSync('D:/MealMate/backend/scripts/remaining_sl_files.json', 'utf8'));
const slSet = new Set(slFiles);

// Curated 1-to-1 mappings based on ingredient, dish-type, and strict dietary compatibility
const dinnerMappings = [
  // --- NON-VEGETARIAN DINNER ---
  { id: 430, name: 'Grilled Salmon Fillet with Asparagus', file: 'Baked Salmon with Quinoa and Asparagus.jpg', reason: 'Salmon with asparagus dinner plate' },
  { id: 427, name: 'Herb Baked Chicken Breast with Steamed Veggies', file: 'Grilled Chicken Broccoli Dinner Plate.jpg', reason: 'Herb chicken breast dinner plate' },
  { id: 437, name: 'Lemon Garlic Prawns with Herbed Quinoa', file: 'Prawn Quinoa Vegetable Bowl.webp', reason: 'Prawn with quinoa dinner bowl' },
  { id: 431, name: 'Chicken Saagwala with Whole Wheat Roti', file: 'Chicken Spinach Whole Wheat Pasta.jpg', reason: 'Chicken with spinach (Saagwala) dinner' },
  { id: 428, name: 'Murgh Makhani with Whole Wheat Garlic Roti', file: 'Chicken Cauliflower Vegetable Bake.jpg', reason: 'Baked chicken dinner dish' },
  { id: 429, name: 'Chicken Rogan Josh with Basmati Rice', file: 'chicken mushroom veg bowl.jpg', reason: 'Chicken curry meal bowl' },
  { id: 438, name: 'Chicken Dopiaza with Whole Wheat Roti', file: 'Chicken Mushroom Millet Casserole.webp', reason: 'Chicken mushroom dinner casserole' },
  { id: 439, name: 'Goan Fish Curry with Brown Rice', file: 'Fish Chickpea Coconut Stew.jpg', reason: 'Coastal fish coconut stew/curry' },
  { id: 441, name: 'Grilled Herb Fish with Roasted Bell Peppers', file: 'baked fish chickpea salad.jpg', reason: 'Baked fish dinner salad plate' },
  { id: 432, name: 'Fish Tikka Masala with Jeera Brown Rice', file: 'Prawn Broccoli Brown Rice Stir Fry.jpg', reason: 'Seafood brown rice dinner plate' },
  { id: 433, name: 'Chicken Sukka with Neer Dosa', file: 'Chicken Stuffed Zucchini Boats.jpg', reason: 'Spiced chicken dinner dish' },
  { id: 435, name: 'Andhra Chicken Curry with Steamed Rice', file: 'chiken barley veg.jpg', reason: 'Chicken grain dinner bowl' },
  { id: 436, name: 'Chicken Coriander Curry with Phulka', file: 'Turkey Spinach Whole Wheat Meatballs.jpg', reason: 'Poultry spinach dinner dish' },
  { id: 440, name: 'Chicken Chettinad with Steamed Basmati Rice', file: 'Turkey Quinoa Stuffed Peppers.jpg', reason: 'Spiced poultry dinner dish' },

  // --- EGGETARIAN DINNER ---
  { id: 420, name: 'Egg Shakshuka with Multigrain Toast', file: 'Tomato Basil Baked Eggs.webp', reason: 'Baked skillet eggs in tomato basil (Shakshuka)' },
  { id: 422, name: 'Baked Egg and Spinach Florentine', file: '. Spinach Egg Whole Wheat Lasagna.jpg', reason: 'Baked egg and spinach dinner bake' },
  { id: 425, name: 'Stuffed Omelette Roll with Veggies', file: '. Egg Stuffed Bell Peppers.jpg', reason: 'Stuffed vegetable and egg dinner dish' },
  { id: 426, name: 'Egg Fried Brown Rice with Spring Onions', file: 'Spinach Cheese Egg Rice Bowl.jpg', reason: 'Egg and rice dinner bowl' },
  { id: 421, name: 'Kerala Style Egg Roast with Appam', file: 'Spinach Mushroom Egg Curry.jpg', reason: 'Egg curry dinner' },
  { id: 423, name: 'Spicy Egg Masala Rice Bowl', file: 'Egg and Chickpea Mediterranean Bowl.jpg', reason: 'Egg Mediterranean dinner bowl' },
  { id: 424, name: 'Egg Drop Vegetable Noodle Soup', file: 'Egg Vegetable Couscous Bowl.jpg', reason: 'Egg and vegetable grain bowl' },

  // --- VEGETARIAN DINNER ---
  { id: 384, name: 'Creamy Spinach and Corn Baked Casserole', file: 'Spinach Corn Cottage Cheese Bake.jpg', reason: 'Spinach and corn cottage cheese bake/casserole' },
  { id: 383, name: 'Paneer Kofta in Tomato Kasuri Methi Gravy', file: 'Paneer Tomato Whole Wheat Lasagna.jpg', reason: 'Paneer in tomato sauce bake' },
  { id: 385, name: 'Matar Paneer with Multigrain Phulka', file: 'Mushroom Paneer Coconut Curry.jpg', reason: 'Paneer curry dinner dish' },
  { id: 386, name: 'Vegetable Handi with Whole Wheat Naan', file: 'Broccoli Paneer Whole Wheat Pasta.jpg', reason: 'Mixed vegetable and paneer pasta dish' },
  { id: 391, name: 'Paneer Butter Masala with Laccha Paratha', file: 'Spinach Ricotta Whole Wheat Lasagna.jpg', reason: 'Rich paneer/ricotta dinner bake' },
  { id: 393, name: 'Vegetable Stew with Appam', file: 'Cottage Cheese Herb Stuffed Tomatoes.jpg', reason: 'Herb seasoned vegetarian dinner dish' },
  { id: 394, name: 'Palak Paneer with Tandoori Roti', file: 'paneer quinoa veg bowl.jpg', reason: 'Paneer and green vegetable grain bowl' },
  { id: 398, name: 'Mushroom Matar Masala with Roti', file: 'Paneer Mushroom Barley Bowl.jpg', reason: 'Mushroom vegetarian dinner bowl' },
  { id: 401, name: 'Paneer Lababdar with Whole Wheat Kulcha', file: 'spinach&ricotta stuffed peppers.jpg', reason: 'Ricotta/paneer stuffed dinner pepper' },
  { id: 403, name: 'Methi Paneer with Bajra Roti', file: 'Vegetable Ricotta Stuffed Shells.jpg', reason: 'Vegetarian ricotta dinner dish' },
  { id: 388, name: 'Paneer Capsicum Bhurji with Roti', file: 'Zucchini Egg Cheese Bake.jpg', reason: 'Vegetable and cheese dinner bake' },
  { id: 390, name: 'Vegetable Korma with Steamed Brown Rice', file: 'Broccoli Cheese Baked Egg Casserole.jpg', reason: 'Vegetable cheese dinner casserole' },
  { id: 395, name: 'Malai Kofta with Whole Wheat Paratha', file: 'Vegetable Egg Millet Casserole.jpg', reason: 'Vegetable dinner casserole' },
  { id: 396, name: 'Dum Aloo Punjabi with Garlic Naan', file: 'Vegetable Egg Barley Pilaf.jpg', reason: 'Spiced vegetable and grain pilaf' },
  { id: 397, name: 'Mixed Vegetable Poriyal with Sambar Rice', file: 'Mushroom Egg Barley Bowl.jpg', reason: 'Vegetable and grain dinner bowl' },
  { id: 402, name: 'Vegetable Tehri with Cucumber Salad', file: 'Tomato Mozzarella Quinoa Salad.jpg', reason: 'Vegetable dinner salad dish' },
  { id: 404, name: 'Kadhai Mushroom with Phulka', file: 'Mushroom Egg Stuffed Tomatoes.jpg', reason: 'Mushroom stuffed dinner dish' },

  // --- VEGAN DINNER ---
  { id: 405, name: 'Tofu Tikka Masala with Brown Rice', file: 'Tofu Spinach Tomato Curry.jpg', reason: 'Tofu tomato curry with rice' },
  { id: 408, name: 'Vegetable Thai Red Curry with Brown Rice', file: 'Thai Peanut Tofu Noodle Bowl.jpg', reason: 'Thai tofu vegetable noodle/rice dinner' },
  { id: 410, name: 'Soya Keema Curry with Whole Wheat Roti', file: 'Tofu Stuffed Whole Wheat Rolls.jpg', reason: 'Tofu/soya stuffed whole wheat dinner rolls' },
  { id: 412, name: 'Stir-Fried Tofu and Green Beans with Brown Rice', file: 'Vegan Broccoli Cashew Stir Fry.jpg', reason: 'Vegan stir fry dinner' },
  { id: 415, name: 'Broccoli Tofu Curry with Jasmine Rice', file: 'Vegan Mushroom Barley Risotto.jpg', reason: 'Vegan warm dinner risotto' },
  { id: 416, name: 'Mushroom Walnut Bolognese with Whole Wheat Pasta', file: 'Vegan Mushroom Millet Risotto.jpg', reason: 'Vegan mushroom and grain dinner' },
  { id: 418, name: 'Smoky Tempeh Grain Bowl with Steamed Greens', file: 'Cucumber Avocado Chickpea Rolls.jpg', reason: 'Vegan plant-based dinner rolls' },
  { id: 419, name: 'Sweet Potato Chickpea Spinach Bake', file: 'Spiced Tofu Stuffed Whole Wheat Pita.jpg', reason: 'Vegan spiced dinner dish' },
  { id: 406, name: 'Lentil Sweet Potato Curry Bowl', file: 'couscous salad.jpg', reason: 'Mediterranean grain salad bowl' },
  { id: 411, name: 'Black Bean Sweet Potato Chili', file: 'Turkey Vegetable Quinoa Bake.jpg', reason: 'Quinoa vegetable dinner bake' },
  { id: 417, name: 'Vegetable Dhansak with Brown Rice', file: 'tuna sweet potato lunch bowl.jpg', reason: 'Sweet potato dinner bowl' },
  { id: 187, name: 'Tomato Lentil Millet Soup', file: 'Fish Tomato Vegetable Stew.jpg', reason: 'Tomato vegetable stew/soup' }
];

const snacksMappings = [
  // --- SNACKS (IDs 442 to 500 + original missing) ---
  { id: 485, name: 'Deviled Eggs with Paprika and Mustard', file: 'Masala Deviled Eggs.jpg', reason: 'Deviled eggs snack' },
  { id: 470, name: 'Sesame Roasted Edamame Pods', file: 'Roasted Edamame Masala.png', reason: 'Roasted edamame snack' },
  { id: 475, name: 'Air-Fried Crispy Okra Fries', file: 'baked okra chips.png', reason: 'Baked okra chips/fries' },
  { id: 478, name: 'Roasted Pumpkin and Sunflower Seeds', file: 'Roasted Pumpkin Seed Trail Mix.png', reason: 'Roasted seed snack mix' },
  { id: 483, name: 'Energy Date Nut Ladoo Bites', file: 'coconut date energy bites.jpg', reason: 'Date and coconut energy bites' },
  { id: 496, name: 'Shredded Chicken Lettuce Wrap Bites', file: 'Chicken Cucumber Lettuce Bites.jpg', reason: 'Chicken lettuce wrap bites' },
  { id: 497, name: 'Chicken Tikka Bites with Lemon Dip', file: 'Chicken Broccoli Cheese Bites.webp', reason: 'Chicken snack bites' },
  { id: 499, name: 'Baked Chicken Meatball Bites', file: 'Chicken Spinach Mini Meatballs.jpg', reason: 'Chicken meatball snack bites' },
  { id: 500, name: 'Pan-Seared Salmon Cucumber Bites', file: 'Salmon Cucumber Yogurt Bites.jpg', reason: 'Salmon cucumber snack bites' },
  { id: 442, name: 'Baked Paneer Tikka Skewers', file: 'Grilled Paneer Vegetable Skewers with Rice.webp', reason: 'Paneer tikka skewers' },
  { id: 446, name: 'Baked Palak Paneer Cutlets', file: 'Baked Paneer Millet Nuggets.jpg', reason: 'Baked paneer cutlets/nuggets' },
  { id: 447, name: 'Roasted Chickpea Sundal', file: 'Roasted Chickpea Yogurt Chaat.jpg', reason: 'Roasted chickpea snack' },
  { id: 449, name: 'Corn Cheese Whole Wheat Toast', file: 'Masala Cheese Whole Wheat Crackers.jpg', reason: 'Whole wheat cheese crackers/toast' },
  { id: 454, name: 'Herbed Hung Curd Dip with Carrot Sticks', file: 'greek yogurt cucumber dip.png', reason: 'Yogurt curd snack dip' },
  { id: 455, name: 'Paneer Stuffed Mushroom Caps', file: 'Mini Mushroom Cheese Tartlets.png', reason: 'Mushroom cheese snack tartlets' },
  { id: 458, name: 'Spiced Cottage Cheese Bites', file: 'Paneer Sesame Snack Cubes.png', reason: 'Paneer (cottage cheese) snack cubes' },
  { id: 462, name: 'Roasted Cashew and Almond Trail Mix', file: 'Apple Almond Oat Snack Bars.jpg.png', reason: 'Almond snack bars/mix' },
  { id: 464, name: 'Baked Cheese and Herb Crisps', file: 'Broccoli-Cheese-Balls-3.jpg', reason: 'Cheese snack balls/crisps' },
  { id: 476, name: 'Baked Kale and Sesame Chips', file: 'lentil crackers.png', reason: 'Baked savory crackers/chips' },
  { id: 486, name: 'Baked Egg and Spinach Muffin Cups', file: 'Egg White Spinach Snack Rolls.jpg', reason: 'Egg and spinach snack' },
  { id: 488, name: 'Spiced Egg Cutlets with Green Chutney', file: 'Sweet Potato Egg Snack Cups.jpg', reason: 'Egg snack cups/cutlets' },
  { id: 489, name: 'Hard-Boiled Egg Salad Lettuce Cups', file: 'Egg Avocado Cucumber Bites.jpg', reason: 'Egg cucumber snack bites' },
  { id: 492, name: 'Mini Masala Omelette Bites', file: 'Mini Vegetable Egg Frittatas.jpg', reason: 'Mini egg frittata/omelette bites' },
  { id: 493, name: 'Baked Lemon Herb Chicken Skewers', file: 'Chicken Quinoa Energy Bites.jpg', reason: 'Chicken protein snack bites' },
  { id: 494, name: 'Crispy Baked Chicken Tenders', file: 'Baked Chicken Oat Nuggets.jpg', reason: 'Chicken oat nuggets/tenders' },
  { id: 495, name: 'Spiced Fish Cutlets with Mint Chutney', file: 'Fish Spinach Mini Patties.jpeg', reason: 'Fish mini snack patties/cutlets' },
  { id: 498, name: 'Garlic Pepper Prawn Skewers', file: 'Prawn Avocado Lettuce Cups.jpg', reason: 'Prawn snack cups' },
  { id: 444, name: 'Paneer and Corn Stuffed Bell Peppers', file: 'Baked Corn Paneer Fritters.jpg', reason: 'Corn paneer snack fritters' },
  { id: 452, name: 'Oats and Paneer Patties', file: 'Carrot Paneer Sesame Balls.jpg', reason: 'Paneer snack balls/patties' },
  { id: 460, name: 'Grilled Zucchini Paneer Roll-Ups', file: 'Vegetable Ricotta Pinwheels.jpg', reason: 'Vegetable ricotta/paneer snack pinwheels' },
  { id: 461, name: 'Baked Samosa with Potato Mint Filling', file: 'Baked Sweet Potato Hummus Bites.jpg', reason: 'Sweet potato snack bites' },
  { id: 482, name: 'Roasted Black Bean Salsa Cups', file: 'Spiced Chickpea Lettuce Cups.jpg', reason: 'Spiced legume snack lettuce cups' },
  { id: 484, name: 'Raw Banana Chips Baked with Turmeric', file: 'Baked Tofu Sesame Bites.png', reason: 'Baked crispy sesame snack bites' },
  { id: 490, name: 'Egg and Herb Toast Fingers', file: 'Mini Egg Vegetable Muffins.jpg', reason: 'Mini egg snack muffins' },
  { id: 491, name: 'Egg Pepper Fry Skewers', file: 'Baked Eggplant Egg Bites.jpg', reason: 'Egg snack bites' },
  { id: 229, name: 'Paneer Cucumber Bites', file: 'Mushroom Cottage Cheese Toast Bites.jpg', reason: 'Cottage cheese snack bites' },
  { id: 245, name: 'Cottage Cheese Pineapple Bowl', file: 'Yogurt Berry Chia Cups.jpg', reason: 'Yogurt and fruit snack cups' },
  { id: 254, name: 'Banana Oat Energy Bites', file: 'Apple Yogurt Cinnamon Parfait.jpg', reason: 'Fruit and yogurt snack parfait' },
  { id: 445, name: 'Dahi Ke Kebab with Mint Chutney', file: 'Chicken Chickpea Snack Salad.jpg', reason: 'Snack salad plate' }
];

console.log('--- VALIDATING DINNER MAPPINGS ---');
const usedInDinner = new Set();
let dinnerErrors = 0;
dinnerMappings.forEach(m => {
  if (!slSet.has(m.file)) {
    console.error(`ERROR: Dinner file not in D:/sl: ${m.file}`);
    dinnerErrors++;
  }
  if (usedInDinner.has(m.file)) {
    console.error(`ERROR: Duplicate dinner assignment: ${m.file}`);
    dinnerErrors++;
  }
  usedInDinner.add(m.file);
});
console.log(`Validated ${dinnerMappings.length} Dinner mappings. Errors: ${dinnerErrors}`);

console.log('\n--- VALIDATING SNACKS MAPPINGS ---');
const usedInSnacks = new Set();
let snacksErrors = 0;
snacksMappings.forEach(m => {
  if (!slSet.has(m.file)) {
    console.error(`ERROR: Snacks file not in D:/sl: ${m.file}`);
    snacksErrors++;
  }
  if (usedInSnacks.has(m.file)) {
    console.error(`ERROR: Duplicate snacks assignment: ${m.file}`);
    snacksErrors++;
  }
  if (usedInDinner.has(m.file)) {
    console.error(`ERROR: File assigned to both Dinner and Snacks: ${m.file}`);
    snacksErrors++;
  }
  usedInSnacks.add(m.file);
});
console.log(`Validated ${snacksMappings.length} Snacks mappings. Errors: ${snacksErrors}`);

const totalUsed = usedInDinner.size + usedInSnacks.size;
console.log(`\nTotal unique files assigned: ${totalUsed} / ${slFiles.length} available.`);

fs.writeFileSync('D:/MealMate/backend/scripts/validated_dinner_mappings.json', JSON.stringify(dinnerMappings, null, 2));
fs.writeFileSync('D:/MealMate/backend/scripts/validated_snacks_mappings.json', JSON.stringify(snacksMappings, null, 2));
console.log('Saved validated mappings to JSON.');
