const fs = require('fs');
const path = require('path');

const helper = (name, desc, type, prep, cook, cal, p, c, f, fib, ings, instr, tips, restr = []) => ({
  name,
  description: desc,
  category: 'Lunch',
  dietary_type: type,
  image_url: `/images/recipes/lunch/${name}.jpg`,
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
  sodium: 280,
  calcium: 75,
  iron: 3.2,
  potassium: 420,
  vitamin_a: 60,
  vitamin_c: 22,
  instructions: instr,
  cooking_tips: tips,
  allergen_verification_status: 'Unverified',
  restriction_tags: restr,
  is_active: 1,
  ingredients: ings,
});

const lunchRecipes = [
  // 1. Vegetarian
  helper(
    "Paneer Tikka Masala Rice Bowl",
    "Charred paneer cubes in a spiced tomato-cashew gravy served over a bed of aromatic steamed brown basmati rice.",
    "Vegetarian", 20, 25, 480, 22.0, 52.0, 18.0, 6.5,
    [
      { name: "Paneer", quantity: "150", unit: "g" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Tomato Puree", quantity: "0.75", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Cashews", quantity: "10", unit: "pieces" },
      { name: "Garam Masala", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Marinate paneer cubes with yogurt, red chili powder, turmeric, and garam masala for 15 minutes.", "Pan-sear paneer cubes until golden edges form.", "Sauté chopped onions and ginger-garlic paste until browned.", "Add cashew-tomato puree, spices, and simmer on medium heat for 10 minutes.", "Fold in charred paneer and simmer 2 minutes.", "Serve hot over steamed brown rice garnished with fresh cilantro."],
    ["Soak paneer in warm water before marinating for optimal tenderness.", "Cashew paste adds natural creaminess without heavy cream."],
    ["Dairy", "Nuts"]
  ),
  helper(
    "Palak Corn Brown Rice Pulao",
    "Fragrant brown rice tossed with vibrant spinach puree, sweet golden corn kernels, and warming whole spices.",
    "Vegetarian", 15, 20, 390, 11.5, 64.0, 8.5, 7.8,
    [
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Spinach", quantity: "2", unit: "cups" },
      { name: "Sweet Corn", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Cumin Seeds", quantity: "1", unit: "tsp" },
      { name: "Ghee", quantity: "1", unit: "tsp" }
    ],
    ["Blanch fresh spinach leaves in boiling water for 2 minutes and blend with green chilies into a puree.", "Heat ghee in a pot, add cumin seeds, bay leaf, and sliced onions.", "Add sweet corn kernels and sauté for 2 minutes.", "Add washed brown rice, spinach puree, salt, and 2 cups of water.", "Cover and cook on low heat for 20 minutes until rice is fluffy.", "Rest for 5 minutes and fluff with a fork before serving."],
    ["Shock blanched spinach in ice-cold water to retain its bright green color.", "Brown rice requires pre-soaking for 30 minutes for even cooking."],
    ["Dairy"]
  ),
  helper(
    "Methi Matar Malai with Phulka",
    "Mildly spiced creamy green pea and fresh fenugreek curry paired with soft whole-wheat phulkas.",
    "Vegetarian", 15, 20, 420, 13.0, 54.0, 16.0, 8.0,
    [
      { name: "Fresh Methi Leaves", quantity: "1.5", unit: "cups" },
      { name: "Green Peas", quantity: "1", unit: "cup" },
      { name: "Fresh Cream", quantity: "2", unit: "tbsp" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Cashews", quantity: "8", unit: "pieces" }
    ],
    ["Chop methi leaves, sprinkle salt, and let sit for 10 minutes; squeeze out bitter water.", "Boil green peas until tender.", "Blend boiled onions, green chilies, and soaked cashews into a silky paste.", "Sauté methi leaves in a teaspoon of ghee, add cashew-onion gravy and simmer.", "Add boiled peas, cream, and garam masala, simmering for 4 minutes.", "Serve alongside freshly puffed whole-wheat phulkas."],
    ["Salting and squeezing methi leaves reduces excess bitterness.", "Do not boil cream on high heat to prevent curdling."],
    ["Dairy", "Nuts", "Gluten-containing foods"]
  ),
  helper(
    "Punjabi Kadhi Pakora with Steamed Rice",
    "Golden besan onion fritters submerged in a tangy, slow-simmered yogurt curry tempered with mustard and fenugreek seeds, served with rice.",
    "Vegetarian", 20, 25, 410, 13.0, 62.0, 12.5, 6.0,
    [
      { name: "Besan (Gram Flour)", quantity: "1", unit: "cup" },
      { name: "Curd", quantity: "1", unit: "cup" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "1.5", unit: "pieces" },
      { name: "Fenugreek Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Whisk curd, half the besan, turmeric, chili powder, and 3 cups of water into a lump-free mixture.", "Mix remaining besan with sliced onions, carom seeds, green chilies, and salt; drop small spoonfuls in oil and shallow fry until crispy golden pakoras form.", "Heat oil in a heavy pot, add fenugreek seeds, mustard seeds, dry red chilies, and curry leaves.", "Pour in the whisked kadhi mixture and bring to a boil, stirring continuously.", "Simmer on low heat for 20 minutes until thick and aromatic; gently fold in fried onion pakoras.", "Simmer for 3 minutes and serve hot with steamed basmati rice."],
    ["Continuous stirring until the first boil prevents the yogurt from curdling.", "Soak pakoras in kadhi for a few minutes before serving so they turn wonderfully soft."],
    ["Dairy"]
  ),
  helper(
    "Dal Makhani with Jeera Rice",
    "Slow-cooked black lentils and kidney beans in a delicately spiced tomato gravy served with cumin-scented basmati rice.",
    "Vegetarian", 20, 40, 460, 17.5, 68.0, 14.0, 11.0,
    [
      { name: "Whole Black Lentils", quantity: "0.75", unit: "cup" },
      { name: "Kidney Beans", quantity: "0.25", unit: "cup" },
      { name: "Butter", quantity: "1", unit: "tbsp" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Cumin Seeds", quantity: "1", unit: "tsp" },
      { name: "Tomato Puree", quantity: "0.5", unit: "cup" }
    ],
    ["Soak black lentils and kidney beans overnight, then pressure cook with salt until soft.", "Melt half the butter in a heavy pot, add ginger-garlic paste and tomato puree.", "Add Kashmiri red chili powder, garam masala, and the cooked lentils with cooking liquor.", "Simmer on low heat for 30 minutes, mashing lentils lightly against the pot wall.", "In a separate pan, temper cumin seeds in ghee and toss with cooked basmati rice.", "Finish dal with a swirl of fresh cream and remaining butter, serving with jeera rice."],
    ["The secret to authentic dal makhani is slow simmering on low heat.", "Mash some lentils to achieve thick natural body without excess cream."],
    ["Dairy"]
  ),
  helper(
    "Kashmiri Dum Aloo with Roti",
    "Baby potatoes slow-cooked in a fragrant Kashmiri red chili, fennel, and dry ginger yogurt gravy.",
    "Vegetarian", 15, 25, 410, 9.5, 65.0, 12.0, 6.2,
    [
      { name: "Baby Potatoes", quantity: "10", unit: "pieces" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Fennel Powder", quantity: "1", unit: "tsp" },
      { name: "Dry Ginger Powder", quantity: "0.5", unit: "tsp" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Mustard Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Boil baby potatoes, peel, and prick all over with a toothpick.", "Pan-fry potatoes in mustard oil until golden and crisp exterior develops.", "Whisk curd with fennel powder, dry ginger powder, turmeric, and Kashmiri chili powder.", "Lower heat, stir whisked yogurt continuously into pan until oil separates.", "Add half a cup of water, cover tightly, and simmer on lowest heat for 12 minutes.", "Serve piping hot alongside freshly rolled whole-wheat rotis."],
    ["Whisk yogurt thoroughly and cook on low heat to prevent splitting.", "Pricking potatoes allows the spiced yogurt gravy to penetrate the center."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Bhindi Do Pyaza with Multigrain Roti",
    "Crisp okra tossed with double the onions, amchur powder, and whole spices paired with fiber-rich multigrain rotis.",
    "Vegetarian", 15, 20, 360, 10.0, 56.0, 9.5, 9.2,
    [
      { name: "Bhindi (Okra)", quantity: "250", unit: "g" },
      { name: "Onion", quantity: "2", unit: "pieces" },
      { name: "Multigrain Flour", quantity: "1", unit: "cup" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Amchur Powder", quantity: "0.5", unit: "tsp" },
      { name: "Mustard Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Wash bhindi and dry completely with a clean kitchen towel before slicing into rounds.", "Heat mustard oil to smoking point, add half the onions cut into petals and sauté, then set aside.", "In the remaining oil, sauté bhindi on medium-high until non-slimy and tender.", "Add finely chopped onion, tomato, coriander powder, cumin powder, and turmeric.", "Combine sautéed bhindi and onion petals, sprinkle amchur powder and cook 3 minutes.", "Serve with hot multigrain rotis."],
    ["Never cut wet okra; drying thoroughly prevents slime formation.", "Add amchur powder towards the end to maintain crisp texture."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Aloo Gobi Matar with Whole Wheat Roti",
    "Classic homestyle dry curry of cauliflower florets, potato cubes, and tender peas tempered with cumin and ginger.",
    "Vegetarian", 15, 20, 375, 10.5, 62.0, 9.0, 8.5,
    [
      { name: "Cauliflower", quantity: "1.5", unit: "cups" },
      { name: "Potato", quantity: "1", unit: "piece" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "inch" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Cut cauliflower into bite-sized florets and potato into uniform cubes.", "Heat oil in a kadhai, crackle cumin seeds, and add julienned ginger.", "Add potatoes and cauliflower florets with turmeric, coriander powder, and salt.", "Cover and cook on low heat for 12 minutes, stirring occasionally.", "Add green peas, garam masala, and chopped tomatoes; cook uncovered for 5 minutes.", "Garnish with freshly chopped cilantro and serve with whole wheat rotis."],
    ["Cook on medium-low with a tight lid so vegetables cook in their natural steam.", "Cut vegetables uniformly for even cooking."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Baingan Bharta with Bajra Roti",
    "Smoky fire-roasted mashed eggplant sautéed with onions, garlic, tomatoes, and paired with rustic pearl millet rotis.",
    "Vegetarian", 20, 25, 380, 9.0, 60.0, 11.0, 10.5,
    [
      { name: "Large Eggplant", quantity: "1", unit: "piece" },
      { name: "Bajra Flour", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "1.5", unit: "pieces" },
      { name: "Tomato", quantity: "2", unit: "pieces" },
      { name: "Garlic", quantity: "6", unit: "cloves" },
      { name: "Mustard Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Slit eggplant, insert garlic cloves into slits, and roast directly over open flame until charred.", "Cool, peel charred skin, and roughly mash the smoky flesh.", "Heat mustard oil, sauté finely chopped onions and green chilies until light golden.", "Add chopped tomatoes, red chili powder, coriander powder, and cook until oil releases.", "Stir in the mashed eggplant and cook for 8-10 minutes over medium heat.", "Serve accompanied by hot bajra rotis and a spoonful of white butter."],
    ["Insert garlic inside eggplant before roasting for deep infused flavor.", "Roast until eggplant is soft throughout when pressed with a spoon."],
    []
  ),
  helper(
    "Lauki Chana Dal with Steamed Rice",
    "Nutritious yellow split bengal gram and bottle gourd stew cooked with ginger, cumin, and mild tempering.",
    "Vegetarian", 15, 25, 390, 14.5, 68.0, 6.5, 9.0,
    [
      { name: "Bottle Gourd (Lauki)", quantity: "1.5", unit: "cups" },
      { name: "Chana Dal", quantity: "0.75", unit: "cup" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Cumin Seeds", quantity: "1", unit: "tsp" },
      { name: "Ghee", quantity: "1", unit: "tsp" }
    ],
    ["Soak chana dal for 30 minutes; peel and dice bottle gourd.", "Pressure cook dal and lauki with turmeric, salt, and water for 4 whistles.", "Heat ghee in a pan, add cumin seeds, hing, grated ginger, and chopped tomato.", "Cook masala until tomatoes soften into a paste.", "Pour in the cooked dal and bottle gourd, simmering for 6-8 minutes.", "Serve alongside steamed basmati rice."],
    ["Pre-soaking chana dal ensures it cooks evenly alongside delicate bottle gourd.", "A squeeze of fresh lemon juice at the end brightens the flavors."],
    ["Dairy"]
  ),
  helper(
    "Vegetable Kolhapuri with Chapati",
    "Spicy, aromatic mixed vegetable curry prepared with freshly roasted desiccated coconut and Kolhapuri masala.",
    "Vegetarian", 20, 25, 410, 11.0, 58.0, 15.0, 8.5,
    [
      { name: "Mixed Vegetables", quantity: "2", unit: "cups" },
      { name: "Desiccated Coconut", quantity: "2", unit: "tbsp" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Sesame Seeds", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Dry roast desiccated coconut, sesame seeds, coriander seeds, and dry red chilies; grind to paste.", "Steam diced carrots, beans, cauliflower florets, and peas until fork-tender.", "Heat oil in a kadhai, sauté chopped onions and ginger-garlic paste until brown.", "Add Kolhapuri ground spice paste, tomato puree, and cook until fragrant.", "Stir in the steamed vegetables, half a cup of water, and simmer for 6 minutes.", "Serve hot with whole wheat chapatis."],
    ["Dry roast coconut and spices on low flame to avoid burning.", "Adjust red chili quantity to your preferred spice tolerance."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Kadhai Paneer with Tandoori Roti",
    "Cubes of cottage cheese tossed with bell peppers, onions, and freshly pounded coriander-fennel kadhai spices.",
    "Vegetarian", 15, 20, 460, 21.0, 48.0, 19.5, 6.0,
    [
      { name: "Paneer", quantity: "150", unit: "g" },
      { name: "Capsicum (Bell Pepper)", quantity: "1", unit: "piece" },
      { name: "Onion", quantity: "1.5", unit: "pieces" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Coriander Seeds", quantity: "1", unit: "tbsp" },
      { name: "Ghee", quantity: "1", unit: "tbsp" }
    ],
    ["Dry roast whole coriander seeds and dry red chilies, coarsely crushing them in a mortar.", "Heat ghee, sauté cubed onions and bell pepper petals on high heat for 2 minutes; remove.", "In same pan, sauté ginger-garlic paste, tomato puree, and kadhai spice blend.", "Simmer sauce until oil begins to separate around edges.", "Fold in paneer cubes, sautéed onions, bell peppers, and kasuri methi.", "Serve immediately with fresh tandoori roti."],
    ["Keep bell peppers crunchy by adding them only in the final 3 minutes.", "Pound spices coarsely rather than making a fine powder for signature kadhai texture."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Rajma Masala Bowl with Cucumber Salad",
    "Classic slow-simmered Punjabi red kidney beans in thick onion-tomato gravy served with brown rice and sliced cucumber.",
    "Vegetarian", 15, 30, 430, 16.5, 72.0, 8.5, 12.0,
    [
      { name: "Rajma (Red Kidney Beans)", quantity: "1", unit: "cup" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Cucumber", quantity: "1", unit: "piece" },
      { name: "Tomato", quantity: "2", unit: "pieces" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Mustard Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Soak rajma overnight and pressure cook until melt-in-mouth tender.", "Heat mustard oil, sauté finely chopped onions until deep golden brown.", "Add ginger-garlic paste, fresh tomato puree, turmeric, cumin, and rajma masala.", "Cook masala until oil separates, then add cooked rajma with its broth.", "Simmer on low heat for 20 minutes, lightly mashing a portion of beans.", "Serve over brown rice with a side of chilled cucumber salad."],
    ["Thoroughly soaking and cooking beans until completely soft improves digestibility.", "Mash 1/4th of the cooked beans with the back of a ladle to thicken gravy."],
    []
  ),
  helper(
    "Gujarati Kadhi with Khichdi",
    "Sweet and tangy spiced buttermilk curry tempered with cinnamon, cloves, and mustard, paired with moong dal khichdi.",
    "Vegetarian", 15, 20, 395, 12.0, 65.0, 9.5, 5.5,
    [
      { name: "Curd", quantity: "1", unit: "cup" },
      { name: "Besan (Gram Flour)", quantity: "2", unit: "tbsp" },
      { name: "Moong Dal", quantity: "0.5", unit: "cup" },
      { name: "Rice", quantity: "0.5", unit: "cup" },
      { name: "Jaggery", quantity: "1", unit: "tsp" },
      { name: "Ghee", quantity: "1", unit: "tsp" }
    ],
    ["Whisk curd, besan, grated ginger, jaggery, salt, and 2 cups water until lump-free.", "Simmer mixture on low heat, stirring continuously until it comes to a gentle boil.", "Heat ghee in a tadka pan, crackle mustard seeds, cloves, cinnamon, and curry leaves.", "Pour the hot tempering into the simmering kadhi.", "Cook moong dal and rice together with mild turmeric and salt into a soft khichdi.", "Serve hot kadhi ladled generously over comforting khichdi."],
    ["Stir constantly until the first boil to prevent yogurt from curdling.", "Adjust jaggery to balance sourness of curd."],
    ["Dairy"]
  ),
  helper(
    "Rajasthani Gatta Curry with Rice",
    "Tender steamed gram flour dumplings simmered in a spiced yogurt-based gravy served with aromatic steamed rice.",
    "Vegetarian", 20, 25, 440, 14.0, 68.0, 12.0, 6.0,
    [
      { name: "Besan (Gram Flour)", quantity: "1", unit: "cup" },
      { name: "Curd", quantity: "0.75", unit: "cup" },
      { name: "Rice", quantity: "1", unit: "cup" },
      { name: "Carom Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Coriander Powder", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Knead besan with oil, carom seeds, turmeric, chili powder, and curd into a stiff dough.", "Roll into cylindrical logs and boil in water for 10-12 minutes until they float.", "Drain (reserve water) and slice cooked gattas into small roundels.", "Whisk curd with coriander powder, red chili, and turmeric.", "Heat oil, add cumin seeds, hing, whisked curd mixture, and simmer until fragrant.", "Add sliced gattas and reserved water; simmer 8 minutes and serve with rice."],
    ["Reserve gatta boiling water to use as curry base for richer flavor.", "Do not over-knead besan dough; keep it pliable."],
    ["Dairy"]
  ),
  helper(
    "Sarson Ka Saag with Makki Roti",
    "Hearty rustic winter green stew of mustard and spinach leaves tempered with garlic, served with maize flatbread.",
    "Vegetarian", 25, 35, 420, 12.5, 58.0, 15.0, 11.5,
    [
      { name: "Mustard Greens (Sarson)", quantity: "2", unit: "cups" },
      { name: "Spinach", quantity: "1", unit: "cup" },
      { name: "Makki Flour (Cornmeal)", quantity: "1", unit: "cup" },
      { name: "Makki Ka Atta", quantity: "2", unit: "tbsp" },
      { name: "Garlic", quantity: "8", unit: "cloves" },
      { name: "Ghee", quantity: "1", unit: "tbsp" }
    ],
    ["Wash sarson and palak thoroughly; pressure cook with ginger, garlic, and green chilies.", "Blend cooked greens coarsely or mash with traditional wooden madhani.", "Add makki ka atta dissolved in a little water to thicken saag.", "Simmer saag on low heat for 20 minutes until flavors meld.", "Prepare a tadka of browned garlic, sliced onions, and dried red chilies in ghee; pour over saag.", "Pat makki flour into rotis on a griddle and serve together with jaggery."],
    ["Using makki ka atta helps bind the saag and prevents water separation.", "Coarse blending produces superior texture over smooth pureeing."],
    ["Dairy"]
  ),
  helper(
    "Sindhi Sai Bhaji with Steamed Rice",
    "Traditional Sindhi stew of spinach, fenugreek, split bengal gram, dill leaves, and garden vegetables served with rice.",
    "Vegetarian", 20, 25, 385, 15.0, 66.0, 6.5, 9.5,
    [
      { name: "Spinach", quantity: "2", unit: "cups" },
      { name: "Chana Dal", quantity: "0.5", unit: "cup" },
      { name: "Dill Leaves", quantity: "0.25", unit: "cup" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Garlic", quantity: "6", unit: "cloves" }
    ],
    ["Wash and chop spinach, dill, and fenugreek leaves.", "Pressure cook greens with soaked chana dal, chopped tomatoes, carrots, and turmeric for 4 whistles.", "Mash cooked greens and dal mixture with a potato masher until semi-smooth.", "Heat oil in a small pan, crackle cumin seeds, and fry sliced garlic until golden brown.", "Pour the sizzling garlic tadka over the mashed sai bhaji.", "Serve hot alongside fragrant steamed basmati rice."],
    ["Fresh dill leaves give Sai Bhaji its distinctive authentic aroma.", "Chana dal provides plant protein and creamy body."],
    []
  ),
  helper(
    "Chana Saag Curry with Brown Rice",
    "Tender chickpeas simmered in a spiced garlic-spinach gravy served over nutrient-dense brown basmati rice.",
    "Vegetarian", 15, 25, 415, 16.0, 68.0, 8.5, 11.0,
    [
      { name: "Chickpeas (Kabuli Chana)", quantity: "1", unit: "cup" },
      { name: "Spinach", quantity: "2", unit: "cups" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Garam Masala", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Boil pre-soaked chickpeas until tender.", "Blanch spinach in hot water and blend into a bright green puree.", "Heat oil, sauté chopped onions, minced ginger, and garlic until translucent.", "Add diced tomato, turmeric, coriander, and garam masala, cooking until fragrant.", "Add boiled chickpeas and spinach puree; simmer for 10 minutes.", "Serve warm with steamed brown rice."],
    ["Use chickpea cooking water to thin the gravy as needed for extra richness.", "Do not overcook spinach puree to preserve vibrant green color."],
    []
  ),
  helper(
    "Vegetable Biryani with Mint Raita",
    "Layered long-grain basmati rice and garden vegetables infused with saffron, mint, and shahi spices served with curd raita.",
    "Vegetarian", 25, 30, 450, 13.5, 74.0, 11.0, 7.5,
    [
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Mixed Vegetables", quantity: "1.5", unit: "cups" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Mint Leaves", quantity: "0.5", unit: "cup" },
      { name: "Biryani Masala", quantity: "1", unit: "tbsp" },
      { name: "Ghee", quantity: "1", unit: "tbsp" }
    ],
    ["Parboil soaked basmati rice with whole spices until 70% cooked; drain.", "Sauté diced vegetables with onions, ginger-garlic paste, biryani masala, and yogurt.", "In a heavy-bottomed pot, layer half the cooked vegetables, topped with half the rice.", "Scatter fresh mint, fried onions, and saffron milk; repeat layers.", "Cover with a tight lid and dum cook on low heat for 15 minutes.", "Whisk curd with mint and roasted cumin; serve alongside hot biryani."],
    ["Dum cooking over a heavy tawa prevents bottom layers from scorching.", "Ensure rice is only 70% cooked before layering so grains stay separate."],
    ["Dairy"]
  ),
  helper(
    "Mor Kuzhambu with Red Rice",
    "South Indian spiced coconut-yogurt stew featuring ash gourd, tempered with mustard seeds and paired with red rice.",
    "Vegetarian", 15, 20, 360, 9.5, 62.0, 8.0, 5.5,
    [
      { name: "Curd", quantity: "1", unit: "cup" },
      { name: "Ash Gourd", quantity: "1", unit: "cup" },
      { name: "Fresh Grated Coconut", quantity: "2", unit: "tbsp" },
      { name: "Red Rice", quantity: "1", unit: "cup" },
      { name: "Green Chilli", quantity: "2", unit: "pieces" },
      { name: "Coconut Oil", quantity: "1", unit: "tsp" }
    ],
    ["Boil diced ash gourd with turmeric and salt until tender.", "Grind coconut, green chilies, cumin seeds, and soaked toor dal into a smooth paste.", "Whisk curd lightly and mix with the coconut paste and cooked ash gourd.", "Warm on low flame; do not bring to a rapid boil.", "Heat coconut oil, add mustard seeds, curry leaves, and dry red chili.", "Pour tempering into the warm kuzhambu and serve with steamed red rice."],
    ["Never boil Mor Kuzhambu rapidly as curd will curdle and separate.", "Coconut oil adds traditional South Indian coastal flavor."],
    ["Dairy"]
  ),
  helper(
    "Avial with Brown Rice",
    "Medley of native vegetables gently simmered with coarse coconut-cumin paste and finished with coconut oil and red rice.",
    "Vegetarian", 20, 20, 370, 8.5, 64.0, 9.5, 7.5,
    [
      { name: "Mixed Vegetables (Carrot, Beans, Raw Banana)", quantity: "2", unit: "cups" },
      { name: "Fresh Grated Coconut", quantity: "0.5", unit: "cup" },
      { name: "Curd", quantity: "2", unit: "tbsp" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Curry Leaves", quantity: "10", unit: "pieces" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Cut vegetables into long uniform batons.", "Cook vegetables with minimal water, turmeric, and salt until tender-crisp.", "Coarsely grind grated coconut, cumin seeds, and green chilies without excess water.", "Fold the coconut mixture into the vegetables and cook for 3 minutes on low flame.", "Remove from heat, gently fold in whisked curd, and drizzle fresh coconut oil with curry leaves.", "Cover for 5 minutes before serving alongside hot brown rice."],
    ["Cut vegetables in uniform batons for visual appeal and even cooking.", "Do not cook curd on high heat; fold after turning off burner."],
    ["Dairy"]
  ),
  helper(
    "Kootu Curry with Steamed Rice",
    "Thick, hearty Kerala feast dish made of yam, raw banana, black chickpeas, and roasted golden coconut flakes.",
    "Vegetarian", 20, 25, 410, 12.0, 68.0, 10.5, 8.5,
    [
      { name: "Black Chickpeas", quantity: "0.5", unit: "cup" },
      { name: "Raw Banana", quantity: "1", unit: "cup" },
      { name: "Fresh Grated Coconut", quantity: "0.5", unit: "cup" },
      { name: "Rice", quantity: "1", unit: "cup" },
      { name: "Black Pepper", quantity: "1", unit: "tsp" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Soak black chickpeas overnight and pressure cook until tender.", "Boil diced yam and raw banana with turmeric and crushed black pepper.", "Grind half the coconut with cumin into a paste; add to cooked vegetables and chickpeas.", "In a separate pan, roast remaining grated coconut in coconut oil until deep golden brown.", "Mix roasted coconut and crackled mustard leaves into curry.", "Serve with warm steamed white or brown rice."],
    ["Roast coconut on low flame until evenly dark golden for signature flavor.", "Black chickpeas provide wonderful earthy bite and fiber."],
    []
  ),
  helper(
    "Paneer Bhurji Wrap with Salad",
    "Spiced scrambled paneer with sautéed peppers and onions rolled into whole-wheat wraps with fresh crunchy salad.",
    "Vegetarian", 15, 15, 430, 20.0, 48.0, 18.0, 6.0,
    [
      { name: "Paneer", quantity: "150", unit: "g" },
      { name: "Whole Wheat Roti", quantity: "2", unit: "pieces" },
      { name: "Capsicum (Bell Pepper)", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Ghee", quantity: "1", unit: "tsp" }
    ],
    ["Crumble fresh paneer coarsely with hands.", "Heat ghee in a pan, sauté onions, green chilies, and ginger until fragrant.", "Add diced capsicum, tomatoes, turmeric, and pav bhaji masala, cooking for 3 minutes.", "Stir in crumbled paneer and cook for 2 minutes without drying out.", "Warm whole wheat rotis on a tawa.", "Place paneer bhurji in center, top with sliced onions and mint chutney, and roll tightly."],
    ["Do not overcook crumbled paneer or it will release water and turn rubbery.", "Warm rotis make rolling smooth without tearing."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Vegetable Jalfrezi with Quinoa",
    "Stir-fried crisp garden vegetables in a tangy tomato-vinegar sauce served over protein-packed fluffy quinoa.",
    "Vegetarian", 15, 20, 370, 12.0, 62.0, 8.5, 7.8,
    [
      { name: "Quinoa", quantity: "1", unit: "cup" },
      { name: "Capsicum (Bell Pepper)", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Baby Corn", quantity: "0.5", unit: "cup" },
      { name: "Tomato Puree", quantity: "0.5", unit: "cup" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Rinse quinoa and boil in 2 cups of water for 15 minutes; fluff and keep warm.", "Cut bell peppers, carrots, and baby corn into long finger slices.", "Heat olive oil in a wok, sauté vegetables on high heat until crisp-tender.", "Add ginger juliennes, tomato puree, cumin powder, and a dash of vinegar.", "Toss briskly on high flame for 2 minutes to coat vegetables glossy.", "Serve alongside fluffy cooked quinoa."],
    ["High heat stir-frying retains crunch and vibrant color.", "Rinse quinoa well before cooking to remove bitter saponin coating."],
    []
  ),
  helper(
    "Beetroot Paneer Curry with Roti",
    "Vibrant ruby-red spiced gravy made of puréed beetroot and aromatic spices with soft paneer cubes and warm rotis.",
    "Vegetarian", 15, 20, 420, 18.0, 50.0, 16.5, 7.0,
    [
      { name: "Paneer", quantity: "120", unit: "g" },
      { name: "Beetroot", quantity: "1", unit: "cup" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Garam Masala", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Steam and puree beetroot until silky smooth.", "Heat oil, sauté finely chopped onions, ginger, and garlic until golden.", "Stir in coriander powder, turmeric, chili powder, and the vibrant beetroot puree.", "Simmer on low heat with half a cup of water for 6 minutes.", "Add paneer cubes and garam masala, simmering gently for 3 minutes.", "Serve alongside freshly baked whole-wheat rotis."],
    ["Steaming beetroot enhances natural sweetness and simplifies smooth blending.", "Do not over-boil paneer cubes to keep them melt-in-mouth soft."],
    ["Dairy", "Gluten-containing foods"]
  ),

  // 2. Vegan
  helper(
    "Spiced Chickpea Quinoa Salad Bowl",
    "Warm roasted chickpeas tossed with fluffy quinoa, cucumber, cherry tomatoes, and zesty lemon-tahini dressing.",
    "Vegan", 15, 20, 390, 15.0, 58.0, 11.5, 9.5,
    [
      { name: "Chickpeas (Kabuli Chana)", quantity: "1", unit: "cup" },
      { name: "Quinoa", quantity: "0.75", unit: "cup" },
      { name: "Cucumber", quantity: "1", unit: "cup" },
      { name: "Tomato", quantity: "0.5", unit: "cup" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Toss boiled chickpeas with cumin, paprika, olive oil, and roast on pan for 10 minutes until crisp.", "Cook quinoa in water for 15 minutes, drain, and fluff.", "In a wide bowl, layer cooked quinoa, roasted chickpeas, diced cucumber, and tomatoes.", "Whisk olive oil, lemon juice, salt, and minced parsley for dressing.", "Drizzle dressing generously over the bowl and toss gently.", "Serve immediately at room temperature."],
    ["Roast chickpeas until crisp for a delightful crunch in every bite.", "Let quinoa cool slightly before adding fresh vegetables."],
    []
  ),
  helper(
    "Tofu Broccoli Brown Rice Stir-Fry",
    "Firm tofu and fresh broccoli florets flash-cooked in a ginger-garlic tamari sauce over steamed brown rice.",
    "Vegan", 15, 15, 380, 19.0, 52.0, 11.0, 6.8,
    [
      { name: "Tofu", quantity: "150", unit: "g" },
      { name: "Broccoli", quantity: "1.5", unit: "cups" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Soy Sauce", quantity: "1", unit: "tbsp" },
      { name: "Garlic", quantity: "4", unit: "cloves" },
      { name: "Sesame Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Press tofu with paper towels and cut into cubes.", "Pan-fry tofu in sesame oil until golden on all sides; remove.", "In same wok, sauté minced garlic and ginger for 30 seconds.", "Add broccoli florets with a splash of water, cooking crisp-tender.", "Return tofu, pour soy sauce and chili flakes, tossing on high flame.", "Serve piping hot over warm steamed brown rice."],
    ["Pressing tofu removes moisture and guarantees crispy edges.", "Keep heat high and stir constantly for wok hei aroma."],
    ["Soy"]
  ),
  helper(
    "Yellow Pumpkin Sambar with Red Rice",
    "Tangy South Indian lentil and sweet yellow pumpkin stew simmered with freshly ground sambar spices and red rice.",
    "Vegan", 15, 25, 360, 13.0, 68.0, 4.5, 8.5,
    [
      { name: "Toor Dal", quantity: "0.75", unit: "cup" },
      { name: "Yellow Pumpkin", quantity: "1.5", unit: "cups" },
      { name: "Red Rice", quantity: "1", unit: "cup" },
      { name: "Tamarind Paste", quantity: "1", unit: "tbsp" },
      { name: "Sambar Powder", quantity: "1.5", unit: "tbsp" },
      { name: "Mustard Seeds", quantity: "1", unit: "tsp" }
    ],
    ["Pressure cook toor dal with turmeric until mushy; mash well.", "Cook diced pumpkin in tamarind water with sambar powder and salt until soft.", "Add mashed toor dal and adjust water to desired sambar consistency.", "Simmer on medium heat for 6-8 minutes until flavors amalgamate.", "Temper mustard seeds, curry leaves, and asafoetida in a spoon of oil; add to sambar.", "Serve ladled over warm steamed Kerala red rice."],
    ["Pumpkin adds gentle natural sweetness that balances tangy tamarind.", "Mash dal completely for smooth, consistent sambar texture."],
    []
  ),
  helper(
    "Black Bean Burrito Bowl with Guacamole",
    "Hearty black beans seasoned with cumin, accompanied by cilantro-lime brown rice, corn salsa, and fresh avocado guacamole.",
    "Vegan", 15, 15, 420, 14.5, 66.0, 12.0, 11.5,
    [
      { name: "Black Beans", quantity: "1", unit: "cup" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Sweet Corn", quantity: "0.5", unit: "cup" },
      { name: "Avocado", quantity: "0.5", unit: "piece" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" }
    ],
    ["Warm cooked black beans in a skillet with cumin, garlic powder, and lime juice.", "Toss steamed brown rice with finely chopped cilantro and fresh lime juice.", "Mash ripe avocado with salt, pepper, and lemon juice into creamy guacamole.", "Assemble bowl with cilantro rice base, warm seasoned beans, and sweet corn.", "Top with a generous scoop of fresh guacamole and salsa.", "Serve immediately."],
    ["Mash avocado right before serving to maintain bright green color.", "Rinse canned black beans thoroughly to reduce sodium."],
    []
  ),
  helper(
    "Thai Green Vegetable Curry with Jasmine Rice",
    "Fragrant coconut milk curry packed with eggplant, zucchini, bell peppers, and fresh Thai basil over steamed jasmine rice.",
    "Vegan", 15, 20, 430, 9.5, 58.0, 19.0, 6.5,
    [
      { name: "Coconut Milk", quantity: "1", unit: "cup" },
      { name: "Zucchini", quantity: "1", unit: "cup" },
      { name: "Eggplant", quantity: "0.5", unit: "cup" },
      { name: "Jasmine Rice", quantity: "1", unit: "cup" },
      { name: "Green Chilli", quantity: "2", unit: "pieces" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Heat oil in a wok, add green curry paste and sauté for 1 minute until fragrant.", "Pour half the coconut milk and cook until oil surfaces.", "Add sliced zucchini, eggplant, and bell peppers; sauté for 4 minutes.", "Add remaining coconut milk, water, soy sauce, and simmer until vegetables are tender.", "Stir in torn Thai basil leaves and turn off flame.", "Serve alongside fluffy steamed jasmine rice."],
    ["Tear basil leaves right at the end to keep the fragrance vibrant.", "Do not overcook vegetables; they should maintain pleasing crunch."],
    []
  ),
  helper(
    "Lemon Coriander Quinoa Bowl",
    "Zesty quinoa infused with fresh lemon juice, roasted cumin, steamed green peas, and abundant fresh coriander leaves.",
    "Vegan", 10, 15, 340, 11.0, 56.0, 7.5, 6.5,
    [
      { name: "Quinoa", quantity: "1", unit: "cup" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Coriander Leaves", quantity: "0.5", unit: "cup" },
      { name: "Lemon Juice", quantity: "1.5", unit: "tbsp" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Rinse quinoa and cook in boiling salted water for 15 minutes; fluff with fork.", "Heat oil, crackle mustard seeds and green chilies.", "Add steamed green peas and toss for 1 minute.", "Mix in cooked quinoa, pink salt, and freshly squeezed lemon juice.", "Fold in a generous cup of finely chopped coriander leaves.", "Serve warm or at room temperature."],
    ["Turn off heat before adding lemon juice to prevent bitterness.", "Quinoa absorbs citrus dressing best when slightly warm."],
    []
  ),
  helper(
    "Vegetable Dalia Pulao",
    "Wholesome broken wheat pulao sautéed with mixed vegetables, cumin, and mild whole spices.",
    "Vegan", 10, 20, 330, 10.5, 60.0, 5.5, 8.5,
    [
      { name: "Broken Wheat (Dalia)", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Cumin Seeds", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Dry roast dalia in a pan on medium heat until nutty and lightly golden.", "Heat oil in a pressure cooker, add cumin seeds, bay leaf, and sliced onions.", "Add diced carrots, green peas, turmeric, and chili powder; sauté 2 minutes.", "Add roasted dalia, 2.5 cups of water, and salt.", "Close lid and cook for 2 whistles on medium flame.", "Let pressure drop naturally, fluff with fork, and serve."],
    ["Roasting dalia before cooking ensures non-sticky separated grains.", "Use 2.5 cups water per cup of dalia for perfect texture."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Red Kidney Bean Lentil Bowl",
    "Hearty plant-based protein bowl combining tender red kidney beans, brown lentils, and steamed brown rice with herbs.",
    "Vegan", 15, 25, 410, 18.0, 68.0, 6.0, 12.5,
    [
      { name: "Kidney Beans", quantity: "0.75", unit: "cup" },
      { name: "Brown Lentils", quantity: "0.5", unit: "cup" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Garlic", quantity: "4", unit: "cloves" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Cook pre-soaked kidney beans and brown lentils until tender.", "Sauté garlic and onions in olive oil until aromatic.", "Add diced tomatoes, cumin, paprika, and simmer for 5 minutes.", "Stir in cooked beans and lentils with half a cup of broth; simmer 8 minutes.", "Fluff steamed brown rice in serving bowls.", "Top rice with warm bean-lentil mixture and fresh parsley."],
    ["Combining beans and lentils yields complete amino acid profiles.", "Cook lentils until tender without becoming mushy."],
    []
  ),
  helper(
    "Lentil Vegetable Shepherd's Pie",
    "Savory simmered green lentils and garden vegetables baked beneath a fluffy mashed potato crust.",
    "Vegan", 20, 30, 380, 14.0, 64.0, 7.5, 9.0,
    [
      { name: "Brown Lentils", quantity: "1", unit: "cup" },
      { name: "Potato", quantity: "2", unit: "pieces" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Tomato Puree", quantity: "2", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Boil potatoes and mash with olive oil, salt, and black pepper until fluffy.", "Sauté onions, carrots, and peas; add cooked lentils, tomato puree, and thyme.", "Simmer filling for 8 minutes until thickened.", "Transfer lentil filling to a baking dish.", "Spread mashed potato over top and score decorative ridges with a fork.", "Bake at 200°C for 20 minutes until golden peaks form."],
    ["Roughing up potato surface with a fork creates extra crispy golden ridges.", "Ensure lentil sauce is thick so potato crust stays on top."],
    []
  ),
  helper(
    "Sweet Potato Black Bean Skillet",
    "Diced sweet potatoes roasted with hearty black beans, bell peppers, corn, and smoky chili powder.",
    "Vegan", 15, 20, 370, 12.0, 66.0, 6.5, 10.0,
    [
      { name: "Sweet Potato", quantity: "1.5", unit: "cups" },
      { name: "Black Beans", quantity: "1", unit: "cup" },
      { name: "Capsicum (Bell Pepper)", quantity: "1", unit: "piece" },
      { name: "Sweet Corn", quantity: "0.5", unit: "cup" },
      { name: "Cumin Powder", quantity: "1", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Dice sweet potatoes into small half-inch cubes.", "Heat olive oil in a cast iron skillet; cook sweet potatoes covered for 10 minutes.", "Add diced bell pepper, corn, and black beans to skillet.", "Season with smoked paprika, cumin powder, garlic powder, and salt.", "Sauté uncovered for 6-8 minutes until sweet potatoes are tender with crispy edges.", "Garnish with lime juice and chopped cilantro."],
    ["Cut sweet potatoes into small uniform cubes for fast, even cooking.", "Cast iron skillets impart a delicious roasted crust."],
    []
  ),
  helper(
    "Chickpea Spinach Coconut Curry",
    "Rich and velvety coconut curry loaded with protein-dense chickpeas, wilted spinach, and warm ginger.",
    "Vegan", 15, 20, 420, 14.5, 54.0, 16.5, 9.0,
    [
      { name: "Chickpeas (Kabuli Chana)", quantity: "1", unit: "cup" },
      { name: "Spinach", quantity: "2", unit: "cups" },
      { name: "Coconut Milk", quantity: "0.75", unit: "cup" },
      { name: "Tomato Puree", quantity: "0.5", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "inch" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Heat oil, sauté minced ginger, garlic, and chopped onions until soft.", "Add tomato puree, turmeric, cumin, and coriander powder; simmer for 4 minutes.", "Pour in coconut milk and boiled chickpeas; simmer gently for 8 minutes.", "Stir in washed spinach leaves and cook just until wilted (2 minutes).", "Season with garam masala and sea salt.", "Serve alongside steamed basmati or brown rice."],
    ["Add spinach at the very end to preserve vitamins and bright color.", "Use full-fat coconut milk for deep richness."],
    []
  ),
  helper(
    "Soya Chunk Peas Curry with Brown Rice",
    "High-protein textured soya chunks and green peas in a robust onion-tomato sauce paired with brown rice.",
    "Vegan", 15, 20, 410, 24.0, 60.0, 7.5, 8.5,
    [
      { name: "Soya Chunks", quantity: "1", unit: "cup" },
      { name: "Green Peas", quantity: "0.75", unit: "cup" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Tomato", quantity: "1.5", unit: "pieces" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Boil soya chunks in salted water for 5 minutes; rinse in cold water and squeeze dry.", "Heat oil in pan, sauté onions until translucent, add ginger-garlic paste.", "Add tomato puree, turmeric, chili powder, and coriander powder; cook till oil separates.", "Add squeezed soya chunks and green peas, stirring to coat in masala.", "Add 1 cup of water and simmer for 10 minutes until soya absorbs gravy.", "Serve warm with steamed brown rice."],
    ["Squeezing soya chunks thoroughly removes raw soy taste and allows curry to soak in.", "Soya chunks provide an outstanding plant-based protein boost."],
    ["Soy"]
  ),
  helper(
    "Roasted Cauliflower Tahini Bowl",
    "Turmeric-spiced roasted cauliflower florets, crunchy chickpeas, cucumber, and creamy sesame tahini over quinoa.",
    "Vegan", 15, 25, 380, 13.0, 56.0, 13.5, 8.0,
    [
      { name: "Cauliflower", quantity: "2", unit: "cups" },
      { name: "Quinoa", quantity: "0.75", unit: "cup" },
      { name: "Tahini", quantity: "2", unit: "tbsp" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Cumin Powder", quantity: "1", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Toss cauliflower florets with olive oil, cumin, turmeric, and sea salt.", "Roast on a baking sheet or pan for 20 minutes until edges caramelize.", "Cook quinoa in water and let rest.", "Whisk tahini with lemon juice, minced garlic, and warm water into a smooth drizzle.", "Assemble quinoa, roasted cauliflower, and diced cucumber in bowls.", "Drizzle creamy tahini dressing all over and serve."],
    ["High heat roasting caramelizes cauliflower's natural sugars.", "Whisk tahini with warm water until it turns pale and pourable."],
    ["Sesame"]
  ),
  helper(
    "Mediterranean Falafel Grain Bowl",
    "Crispy pan-seared herb falafel patties served over farro, mixed greens, cherry tomatoes, and tahini sauce.",
    "Vegan", 20, 20, 420, 15.0, 62.0, 13.0, 9.5,
    [
      { name: "Chickpeas (Kabuli Chana)", quantity: "1", unit: "cup" },
      { name: "Farro / Grain", quantity: "0.75", unit: "cup" },
      { name: "Parsley", quantity: "0.5", unit: "cup" },
      { name: "Coriander Leaves", quantity: "0.5", unit: "cup" },
      { name: "Garlic", quantity: "4", unit: "cloves" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Blend soaked raw chickpeas with parsley, cilantro, garlic, cumin, and salt into coarse paste.", "Shape into small flattened patties.", "Pan-fry patties in olive oil for 4 minutes per side until golden brown and crisp.", "Cook grain in salted water until chewy and tender.", "Assemble bowl with grain base, fresh greens, cherry tomatoes, and crispy falafels.", "Drizzle with tahini garlic sauce and serve."],
    ["Use soaked dried chickpeas, not canned, so falafel holds shape without binders.", "Pan-frying uses minimal oil while achieving wonderful crunch."],
    []
  ),
  helper(
    "Zucchini Mushroom Whole Wheat Pasta",
    "Whole wheat penne tossed with sautéed zucchini ribbons, earthy mushrooms, garlic, and fresh basil.",
    "Vegan", 12, 15, 360, 13.0, 64.0, 7.5, 8.0,
    [
      { name: "Whole Wheat Pasta", quantity: "1.5", unit: "cups" },
      { name: "Zucchini", quantity: "1", unit: "cup" },
      { name: "Mushroom", quantity: "1", unit: "cup" },
      { name: "Garlic", quantity: "4", unit: "cloves" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" }
    ],
    ["Boil whole wheat pasta in salted water until al dente; reserve half cup pasta water.", "Heat olive oil in a wide skillet, sauté sliced garlic until fragrant.", "Add sliced mushrooms and zucchini, cooking on high heat for 4 minutes.", "Toss in cooked pasta, reserved pasta water, freshly cracked pepper, and salt.", "Toss briskly for 2 minutes until sauce emulsifies and coats pasta.", "Garnish with fresh torn basil leaves and serve."],
    ["Al dente pasta retains a lower glycemic index and superior bite.", "Pasta cooking water creates a glossy sauce without heavy cream."],
    ["Gluten-containing foods"]
  ),

  // 3. Eggetarian
  helper(
    "Egg Curry with Steamed Basmati Rice",
    "Boiled eggs pan-seared until golden and simmered in a homestyle onion-tomato gravy with steamed basmati rice.",
    "Eggetarian", 15, 20, 420, 17.0, 56.0, 14.5, 5.0,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "1.5", unit: "pieces" },
      { name: "Tomato Puree", quantity: "0.5", unit: "cup" },
      { name: "Ginger Garlic Paste", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Hard boil eggs, peel, and make light vertical slits around the whites.", "Pan-fry eggs with a pinch of turmeric and chili powder until blistered golden; remove.", "In the same pan, sauté finely chopped onions until browned.", "Add ginger-garlic paste, tomato puree, turmeric, coriander, and garam masala.", "Simmer gravy for 8 minutes, add half a cup water and return seared eggs.", "Simmer 3 minutes and serve hot with steamed basmati rice."],
    ["Pricking or slitting egg whites prevents bursting and allows curry penetration.", "Blistering eggs in turmeric oil gives appetizing golden crust."],
    ["Eggs"]
  ),
  helper(
    "Egg Pepper Fry with Paratha",
    "Sliced boiled eggs tossed in a spicy, peppery South Indian masala with caramelized onions and whole wheat paratha.",
    "Eggetarian", 12, 15, 390, 16.5, 46.0, 16.0, 5.5,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "1.5", unit: "pieces" },
      { name: "Black Pepper", quantity: "1.5", unit: "tsp" },
      { name: "Curry Leaves", quantity: "8", unit: "pieces" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Boil eggs, peel, and cut into halves.", "Heat oil in a pan, add fennel seeds, curry leaves, and sliced onions.", "Sauté onions until deeply caramelized and brown.", "Add freshly ground black pepper, turmeric, cumin powder, and salt.", "Gently place egg halves cut-side down, coating them with onion-pepper masala.", "Cook for 2 minutes, flip gently, and serve with layered whole wheat parathas."],
    ["Freshly crushed black pepper gives unmatched aroma compared to pre-ground powder.", "Flip egg halves gently to keep yolks intact."],
    ["Eggs", "Gluten-containing foods"]
  ),
  helper(
    "Boiled Egg Biryani with Onion Raita",
    "Fragrant saffron basmati rice layered with spiced boiled eggs, mint, caramelized onions, and cooling raita.",
    "Eggetarian", 20, 25, 450, 18.0, 68.0, 12.0, 5.5,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "2", unit: "pieces" },
      { name: "Biryani Masala", quantity: "1", unit: "tbsp" },
      { name: "Ghee", quantity: "1", unit: "tbsp" }
    ],
    ["Hard boil eggs, peel, prick, and sear with turmeric and biryani masala.", "Cook basmati rice with whole spices until 75% done; strain.", "Caramelize thinly sliced onions in ghee until golden brown (birista).", "Layer half the spiced gravy with seared eggs, followed by fragrant rice.", "Top with fried onions, chopped mint, and saffron milk.", "Cover tightly and dum cook on low flame for 12 minutes; serve with onion raita."],
    ["Do not over-stir biryani; scoop from the bottom to preserve long rice grains.", "Dum cooking traps aroma deep inside the rice."],
    ["Eggs", "Dairy"]
  ),
  helper(
    "Egg Spinach Fried Rice",
    "Fluffy brown rice stir-fried with scrambled eggs, fresh tender spinach, scallions, and light soy sauce.",
    "Eggetarian", 12, 12, 380, 16.0, 54.0, 11.5, 6.0,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Spinach", quantity: "1.5", unit: "cups" },
      { name: "Garlic", quantity: "3", unit: "cloves" },
      { name: "Soy Sauce", quantity: "1", unit: "tbsp" },
      { name: "Sesame Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Beat eggs lightly with a pinch of white pepper.", "Heat half the sesame oil in a wok, scramble eggs softly, and set aside.", "Add remaining oil, sauté minced garlic and chopped scallions on high flame.", "Add washed chopped spinach and flash cook for 1 minute until wilted.", "Toss in cooked cold brown rice, soy sauce, and scrambled eggs.", "Stir-fry on high flame for 2 minutes and serve immediately."],
    ["Use chilled, cooked day-old rice to avoid clumping.", "Scramble eggs softly so they remain moist in the fried rice."],
    ["Eggs", "Soy"]
  ),
  helper(
    "Scrambled Egg Quinoa Bowl",
    "Soft-set scrambled eggs served over seasoned warm quinoa, avocado slices, and roasted cherry tomatoes.",
    "Eggetarian", 12, 15, 410, 18.5, 48.0, 16.5, 7.5,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Quinoa", quantity: "0.75", unit: "cup" },
      { name: "Avocado", quantity: "0.5", unit: "piece" },
      { name: "Cherry Tomatoes", quantity: "0.5", unit: "cup" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" }
    ],
    ["Cook quinoa in salted water, drain, and fluff into serving bowls.", "Roast cherry tomatoes in a pan with a drop of olive oil until blistered.", "Whisk eggs with sea salt and black pepper.", "Scramble eggs gently in skillet over low heat into creamy ribbons.", "Arrange warm quinoa, scrambled eggs, blistered tomatoes, and sliced avocado.", "Sprinkle with chili flakes and enjoy warm."],
    ["Low heat produces the creamiest scrambled eggs.", "Avocado provides healthy monounsaturated fats."],
    ["Eggs"]
  ),
  helper(
    "Chettinad Egg Masala with Chapati",
    "Hard-boiled eggs cooked in a fiery, aromatic Chettinad spice masala with roasted coconut and whole wheat chapatis.",
    "Eggetarian", 15, 20, 420, 17.5, 48.0, 17.0, 6.0,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Fresh Grated Coconut", quantity: "2", unit: "tbsp" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Fennel Seeds", quantity: "1", unit: "tsp" },
      { name: "Sesame Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Dry roast coconut, coriander seeds, fennel seeds, black peppercorns, and red chilies; grind to paste.", "Boil, peel, and halve the eggs.", "Heat oil, sauté shallots, curry leaves, and ginger-garlic paste until brown.", "Add chopped tomatoes, turmeric, and the freshly ground Chettinad masala paste.", "Simmer with water for 6 minutes, then nestle egg halves into gravy.", "Simmer 3 minutes and serve hot with chapatis."],
    ["Freshly roasted Chettinad spice paste provides signature deep aroma.", "Simmer gently so eggs absorb the peppery sauce."],
    ["Eggs", "Gluten-containing foods"]
  ),
  helper(
    "Spanish Potato Egg Frittata",
    "Thick and tender oven-baked egg frittata with thinly sliced caramelized potatoes and sweet onions.",
    "Eggetarian", 15, 20, 370, 16.5, 34.0, 18.0, 4.5,
    [
      { name: "Egg", quantity: "3", unit: "pieces" },
      { name: "Potato", quantity: "1.5", unit: "pieces" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" }
    ],
    ["Slice potatoes and onions thinly into half-moons.", "Gently poach potatoes and onions in olive oil over medium-low heat until tender, not browned.", "Drain excess oil and let potato mixture cool slightly.", "Whisk eggs with salt and black pepper; fold in warm potatoes and onions.", "Pour mixture into an oven-safe skillet on medium heat for 3 minutes.", "Transfer to oven at 180°C for 10 minutes until set and puffed.", "Slice into wedges and serve with salad."],
    ["Cooking potatoes slowly without browning gives authentic Spanish tortilla texture.", "Baking finishes the top evenly without difficult flipping."],
    ["Eggs"]
  ),

  // 4. Non-Vegetarian
  helper(
    "Chicken Keema Matar with Phulka",
    "Lean minced chicken breast cooked with sweet green peas, ginger, garlic, and aromatic spices with warm phulkas.",
    "Non-Vegetarian", 15, 20, 430, 32.0, 45.0, 14.0, 6.5,
    [
      { name: "Minced Chicken Breast", quantity: "200", unit: "g" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Tomato Puree", quantity: "0.5", unit: "cup" },
      { name: "Ghee", quantity: "1", unit: "tsp" }
    ],
    ["Heat ghee, crackle cumin seeds, bay leaf, and sauté chopped onions until brown.", "Add ginger-garlic paste, tomato puree, turmeric, coriander, and red chili powder.", "Cook until masala releases oil.", "Add minced chicken, breaking lumps with spatula on high heat for 5 minutes.", "Add green peas, garam masala, salt, and half a cup of water; cover and cook 10 minutes.", "Garnish with fresh cilantro and serve with hot phulkas."],
    ["Sauté mince on high heat immediately to brown and prevent clumping.", "Lean chicken breast mince cooks quickly without greasy residue."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Grilled Chicken Salad Bowl",
    "Herb-marinated chicken breast slices served over mixed salad greens, cucumber, cherry tomatoes, and lemon-herb dressing.",
    "Non-Vegetarian", 15, 15, 360, 34.0, 14.0, 18.0, 4.5,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Cucumber", quantity: "1", unit: "cup" },
      { name: "Cherry Tomatoes", quantity: "0.5", unit: "cup" },
      { name: "Mixed Salad Greens", quantity: "2", unit: "cups" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Marinate chicken breast with lemon juice, minced garlic, oregano, salt, and olive oil.", "Grill on hot grill pan for 5-6 minutes per side until internal temperature reaches 74°C.", "Rest chicken for 5 minutes, then slice against the grain.", "In a large bowl, arrange crisp greens, sliced cucumbers, and halved cherry tomatoes.", "Whisk olive oil, lemon juice, Dijon mustard, and cracked pepper for dressing.", "Top salad with sliced chicken, drizzle dressing, and serve."],
    ["Resting chicken prevents juices from escaping when sliced.", "Slice against the grain for maximum tenderness."],
    []
  ),
  helper(
    "Lemon Herb Grilled Chicken with Brown Rice",
    "Tender grilled chicken breast infused with rosemary, garlic, and lemon served over seasoned brown rice and broccoli.",
    "Non-Vegetarian", 15, 20, 440, 35.0, 50.0, 12.0, 6.0,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Broccoli", quantity: "1", unit: "cup" },
      { name: "Garlic", quantity: "4", unit: "cloves" },
      { name: "Lemon Juice", quantity: "1.5", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Marinate chicken breasts with lemon zest, lemon juice, rosemary, garlic, and olive oil.", "Grill chicken for 6 minutes per side until golden and cooked through.", "Steam broccoli florets until crisp-tender.", "Cook brown rice in water with a pinch of sea salt and fluff.", "Slice grilled chicken and place alongside warm brown rice and steamed broccoli.", "Drizzle pan juices over chicken and rice before serving."],
    ["Lemon zest imparts vibrant citrus oil aroma without excess acidity.", "Grill on medium-high to sear juices inside."],
    []
  ),
  helper(
    "Chicken Tikka Rice Bowl with Mint Yogurt",
    "Smoky oven-grilled spiced chicken tikka pieces served over turmeric basmati rice with cucumber-mint yogurt sauce.",
    "Non-Vegetarian", 20, 20, 470, 36.0, 52.0, 14.0, 5.0,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Mint Leaves", quantity: "0.25", unit: "cup" },
      { name: "Tikka Masala", quantity: "1", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tsp" }
    ],
    ["Marinate chicken cubes with thick curd, ginger-garlic paste, tikka masala, and lemon juice for 20 minutes.", "Skewer chicken and bake at 220°C for 15 minutes, basting once, until edges char.", "Cook basmati rice with a pinch of turmeric and whole cardamom.", "Blend mint, green chili, and curd into a cooling green sauce.", "Assemble bowl with turmeric rice base, smoky chicken tikka, and sliced pickled onions.", "Drizzle with mint yogurt sauce and serve."],
    ["High oven temperature replicates tandoor charring.", "Baste with a touch of oil halfway through baking to keep chicken juicy."],
    ["Dairy"]
  ),
  helper(
    "Fish Curry with Brown Rice",
    "Fresh fish fillets simmered in a tangy tamarind, tomato, and fenugreek South Indian gravy served with brown rice.",
    "Non-Vegetarian", 15, 20, 410, 28.0, 54.0, 9.5, 6.0,
    [
      { name: "Fish Fillet (Rohu / Tilapia)", quantity: "200", unit: "g" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Tamarind Paste", quantity: "1", unit: "tbsp" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Fenugreek Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Sesame Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Soak tamarind and extract pulp with 1 cup of warm water.", "Heat sesame oil in an earthen pot; crackle fenugreek seeds, mustard, and curry leaves.", "Sauté chopped shallots and garlic until fragrant, then add tomato and chili powder.", "Pour in tamarind extract, season with salt, and simmer gravy for 10 minutes.", "Gently slide fish pieces into the boiling gravy.", "Cook on low flame for 6 minutes without stirring with a spoon.", "Serve hot over steamed brown rice."],
    ["Swirl the pot rather than stirring with a spoon to avoid breaking fish fillets.", "Cooking in an earthen pot enhances flavor and balances acidity."],
    ["Fish"]
  ),
  helper(
    "Bengali Macher Jhol with Steamed Rice",
    "Light, soothing Bengali fish curry prepared with cumin, ginger, potato batons, and delicate green chilies with rice.",
    "Non-Vegetarian", 15, 20, 400, 26.0, 58.0, 8.0, 4.5,
    [
      { name: "Fish Fillet (Katla / Rohu)", quantity: "200", unit: "g" },
      { name: "Potato", quantity: "1", unit: "piece" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Panch Phoron", quantity: "0.5", unit: "tsp" },
      { name: "Ginger Paste", quantity: "1", unit: "tsp" },
      { name: "Mustard Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Rub fish steaks with turmeric and salt; shallow fry lightly in mustard oil; remove.", "In same oil, fry potato batons until light golden.", "Add panch phoron to splutter, then add cumin-ginger paste dissolved in water.", "Add turmeric, slit green chilies, and 1.5 cups of water; bring to a boil.", "Add fried potatoes and fish steaks; simmer gently for 8 minutes.", "Serve light fragrant jhol with warm steamed basmati rice."],
    ["Do not over-fry fish; a light fry keeps the meat tender and absorbs the broth.", "Mustard oil is essential for authentic Bengali flavor."],
    ["Fish"]
  ),
  helper(
    "Malabar Fish Curry with Red Rice",
    "Coastal Kerala style fish curry cooked in coconut milk with dried kokum (kudampuli), green chilies, and red rice.",
    "Non-Vegetarian", 15, 20, 420, 27.0, 52.0, 13.0, 5.5,
    [
      { name: "Fish Fillet (Kingfish / Seer)", quantity: "200", unit: "g" },
      { name: "Red Rice", quantity: "1", unit: "cup" },
      { name: "Coconut Milk", quantity: "0.75", unit: "cup" },
      { name: "Shallots", quantity: "6", unit: "pieces" },
      { name: "Kudampuli (Kokum)", quantity: "2", unit: "pieces" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Soak kudampuli in warm water.", "Heat coconut oil in a meen chatti (clay pot); sauté sliced shallots, ginger, garlic, and curry leaves.", "Add Kashmiri chili powder, turmeric, and coriander powder; sauté on low flame.", "Add thin coconut milk and soaked kudampuli with its water; bring to a simmer.", "Add fish pieces and simmer on medium flame for 8 minutes.", "Stir in thick coconut milk, turn off flame, and rest for 10 minutes before serving with red rice."],
    ["Kudampuli provides traditional smoky sourness distinct from tamarind.", "Fish curry tastes even better after resting for a few hours."],
    ["Fish"]
  ),
  helper(
    "Chicken Korma with Whole Wheat Naan",
    "Tender chicken pieces braised in a luxurious yogurt, cashew, and saffron-cardamom sauce with whole wheat naan.",
    "Non-Vegetarian", 20, 25, 480, 33.0, 46.0, 18.0, 5.0,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Cashews", quantity: "10", unit: "pieces" },
      { name: "Cardamom", quantity: "3", unit: "pods" },
      { name: "Ghee", quantity: "1", unit: "tbsp" }
    ],
    ["Marinate chicken pieces with curd, ginger-garlic paste, and pinch of salt.", "Blend boiled onions and soaked cashews into a smooth white paste.", "Heat ghee, crackle cardamom, cloves, and cinnamon stick.", "Add onion-cashew paste and cook on low heat until aromatic and fragrant.", "Add chicken and marinade, stirring continuously until chicken is sealed.", "Cover and simmer for 15 minutes; finish with kewra water and serve with fresh whole wheat naan."],
    ["Cook on gentle simmer to prevent yogurt and cashew sauce from curdling.", "Soak cashews in hot water for effortless silky pureeing."],
    ["Dairy", "Nuts", "Gluten-containing foods"]
  ),
  helper(
    "Chicken Stir-Fry with Broccoli and Bell Peppers",
    "Quick wok-tossed chicken breast slices, broccoli florets, and bell peppers in a savory ginger-garlic sauce with brown rice.",
    "Non-Vegetarian", 15, 12, 410, 34.0, 48.0, 9.5, 6.0,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Broccoli", quantity: "1", unit: "cup" },
      { name: "Capsicum (Bell Pepper)", quantity: "1", unit: "piece" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Soy Sauce", quantity: "1", unit: "tbsp" },
      { name: "Sesame Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Thinly slice chicken breast into bite-sized strips.", "Heat sesame oil in a wok until shimmering.", "Add sliced chicken and sear on high heat for 4 minutes until cooked through; remove.", "Add minced garlic, ginger, broccoli florets, and bell pepper strips; stir-fry 3 minutes.", "Return chicken to wok, pour soy sauce, rice vinegar, and a pinch of black pepper.", "Toss briskly for 1 minute and serve over warm brown rice."],
    ["High heat stir-frying preserves vegetable nutrients and delivers crisp texture.", "Slice chicken thinly across the grain for tenderness."],
    ["Soy"]
  ),
  helper(
    "Tawa Fish Fry with Cucumber Koshimbir",
    "Spiced pan-grilled fish fillet served with a refreshing Maharashtrian cucumber, peanut, and lemon koshimbir.",
    "Non-Vegetarian", 15, 12, 360, 29.0, 22.0, 18.0, 5.0,
    [
      { name: "Fish Fillet (Pomfret / Surmai)", quantity: "200", unit: "g" },
      { name: "Cucumber", quantity: "1", unit: "cup" },
      { name: "Roasted Peanuts", quantity: "2", unit: "tbsp" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Red Chilli Powder", quantity: "1", unit: "tsp" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Marinate fish fillet with lemon juice, ginger-garlic paste, turmeric, chili powder, and salt.", "Dust lightly with rice flour for an extra crisp crust.", "Heat oil on a cast-iron tawa and place fish.", "Sear for 4 minutes on medium heat, flip gently and cook 4 minutes until crust is crisp.", "Toss diced cucumber with crushed roasted peanuts, green chilies, cilantro, and lemon juice.", "Serve hot fish immediately with fresh koshimbir."],
    ["Cast iron tawa provides an exceptionally crisp exterior.", "Crushed roasted peanuts give wonderful crunch and healthy fats."],
    ["Fish", "Peanuts"]
  ),
  helper(
    "Chicken Pepper Sukka with Chapati",
    "Dry-roasted Mangalorean chicken preparation loaded with freshly pounded black pepper, curry leaves, and warm chapatis.",
    "Non-Vegetarian", 15, 20, 440, 32.0, 44.0, 15.0, 5.5,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Fresh Grated Coconut", quantity: "2", unit: "tbsp" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Black Pepper", quantity: "1.5", unit: "tsp" },
      { name: "Curry Leaves", quantity: "10", unit: "pieces" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Dry roast whole coriander seeds, cumin, fennel, and abundant black peppercorns; crush coarsely.", "Heat coconut oil, crackle mustard seeds, lots of curry leaves, and sliced onions.", "Add chicken cubes, turmeric, and ginger-garlic paste, searing on high flame.", "Add crushed spice mix, fresh grated coconut, and half cup water.", "Cook covered for 12 minutes, then uncover and cook until sauce dries into a rich coating.", "Serve hot with soft whole-wheat chapatis."],
    ["Pound black pepper fresh for punchy aromatic heat.", "Coconut oil and curry leaves are indispensable for authentic Sukka."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Prawn Moilee with Steamed Rice",
    "Succulent prawns poached in a fragrant coconut milk, turmeric, ginger, and green chili stew served with rice.",
    "Non-Vegetarian", 15, 15, 390, 24.0, 52.0, 10.5, 4.0,
    [
      { name: "Prawns (Shrimp)", quantity: "180", unit: "g" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Coconut Milk", quantity: "0.75", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "inch" },
      { name: "Green Chilli", quantity: "3", unit: "pieces" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Clean and devein prawns; toss with a pinch of turmeric and salt.", "Heat coconut oil, add mustard seeds, slit green chilies, ginger juliennes, and sliced onions.", "Sauté until onions turn translucent without browning.", "Add thin coconut milk, tomato wedges, and bring to a gentle simmer.", "Add prawns and cook for 3-4 minutes until pink and curled.", "Stir in thick coconut milk, turn off flame, and serve with steamed rice."],
    ["Do not overcook prawns; 3 to 4 minutes is sufficient to keep them tender.", "Green chilies provide gentle warmth without overpowering coconut aroma."],
    ["Crustaceans"]
  )
];

console.log('Generated lunch recipes:', lunchRecipes.length);

fs.writeFileSync(
  path.join(__dirname, 'data_lunch_59.js'),
  '/**\n * 59 Unique Lunch Recipes for MealMate Expansion\n */\nmodule.exports = ' +
    JSON.stringify(lunchRecipes, null, 2) +
    ';\n'
);
console.log('Successfully wrote data_lunch_59.js');
