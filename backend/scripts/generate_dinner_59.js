const fs = require('fs');
const path = require('path');

const helper = (name, desc, type, prep, cook, cal, p, c, f, fib, ings, instr, tips, restr = []) => ({
  name,
  description: desc,
  category: 'Dinner',
  dietary_type: type,
  image_url: `/images/recipes/dinner/${name}.jpg`,
  preparation_time: prep,
  cooking_time: cook,
  servings: 2,
  calories: cal,
  protein: p,
  carbohydrates: c,
  fat: f,
  fiber: fib,
  saturated_fat: parseFloat((f * 0.22).toFixed(2)),
  sugar: parseFloat((c * 0.07).toFixed(2)),
  sodium: 260,
  calcium: 70,
  iron: 3.0,
  potassium: 400,
  vitamin_a: 55,
  vitamin_c: 20,
  instructions: instr,
  cooking_tips: tips,
  allergen_verification_status: 'Unverified',
  restriction_tags: restr,
  is_active: 1,
  ingredients: ings,
});

const dinnerRecipes = [
  // 1. Vegetarian
  helper(
    "Paneer Kofta in Tomato Kasuri Methi Gravy",
    "Melt-in-mouth cottage cheese and potato dumplings simmered in a velvet tomato gravy scented with dried fenugreek.",
    "Vegetarian", 20, 25, 460, 18.0, 48.0, 20.0, 5.5,
    [
      { name: "Paneer", quantity: "150", unit: "g" },
      { name: "Potato", quantity: "1", unit: "piece" },
      { name: "Tomato Puree", quantity: "1", unit: "cup" },
      { name: "Kasuri Methi", quantity: "1", unit: "tbsp" },
      { name: "Cashews", quantity: "8", unit: "pieces" },
      { name: "Ghee", quantity: "1", unit: "tbsp" }
    ],
    ["Grate paneer and boiled potato; mix with cornflour, salt, and shape into smooth balls.", "Air-fry or shallow fry koftas until pale golden; set aside.", "Heat ghee, sauté ginger-garlic paste and cashew-tomato puree until oil releases.", "Add garam masala, coriander powder, and crushed kasuri methi with half a cup of warm water.", "Simmer gravy for 10 minutes until smooth and glossy.", "Gently place koftas in warm gravy just before serving to retain shape."],
    ["Add koftas right before serving so they don't dissolve in the hot gravy.", "Kasuri methi is best crushed between palms for maximum fragrance."],
    ["Dairy", "Nuts"]
  ),
  helper(
    "Creamy Spinach and Corn Baked Casserole",
    "Wilted baby spinach and sweet corn kernels baked in a light herbed white sauce topped with golden breadcrumbs.",
    "Vegetarian", 15, 20, 360, 12.5, 44.0, 14.0, 6.0,
    [
      { name: "Spinach", quantity: "2", unit: "cups" },
      { name: "Sweet Corn", quantity: "1", unit: "cup" },
      { name: "Milk", quantity: "1", unit: "cup" },
      { name: "Whole Wheat Flour", quantity: "1.5", unit: "tbsp" },
      { name: "Butter", quantity: "1", unit: "tbsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" }
    ],
    ["Blanch spinach and squeeze excess moisture; boil corn kernels.", "Melt butter in a skillet, whisk in flour for 1 minute, then slowly whisk in milk until smooth.", "Simmer white sauce until it coats the back of a spoon.", "Fold in cooked sweet corn, chopped spinach, nutmeg, and black pepper.", "Transfer to a baking dish and top with whole wheat breadcrumbs.", "Bake at 190°C for 15 minutes until bubbly and golden."],
    ["Squeeze spinach thoroughly to prevent watery sauce.", "A tiny grating of nutmeg elevates cream-based vegetables."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Matar Paneer with Multigrain Phulka",
    "Soft paneer cubes and tender sweet green peas simmered in a spiced homestyle onion-tomato gravy with multigrain rotis.",
    "Vegetarian", 15, 20, 420, 19.5, 52.0, 14.5, 7.5,
    [
      { name: "Paneer", quantity: "140", unit: "g" },
      { name: "Green Peas", quantity: "1", unit: "cup" },
      { name: "Multigrain Flour", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Tomato", quantity: "2", unit: "pieces" },
      { name: "Ghee", quantity: "1", unit: "tsp" }
    ],
    ["Heat ghee, sauté chopped onions until golden brown.", "Add ginger-garlic paste and finely pureed tomatoes with turmeric, red chili, and coriander powder.", "Cook masala until oil beads form on surface.", "Add green peas, 1 cup water, and simmer for 6 minutes until peas are tender.", "Add fresh paneer cubes and garam masala, simmering gently for 3 minutes.", "Serve alongside hot, puffed multigrain phulkas."],
    ["Do not over-fry paneer; adding it fresh keeps it delicate and soft.", "Use fresh sweet peas for superior sweetness."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Vegetable Handi with Whole Wheat Naan",
    "Medley of cauliflower, beans, carrots, and bell peppers slow-cooked in a sealed earthen pot with royal spices.",
    "Vegetarian", 20, 25, 410, 11.5, 58.0, 14.0, 8.5,
    [
      { name: "Mixed Vegetables", quantity: "2", unit: "cups" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Cashews", quantity: "6", unit: "pieces" },
      { name: "Garam Masala", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Chop vegetables into uniform bite-sized pieces and parboil lightly.", "Whisk curd with cashew paste, turmeric, coriander powder, and shahi garam masala.", "Heat oil in a heavy handi, sauté sliced onions and ginger-garlic until fragrant.", "Add the whisked curd paste, stirring constantly on low heat until sauce thickens.", "Fold in steamed vegetables, cover tightly with a lid, and cook on low heat for 12 minutes.", "Serve alongside freshly baked whole-wheat garlic naans."],
    ["Cook on gentle dum heat to allow vegetables to absorb deep handi flavors.", "Stir yogurt sauce on low heat to avoid splitting."],
    ["Dairy", "Nuts", "Gluten-containing foods"]
  ),
  helper(
    "Dal Tadka with Garlic Jeera Rice",
    "Yellow toor and moong lentils tempered with sizzling garlic, cumin, and dried red chilies over fragrant cumin rice.",
    "Vegetarian", 15, 20, 420, 16.0, 68.0, 9.5, 8.0,
    [
      { name: "Toor Dal", quantity: "0.5", unit: "cup" },
      { name: "Yellow Moong Dal", quantity: "0.5", unit: "cup" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Garlic", quantity: "8", unit: "cloves" },
      { name: "Cumin Seeds", quantity: "1.5", unit: "tsp" },
      { name: "Ghee", quantity: "1", unit: "tbsp" }
    ],
    ["Pressure cook toor and moong dal with turmeric, chopped tomatoes, and salt until soft.", "Whisk cooked dal with a wire whisk to achieve smooth homestyle texture.", "Temper cumin seeds in ghee and fold into cooked basmati rice to prepare jeera rice.", "For double tadka: heat ghee in a tadka pan, fry sliced garlic until golden brown.", "Add cumin, hing, dried Kashmiri red chilies, and Kashmiri chili powder; pour sizzling over dal.", "Serve immediately alongside piping hot garlic jeera rice."],
    ["Combining toor and moong dal provides both richness and velvety lightness.", "Fry garlic on low heat until nutty golden, not burnt."],
    ["Dairy"]
  ),
  helper(
    "Paneer Capsicum Bhurji with Roti",
    "Grated paneer sautéed with crunchy green bell peppers, diced onions, tomatoes, and amchur with whole wheat rotis.",
    "Vegetarian", 12, 15, 390, 18.5, 44.0, 15.5, 6.0,
    [
      { name: "Paneer", quantity: "140", unit: "g" },
      { name: "Capsicum (Bell Pepper)", quantity: "1", unit: "piece" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Ghee", quantity: "1", unit: "tsp" }
    ],
    ["Grate paneer coarsely or crumble with fingers.", "Heat ghee in a pan, sauté cumin seeds, chopped onions, and green chilies.", "Add finely diced bell peppers and cook for 2 minutes to keep them crunchy.", "Add chopped tomato, turmeric, pav bhaji masala, and salt; cook until soft.", "Toss in grated paneer and stir gently for 2 minutes on medium heat.", "Garnish with fresh coriander and serve with warm rotis."],
    ["Keep capsicum crunchy for textural contrast against soft paneer.", "Do not cook paneer longer than 2 minutes to keep it juicy."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Kashmiri Rajma Dal with Basmati Rice",
    "Small red Kashmiri kidney beans slow-simmered with crushed ginger, asafoetida, and dry ginger powder with basmati rice.",
    "Vegetarian", 15, 35, 410, 16.0, 70.0, 7.5, 11.5,
    [
      { name: "Kashmiri Rajma", quantity: "1", unit: "cup" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Ginger", quantity: "1.5", unit: "inch" },
      { name: "Dry Ginger Powder", quantity: "0.5", unit: "tsp" },
      { name: "Fennel Powder", quantity: "1", unit: "tsp" },
      { name: "Mustard Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Soak Kashmiri rajma overnight in water with a pinch of salt.", "Pressure cook rajma with black cardamom and cinnamon until melt-in-mouth soft.", "Heat mustard oil to smoking point; cool slightly and add hing and crushed ginger.", "Add fennel powder, dry ginger powder, Kashmiri chili, and half a cup of water to make a paste.", "Pour masala into cooked rajma and simmer on low heat for 25 minutes.", "Serve alongside steamed basmati rice."],
    ["Kashmiri rajma does not use heavy onions or garlic; fennel and dry ginger provide its magic.", "Slow simmering breaks down starches for thick glossy gravy."],
    []
  ),
  helper(
    "Vegetable Korma with Steamed Brown Rice",
    "Aromatic coconut, cashew, and poppy seed curry loaded with baby potatoes, beans, carrots, and sweet peas.",
    "Vegetarian", 20, 25, 430, 11.0, 66.0, 14.5, 8.0,
    [
      { name: "Mixed Vegetables", quantity: "2", unit: "cups" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Coconut Milk", quantity: "0.5", unit: "cup" },
      { name: "Cashews", quantity: "8", unit: "pieces" },
      { name: "Fennel Seeds", quantity: "1", unit: "tsp" },
      { name: "Ghee", quantity: "1", unit: "tsp" }
    ],
    ["Blend grated coconut, soaked cashews, fennel seeds, and green chilies into a silky paste.", "Steam diced vegetables until just tender.", "Heat ghee in a pot, add bay leaf, star anise, and sliced shallots; sauté until golden.", "Add ginger-garlic paste, coriander powder, and the coconut-cashew paste with 1 cup water.", "Simmer gravy for 6 minutes, then add steamed vegetables and coconut milk.", "Simmer on low for 4 minutes and serve over warm steamed brown rice."],
    ["Simmer on gentle heat after adding coconut milk to prevent curdling.", "Cashew and fennel paste gives traditional hotel-style korma richness."],
    ["Dairy", "Nuts"]
  ),
  helper(
    "Paneer Butter Masala with Laccha Paratha",
    "Velvety, buttery tomato and cashew gravy enveloping succulent paneer cubes served with flaky whole wheat parathas.",
    "Vegetarian", 20, 25, 490, 20.0, 48.0, 24.0, 5.5,
    [
      { name: "Paneer", quantity: "150", unit: "g" },
      { name: "Tomato Puree", quantity: "1", unit: "cup" },
      { name: "Butter", quantity: "1", unit: "tbsp" },
      { name: "Cashews", quantity: "10", unit: "pieces" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Kasuri Methi", quantity: "1", unit: "tsp" }
    ],
    ["Blend boiled ripe tomatoes and soaked cashews into a silky velvet puree.", "Melt half the butter, add whole spices, ginger-garlic paste, and tomato-cashew puree.", "Cook on low flame until the gravy thickens and sheen appears.", "Add Kashmiri chili powder, garam masala, salt, and honey to balance tartness.", "Fold in fresh paneer cubes and crushed kasuri methi; simmer for 3 minutes.", "Finish with remaining butter and serve with crisp, layered whole wheat laccha paratha."],
    ["Straining the tomato-cashew puree creates restaurant-smooth texture.", "Use ripe, naturally sweet tomatoes to avoid harsh acidity."],
    ["Dairy", "Nuts", "Gluten-containing foods"]
  ),
  helper(
    "Soya Matar Curry with Phulka",
    "Tender soya chunks and sweet green peas simmered in a spiced ginger-tomato sauce served with hot phulkas.",
    "Vegetarian", 15, 20, 390, 22.0, 54.0, 8.5, 9.0,
    [
      { name: "Soya Chunks", quantity: "1", unit: "cup" },
      { name: "Green Peas", quantity: "0.75", unit: "cup" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Tomato Puree", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Soak soya chunks in hot salted water for 15 minutes; rinse in cold water and squeeze thoroughly.", "Heat oil, sauté finely chopped onions and ginger-garlic paste until brown.", "Add tomato puree, cumin powder, turmeric, and coriander powder; cook until oil releases.", "Stir in squeezed soya chunks and green peas, coating in spices.", "Add 1.5 cups water, cover, and simmer for 10 minutes until soya absorbs the curry.", "Serve hot with whole wheat phulkas."],
    ["Rinsing and squeezing twice removes any residual soya odor.", "Soya chunks soak up flavorful curry broth like sponges."],
    ["Soy", "Gluten-containing foods"]
  ),
  helper(
    "Vegetable Stew with Appam",
    "Delicate, soothing Kerala coconut milk stew with diced vegetables, green chilies, and ginger paired with fermented appams.",
    "Vegetarian", 15, 20, 370, 7.5, 58.0, 12.5, 6.0,
    [
      { name: "Mixed Vegetables (Carrot, Potato, Beans)", quantity: "2", unit: "cups" },
      { name: "Coconut Milk", quantity: "1", unit: "cup" },
      { name: "Appam Batter", quantity: "1", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "inch" },
      { name: "Green Chilli", quantity: "3", unit: "pieces" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Heat coconut oil in a pan, add whole cinnamon, cloves, cardamom, and slit green chilies.", "Add sliced shallots, ginger juliennes, and curry leaves; sauté until soft without browning.", "Add diced potatoes, carrots, and green beans with thin coconut milk.", "Simmer covered for 10 minutes until vegetables are fork-tender.", "Stir in thick coconut milk and crush black pepper; turn off flame immediately.", "Swirl appam batter in an appachatti, cover and steam, serving alongside warm stew."],
    ["Do not let thick coconut milk boil to prevent separation.", "Coconut oil and freshly cracked black pepper give authentic aroma."],
    []
  ),
  helper(
    "Palak Paneer with Tandoori Roti",
    "Smooth spiced spinach puree cooked with fragrant garlic, cumin, and soft paneer cubes with tandoori rotis.",
    "Vegetarian", 15, 20, 410, 21.0, 42.0, 17.5, 6.5,
    [
      { name: "Paneer", quantity: "150", unit: "g" },
      { name: "Spinach", quantity: "3", unit: "cups" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Garlic", quantity: "8", unit: "cloves" },
      { name: "Ghee", quantity: "1", unit: "tbsp" },
      { name: "Kasuri Methi", quantity: "1", unit: "tsp" }
    ],
    ["Blanch washed spinach in boiling water for 2 minutes, shock in ice water, and puree.", "Heat ghee in a pan, sauté plenty of minced garlic until fragrant and light golden.", "Add chopped onions, green chilies, and sauté until soft.", "Add spinach puree, salt, and half a teaspoon of roasted cumin powder; simmer for 4 minutes.", "Fold in fresh paneer cubes and crushed kasuri methi; cook for 2 minutes.", "Serve alongside hot, crisp tandoori whole-wheat rotis."],
    ["Shocking blanched spinach in ice water preserves bright green chlorophyll.", "Do not cover spinach while cooking to maintain vivid green color."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Malai Kofta with Whole Wheat Paratha",
    "Delicate paneer and cashew koftas resting in a mild, aromatic cream-and-tomato gravy paired with flaky parathas.",
    "Vegetarian", 25, 25, 480, 16.0, 52.0, 23.0, 5.0,
    [
      { name: "Paneer", quantity: "140", unit: "g" },
      { name: "Cashews", quantity: "12", unit: "pieces" },
      { name: "Tomato Puree", quantity: "0.75", unit: "cup" },
      { name: "Fresh Cream", quantity: "2", unit: "tbsp" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Butter", quantity: "1", unit: "tbsp" }
    ],
    ["Grate paneer and mix with boiled mashed potato, chopped cashews, raisins, and pinch of cardamom.", "Roll into kofta balls and pan-sear or air-fry until lightly golden.", "Simmer tomato puree, cashew paste, ginger-garlic, and butter into a silky gravy.", "Add pinch of sugar, salt, and shahi garam masala, simmering for 10 minutes.", "Stir in fresh cream, arrange hot koftas in serving dish, and pour warm gravy on top.", "Serve with freshly baked whole wheat parathas."],
    ["Pour gravy over koftas upon serving to maintain delicate shape.", "Cardamom and cashew inside koftas add luxurious texture."],
    ["Dairy", "Nuts", "Gluten-containing foods"]
  ),
  helper(
    "Dum Aloo Punjabi with Garlic Naan",
    "Spiced baby potatoes simmered in a rich, deeply browned onion and tomato gravy served with garlic-infused naan.",
    "Vegetarian", 20, 25, 440, 10.5, 68.0, 14.0, 6.5,
    [
      { name: "Baby Potatoes", quantity: "10", unit: "pieces" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Tomato Puree", quantity: "0.75", unit: "cup" },
      { name: "Garlic", quantity: "6", unit: "cloves" },
      { name: "Garam Masala", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Boil baby potatoes until 80% done, peel, prick with fork, and shallow fry until golden.", "Sauté finely chopped onions and ginger-garlic paste in oil until deep golden.", "Add tomato puree, Kashmiri red chili powder, turmeric, coriander, and cumin.", "Cook masala until fragrant, add half cup water, and gently add fried baby potatoes.", "Cover tightly and dum cook on lowest flame for 12 minutes.", "Serve alongside whole-wheat garlic naan brushed with ghee."],
    ["Pricking potatoes allows gravy to seep straight to the core.", "Dum cooking lets flavors penetrate deeply into the potatoes."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Mixed Vegetable Poriyal with Sambar Rice",
    "South Indian dry-tossed green beans and carrots with grated coconut and mustard seeds served with comforting sambar rice.",
    "Vegetarian", 15, 20, 380, 12.0, 65.0, 7.5, 8.5,
    [
      { name: "French Beans", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "1", unit: "cup" },
      { name: "Fresh Grated Coconut", quantity: "2", unit: "tbsp" },
      { name: "Toor Dal", quantity: "0.5", unit: "cup" },
      { name: "Rice", quantity: "0.75", unit: "cup" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Finely dice French beans and carrots; steam until tender-crisp.", "Heat coconut oil, add mustard seeds, urad dal, split dry red chilies, and curry leaves.", "Add steamed vegetables, salt, and toss briskly for 2 minutes on high heat.", "Turn off heat, fold in freshly grated coconut.", "Cook toor dal and rice together with vegetables and sambar powder into rich sambar rice.", "Serve hot poriyal alongside wholesome sambar rice."],
    ["Do not cook grated coconut; add after flame is extinguished to maintain sweet flavor.", "Urad dal in the tempering provides delightful crunch."],
    []
  ),
  helper(
    "Mushroom Matar Masala with Roti",
    "Button mushrooms and sweet green peas cooked in a robust, homestyle North Indian masala gravy with whole wheat rotis.",
    "Vegetarian", 15, 20, 360, 12.5, 54.0, 10.0, 7.5,
    [
      { name: "Mushroom", quantity: "1.5", unit: "cups" },
      { name: "Green Peas", quantity: "0.75", unit: "cup" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Tomato Puree", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Ghee", quantity: "1", unit: "tsp" }
    ],
    ["Wipe mushrooms clean with damp cloth and slice into halves.", "Heat ghee, sauté chopped onions until golden, add ginger-garlic paste.", "Add tomato puree, turmeric, coriander, cumin, and red chili powder; cook until oil releases.", "Add sliced mushrooms and green peas; mushrooms will release natural moisture.", "Simmer on medium-low for 8 minutes until gravy thickens naturally.", "Garnish with garam masala and coriander, serving with whole wheat rotis."],
    ["Wipe mushrooms with a damp cloth rather than washing so they don't absorb excess water.", "Mushrooms release plenty of liquid, so add water cautiously."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Lauki Kofta Curry with Steamed Rice",
    "Grated bottle gourd dumplings steamed or lightly seared and enveloped in an aromatic cumin-coriander gravy with rice.",
    "Vegetarian", 20, 25, 370, 11.5, 62.0, 8.5, 7.0,
    [
      { name: "Bottle Gourd (Lauki)", quantity: "2", unit: "cups" },
      { name: "Besan (Gram Flour)", quantity: "0.5", unit: "cup" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Tomato Puree", quantity: "0.5", unit: "cup" },
      { name: "Cumin Seeds", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Grate bottle gourd, squeeze out all excess liquid (reserve liquid for gravy).", "Mix squeezed lauki with besan, carom seeds, green chilies, and salt; shape into balls.", "Steam or pan-sear koftas until firm and golden.", "Heat oil, crackle cumin seeds, sauté onion paste and tomato puree until thick.", "Add reserved lauki juice and spices; bring gravy to a simmer.", "Add koftas, simmer for 3 minutes, and serve with steamed basmati rice."],
    ["Squeezing lauki completely prevents koftas from becoming soggy.", "Using reserved lauki juice in the gravy retains maximum micronutrients."],
    []
  ),
  helper(
    "Chana Masala with Jeera Pulao",
    "Punjabi style white chickpeas simmered with roasted pomegranate seeds, dry mango powder, and spices with cumin pulao.",
    "Vegetarian", 15, 25, 430, 16.0, 72.0, 9.0, 11.5,
    [
      { name: "Chickpeas (Kabuli Chana)", quantity: "1", unit: "cup" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Tomato Puree", quantity: "0.75", unit: "cup" },
      { name: "Anardana (Pomegranate Seeds)", quantity: "1", unit: "tsp" },
      { name: "Amchur Powder", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Pressure cook soaked chickpeas with tea bag and black cardamom for dark color and tenderness.", "Heat oil, sauté finely chopped onions until deep dark brown.", "Add ginger-garlic paste, tomato puree, anardana powder, amchur, and chana masala.", "Cook until oil separates, then add boiled chickpeas with cooking liquor.", "Simmer on low heat for 15 minutes, mashing a spoonful of chickpeas.", "Serve alongside cumin-scented jeera pulao."],
    ["Adding a tea bag during boiling lends signature authentic dark color.", "Pounded anardana provides traditional tangy depth."],
    []
  ),
  helper(
    "Paneer Lababdar with Whole Wheat Kulcha",
    "Rich gravy combining shredded and cubed paneer in a luscious onion-tomato and melon seed gravy with whole wheat kulchas.",
    "Vegetarian", 20, 25, 480, 22.0, 48.0, 22.0, 5.5,
    [
      { name: "Paneer", quantity: "160", unit: "g" },
      { name: "Tomato Puree", quantity: "1", unit: "cup" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Cashews", quantity: "8", unit: "pieces" },
      { name: "Kasuri Methi", quantity: "1", unit: "tsp" },
      { name: "Butter", quantity: "1", unit: "tbsp" }
    ],
    ["Cut 100g paneer into cubes and grate remaining 60g paneer finely.", "Blend boiled onions, soaked cashews, and melon seeds into a smooth gravy base.", "Heat butter, sauté ginger juliennes, tomato puree, and the cashew base until glossy.", "Add Kashmiri chili, garam masala, salt, and half cup warm water.", "Fold in grated paneer to enrich the gravy, then gently add paneer cubes.", "Simmer for 3 minutes and serve with whole wheat kulchas."],
    ["Grated paneer dissolves into gravy, creating a signature rich mouthfeel.", "Simmer on low heat to maintain silky sauce consistency."],
    ["Dairy", "Nuts", "Gluten-containing foods"]
  ),
  helper(
    "Vegetable Tehri with Cucumber Salad",
    "Fragrant Awadhi one-pot yellow rice cooked with potatoes, cauliflower, carrots, whole spices, and cooling cucumber.",
    "Vegetarian", 15, 20, 390, 9.5, 68.0, 8.5, 6.5,
    [
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Potato", quantity: "1", unit: "piece" },
      { name: "Cauliflower", quantity: "1", unit: "cup" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Mustard Oil", quantity: "1", unit: "tbsp" },
      { name: "Cucumber", quantity: "1", unit: "piece" }
    ],
    ["Heat mustard oil to smoking point; temper cumin seeds, bay leaf, cloves, and cardamom.", "Add sliced onions and ginger-garlic paste; sauté until light brown.", "Add potato cubes, cauliflower florets, turmeric, and coriander powder; fry for 3 minutes.", "Stir in washed basmati rice, green peas, salt, and 2 cups water.", "Cover with a tight lid and cook on low heat for 15 minutes until rice is fluffy.", "Rest 5 minutes, fluff gently, and serve with sliced cucumber salad."],
    ["Mustard oil gives authentic Uttar Pradesh tehri flavor.", "Cut vegetables slightly large so they don't break during dum cooking."],
    []
  ),
  helper(
    "Methi Paneer with Bajra Roti",
    "Fresh fenugreek leaves and soft paneer cubes cooked in a spiced cumin-garlic gravy paired with rustic pearl millet rotis.",
    "Vegetarian", 15, 20, 410, 19.0, 46.0, 16.5, 7.5,
    [
      { name: "Paneer", quantity: "140", unit: "g" },
      { name: "Fresh Methi Leaves", quantity: "1.5", unit: "cups" },
      { name: "Bajra Flour", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Garlic", quantity: "6", unit: "cloves" },
      { name: "Ghee", quantity: "1", unit: "tbsp" }
    ],
    ["Wash methi leaves, sprinkle salt, rest 5 minutes, and squeeze out excess moisture.", "Heat ghee, sauté chopped garlic and onions until fragrant and golden.", "Add finely chopped methi leaves and sauté for 4 minutes until wilted.", "Add tomato puree, turmeric, coriander powder, and cumin powder; simmer 5 minutes.", "Fold in soft paneer cubes and a splash of milk; simmer 3 minutes.", "Serve alongside hot bajra rotis with a dab of ghee."],
    ["Garlic perfectly complements the slight bitterness of methi leaves.", "Bajra rotis provide iron, fiber, and complex carbohydrates."],
    ["Dairy"]
  ),
  helper(
    "Kadhai Mushroom with Phulka",
    "Button mushrooms and bell peppers cooked in a semi-dry, zesty gravy seasoned with freshly ground kadhai masala and phulkas.",
    "Vegetarian", 15, 18, 350, 11.5, 52.0, 10.5, 7.0,
    [
      { name: "Mushroom", quantity: "1.5", unit: "cups" },
      { name: "Capsicum (Bell Pepper)", quantity: "1", unit: "piece" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Tomato Puree", quantity: "0.5", unit: "cup" },
      { name: "Coriander Seeds", quantity: "1", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Coarsely pound dry roasted coriander seeds, black peppercorns, and red chilies.", "Heat oil in a kadhai, toss diced capsicum and onion petals on high heat for 2 minutes; remove.", "In same oil, sauté ginger-garlic paste and tomato puree with kadhai masala.", "Add quartered mushrooms and cook on high flame for 4 minutes.", "Fold in sautéed capsicum and onions; toss for 2 minutes until glossy.", "Serve immediately with hot whole wheat phulkas."],
    ["High heat cooking keeps mushrooms from becoming watery.", "Pounded kadhai spices give robust rustic flavor."],
    ["Gluten-containing foods"]
  ),

  // 2. Vegan
  helper(
    "Tofu Tikka Masala with Brown Rice",
    "Crisp-edged baked tofu cubes folded into a rich tomato, ginger, and coconut cream gravy served over brown rice.",
    "Vegan", 20, 20, 420, 20.0, 54.0, 14.0, 7.0,
    [
      { name: "Tofu", quantity: "160", unit: "g" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Tomato Puree", quantity: "1", unit: "cup" },
      { name: "Coconut Milk", quantity: "0.5", unit: "cup" },
      { name: "Garam Masala", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Press tofu, cut into cubes, and toss with turmeric, chili powder, and salt.", "Bake or pan-sear tofu cubes until all sides are golden and crisp.", "Heat oil, sauté finely chopped onions and ginger-garlic paste until brown.", "Add tomato puree, cumin, coriander, and garam masala; simmer for 6 minutes.", "Stir in coconut milk and crispy tofu cubes, simmering for 3 minutes.", "Serve over warm steamed brown rice garnished with cilantro."],
    ["Baking tofu before simmering gives chewy bite that mimics paneer.", "Coconut milk adds creaminess while keeping it completely plant-based."],
    ["Soy"]
  ),
  helper(
    "Lentil Sweet Potato Curry Bowl",
    "Brown lentils and tender cubed sweet potatoes slow-simmered with coconut milk, ginger, and turmeric over fluffy quinoa.",
    "Vegan", 15, 25, 390, 14.5, 64.0, 8.5, 10.0,
    [
      { name: "Brown Lentils", quantity: "0.75", unit: "cup" },
      { name: "Sweet Potato", quantity: "1", unit: "cup" },
      { name: "Quinoa", quantity: "0.75", unit: "cup" },
      { name: "Coconut Milk", quantity: "0.5", unit: "cup" },
      { name: "Ginger", quantity: "1", unit: "inch" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Rinse lentils; peel and dice sweet potato into half-inch cubes.", "Heat oil, sauté minced ginger, garlic, and onions until translucent.", "Add sweet potato cubes, brown lentils, turmeric, cumin, and 2 cups water.", "Simmer covered for 20 minutes until lentils and sweet potatoes are tender.", "Stir in coconut milk, spinach leaves, and sea salt, simmering for 3 minutes.", "Serve warm over cooked fluffy quinoa."],
    ["Cut sweet potatoes into uniform cubes so they cook at the same rate as lentils.", "Brown lentils hold their shape beautifully during simmering."],
    []
  ),
  helper(
    "Roasted Pumpkin Coconut Curry with Quinoa",
    "Caramelized yellow pumpkin chunks simmered in a spiced coconut-tamarind gravy served with fluffy quinoa.",
    "Vegan", 15, 25, 370, 9.5, 60.0, 11.0, 7.5,
    [
      { name: "Yellow Pumpkin", quantity: "2", unit: "cups" },
      { name: "Quinoa", quantity: "0.75", unit: "cup" },
      { name: "Coconut Milk", quantity: "0.75", unit: "cup" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Curry Leaves", quantity: "8", unit: "pieces" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Toss diced pumpkin with coconut oil, salt, and roast in oven or pan until golden edges form.", "Heat oil in pot, crackle mustard seeds, curry leaves, and green chilies.", "Add chopped shallots, coriander powder, turmeric, and fenugreek powder.", "Pour in coconut milk and half cup water; bring to a gentle simmer.", "Add roasted pumpkin chunks and simmer for 5 minutes until soft.", "Serve hot alongside steamed quinoa."],
    ["Roasting pumpkin before adding to curry concentrates natural sweet flavors.", "Simmer on low heat to maintain velvety texture."],
    []
  ),
  helper(
    "Vegetable Thai Red Curry with Brown Rice",
    "Red curry paste simmered with coconut milk, baby corn, bamboo shoots, bell peppers, and Thai basil over brown rice.",
    "Vegan", 15, 18, 410, 9.0, 58.0, 17.0, 6.5,
    [
      { name: "Coconut Milk", quantity: "1", unit: "cup" },
      { name: "Mixed Vegetables (Bell Pepper, Baby Corn, Zucchini)", quantity: "2", unit: "cups" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Soy Sauce", quantity: "1", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Heat oil in a wok, add Thai red curry paste and fry for 1 minute until fragrant.", "Add thick coconut milk and stir until red oil droplets appear on surface.", "Add sliced vegetables and simmer for 6 minutes until tender-crisp.", "Season with soy sauce, coconut sugar, and salt.", "Stir in torn fresh Thai basil leaves and remove from heat.", "Serve over warm steamed brown rice."],
    ["Fry curry paste until aromatic to unlock fragrant essential oils.", "Do not overcook vegetables; maintain pleasing crispness."],
    []
  ),
  helper(
    "Chickpea Butternut Squash Stew",
    "Slow-cooked chickpeas, sweet butternut squash cubes, tomatoes, and warm Moroccan spices garnished with cilantro.",
    "Vegan", 15, 25, 380, 13.5, 65.0, 7.5, 10.5,
    [
      { name: "Chickpeas (Kabuli Chana)", quantity: "1", unit: "cup" },
      { name: "Butternut Squash", quantity: "1.5", unit: "cups" },
      { name: "Tomato", quantity: "1.5", unit: "pieces" },
      { name: "Cinnamon", quantity: "0.5", unit: "tsp" },
      { name: "Cumin Powder", quantity: "1", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Peel and cube butternut squash.", "Heat olive oil, sauté diced onions, garlic, cinnamon, cumin, and smoked paprika.", "Add chopped tomatoes, boiled chickpeas, diced squash, and 1.5 cups vegetable broth.", "Bring to a boil, then lower heat, cover, and simmer for 20 minutes until squash is tender.", "Season with salt, lemon juice, and freshly chopped cilantro.", "Serve warm with whole grain couscous or brown rice."],
    ["Butternut squash lends natural thickness and sweet contrast to earthy chickpeas.", "Cinnamon and cumin give aromatic Mediterranean warmth."],
    []
  ),
  helper(
    "Soya Keema Curry with Whole Wheat Roti",
    "Finely minced textured vegetable protein sautéed with onions, green chilies, tomatoes, and spices with soft rotis.",
    "Vegan", 15, 20, 370, 24.0, 48.0, 7.5, 8.5,
    [
      { name: "Soya Granules (Keema)", quantity: "1", unit: "cup" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Tomato Puree", quantity: "0.5", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Soak soya granules in hot water for 10 minutes; drain and squeeze dry in a fine strainer.", "Heat oil, crackle cumin seeds, and sauté finely chopped onions until dark golden.", "Add ginger-garlic paste, tomato puree, turmeric, chili powder, and coriander powder.", "Cook until oil separates, then add squeezed soya granules and green peas.", "Sauté for 5 minutes, add half cup water, cover and simmer for 8 minutes.", "Garnish with fresh cilantro and serve with whole wheat rotis."],
    ["Squeeze soya granules thoroughly through a fine mesh sieve to eliminate excess water.", "Soya keema provides remarkable protein density for plant-based diets."],
    ["Soy", "Gluten-containing foods"]
  ),
  helper(
    "Black Bean Sweet Potato Chili",
    "Thick, smoky vegan chili with hearty black beans, roasted sweet potatoes, fire-roasted tomatoes, and cumin.",
    "Vegan", 15, 25, 380, 13.0, 68.0, 6.0, 12.0,
    [
      { name: "Black Beans", quantity: "1", unit: "cup" },
      { name: "Sweet Potato", quantity: "1", unit: "cup" },
      { name: "Tomato", quantity: "2", unit: "pieces" },
      { name: "Capsicum (Bell Pepper)", quantity: "1", unit: "piece" },
      { name: "Chili Powder", quantity: "1", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Dice sweet potatoes and bell peppers into bite-sized cubes.", "Heat olive oil in a deep pot, sauté diced onions, garlic, and bell peppers.", "Add chili powder, cumin, oregano, and diced tomatoes, cooking until soft.", "Add sweet potato cubes, cooked black beans, and 1.5 cups vegetable broth.", "Simmer on medium-low heat for 20 minutes until sweet potatoes are tender and chili thickens.", "Serve warm with sliced green onions and a squeeze of lime."],
    ["Simmering uncovered in the last 5 minutes creates rich chili body.", "Sweet potato balances the smoky chili spices."],
    []
  ),
  helper(
    "Stir-Fried Tofu and Green Beans with Brown Rice",
    "Crisp string beans and cubed tofu flash-fried with minced garlic, ginger, and toasted sesame oil over brown rice.",
    "Vegan", 12, 15, 360, 18.0, 50.0, 10.5, 6.5,
    [
      { name: "Tofu", quantity: "150", unit: "g" },
      { name: "French Beans", quantity: "1.5", unit: "cups" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Garlic", quantity: "4", unit: "cloves" },
      { name: "Soy Sauce", quantity: "1", unit: "tbsp" },
      { name: "Sesame Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Cut tofu into cubes and press with paper towels.", "Pan-fry tofu in sesame oil until golden on all sides; remove.", "Add French beans to the wok and stir-fry on high heat until blistered.", "Add minced garlic and ginger, tossing for 30 seconds.", "Return tofu to wok, drizzle soy sauce, rice vinegar, and red pepper flakes.", "Toss briskly for 1 minute and serve over warm brown rice."],
    ["Blistering beans on high heat gives charred, wok-style flavor.", "Keep tofu cubes uniform for even browning."],
    ["Soy"]
  ),
  helper(
    "Coconut Spinach Lentil Dal with Red Rice",
    "Creamy yellow lentils and wilted spinach infused with coconut milk and tempered with mustard seeds over red rice.",
    "Vegan", 15, 20, 390, 15.0, 64.0, 9.5, 9.0,
    [
      { name: "Yellow Moong Dal", quantity: "0.75", unit: "cup" },
      { name: "Spinach", quantity: "2", unit: "cups" },
      { name: "Coconut Milk", quantity: "0.5", unit: "cup" },
      { name: "Red Rice", quantity: "1", unit: "cup" },
      { name: "Mustard Seeds", quantity: "0.5", unit: "tsp" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Cook yellow moong dal with turmeric and salt until soft and creamy.", "Heat coconut oil, add mustard seeds, cumin, and dry red chilies.", "Add chopped onions and sauté until translucent.", "Add washed chopped spinach leaves, sautéing 2 minutes until wilted.", "Pour in cooked dal, coconut milk, and simmer on low for 5 minutes.", "Serve alongside steamed Kerala red rice."],
    ["Moong dal cooks quickly and provides easily digestible protein.", "Coconut milk mellows earthy spinach flavor."],
    []
  ),
  helper(
    "Mediterranean Roasted Vegetable Quinoa Skillet",
    "Zucchini, eggplant, bell peppers, and cherry tomatoes roasted with rosemary and tossed with protein-rich quinoa.",
    "Vegan", 15, 20, 350, 11.0, 56.0, 10.0, 7.5,
    [
      { name: "Quinoa", quantity: "0.75", unit: "cup" },
      { name: "Zucchini", quantity: "1", unit: "cup" },
      { name: "Eggplant", quantity: "1", unit: "cup" },
      { name: "Cherry Tomatoes", quantity: "0.75", unit: "cup" },
      { name: "Garlic", quantity: "4", unit: "cloves" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Cook quinoa in salted water, drain, and set aside.", "Chop zucchini and eggplant into bite-sized chunks.", "Heat olive oil in a wide skillet, sauté vegetables and whole garlic cloves on high heat.", "Add cherry tomatoes and dried oregano; cook until tomatoes burst and caramelize.", "Toss in cooked quinoa, lemon juice, and chopped basil.", "Season with black pepper and sea salt, serving warm."],
    ["Let tomatoes blister and burst to create natural sweet pan sauce.", "High heat prevents eggplant from absorbing too much oil."],
    []
  ),
  helper(
    "Broccoli Tofu Curry with Jasmine Rice",
    "Tender broccoli florets and golden tofu cubes simmered in a creamy yellow coconut curry over fragrant jasmine rice.",
    "Vegan", 15, 18, 410, 18.5, 54.0, 14.5, 6.5,
    [
      { name: "Tofu", quantity: "150", unit: "g" },
      { name: "Broccoli", quantity: "1.5", unit: "cups" },
      { name: "Coconut Milk", quantity: "0.75", unit: "cup" },
      { name: "Jasmine Rice", quantity: "1", unit: "cup" },
      { name: "Turmeric Powder", quantity: "0.5", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Cube tofu and pan-sear in oil until crisp.", "Steam broccoli florets for 2 minutes so they stay bright green.", "In a saucepan, sauté minced ginger, lemongrass, and shallots until fragrant.", "Add turmeric, cumin, coriander powder, and coconut milk; simmer 5 minutes.", "Add seared tofu and broccoli florets, cooking gently for 3 minutes.", "Serve alongside hot steamed jasmine rice."],
    ["Pre-steaming broccoli preserves bright color and delicate crunch.", "Yellow coconut curry is naturally soothing and mild."],
    ["Soy"]
  ),
  helper(
    "Mushroom Walnut Bolognese with Whole Wheat Pasta",
    "Finely minced mushrooms and toasted walnuts slow-simmered in rich marinara sauce tossed with whole wheat pasta.",
    "Vegan", 15, 20, 420, 14.0, 58.0, 16.0, 8.5,
    [
      { name: "Mushroom", quantity: "2", unit: "cups" },
      { name: "Walnuts", quantity: "0.5", unit: "cup" },
      { name: "Whole Wheat Pasta", quantity: "1.5", unit: "cups" },
      { name: "Tomato Puree", quantity: "1", unit: "cup" },
      { name: "Garlic", quantity: "4", unit: "cloves" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Pulse mushrooms and walnuts in a food processor until finely minced.", "Boil pasta in salted water until al dente; reserve half cup water.", "Heat olive oil, sauté garlic and onion, then add minced mushroom-walnut mixture.", "Cook on medium heat until mushrooms release water and brown.", "Pour in tomato puree, oregano, basil, and simmer for 12 minutes.", "Toss pasta with sauce and reserved pasta water, serving warm."],
    ["Walnuts provide satisfying meat-like texture and heart-healthy omega-3s.", "Finely mincing mushrooms allows them to brown deeply."],
    ["Nuts", "Gluten-containing foods"]
  ),
  helper(
    "Vegetable Dhansak with Brown Rice",
    "Traditional Parsi slow-cooked medley of mixed lentils, pumpkin, eggplant, and fenugreek leaves with brown rice.",
    "Vegan", 20, 30, 410, 16.5, 68.0, 7.5, 11.0,
    [
      { name: "Toor Dal", quantity: "0.5", unit: "cup" },
      { name: "Red Masoor Dal", quantity: "0.5", unit: "cup" },
      { name: "Yellow Pumpkin", quantity: "1", unit: "cup" },
      { name: "Eggplant", quantity: "0.5", unit: "cup" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Pressure cook toor dal, masoor dal, pumpkin, eggplant, and methi leaves until soft.", "Mash the cooked dal and vegetable mixture with a wooden masher.", "Heat oil, sauté finely chopped onions until dark brown.", "Add ginger-garlic paste, dhansak masala, and chopped tomatoes, cooking until oil releases.", "Pour in the mashed dal and vegetable puree, simmering on low heat for 15 minutes.", "Serve alongside caramelized onion brown rice."],
    ["Slow simmering marries the flavors of lentils and vegetables seamlessly.", "Dhansak masala provides warm cinnamon and clove undertones."],
    []
  ),
  helper(
    "Smoky Tempeh Grain Bowl with Steamed Greens",
    "Marinated smoked tempeh triangles served over farro, steamed bok choy, edamame, and sesame-ginger glaze.",
    "Vegan", 15, 15, 410, 22.0, 52.0, 13.5, 8.0,
    [
      { name: "Tempeh", quantity: "150", unit: "g" },
      { name: "Farro / Grain", quantity: "0.75", unit: "cup" },
      { name: "Bok Choy", quantity: "1", unit: "cup" },
      { name: "Edamame", quantity: "0.5", unit: "cup" },
      { name: "Soy Sauce", quantity: "1", unit: "tbsp" },
      { name: "Sesame Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Steam tempeh slices for 5 minutes, then marinate in soy sauce, smoked paprika, and maple syrup.", "Pan-sear tempeh in sesame oil for 3 minutes per side until charred and crisp.", "Cook grain in salted water until chewy and tender.", "Steam bok choy and edamame for 3 minutes.", "Assemble bowl with grain base, steamed greens, edamame, and smoky tempeh.", "Drizzle with sesame ginger dressing and serve."],
    ["Steaming tempeh before marinating removes any bitterness and opens pores.", "Tempeh provides fermented, gut-friendly complete protein."],
    ["Soy"]
  ),
  helper(
    "Sweet Potato Chickpea Spinach Bake",
    "Tender sweet potato cubes, spiced chickpeas, and wilted spinach baked in a light turmeric coconut milk broth.",
    "Vegan", 15, 25, 380, 12.5, 62.0, 10.0, 9.5,
    [
      { name: "Sweet Potato", quantity: "1.5", unit: "cups" },
      { name: "Chickpeas (Kabuli Chana)", quantity: "1", unit: "cup" },
      { name: "Spinach", quantity: "2", unit: "cups" },
      { name: "Coconut Milk", quantity: "0.5", unit: "cup" },
      { name: "Curry Powder", quantity: "1", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Parboil sweet potato cubes until just tender.", "In a large bowl, toss sweet potatoes, chickpeas, and washed spinach with curry powder and salt.", "Transfer mixture to an oven-safe baking dish.", "Pour coconut milk and half cup vegetable broth over the vegetables.", "Bake at 190°C for 20 minutes until top is lightly caramelized and sauce bubbles.", "Rest 5 minutes and serve warm."],
    ["Baking brings out natural sweet potato caramelization.", "Coconut milk reduces into a velvety sauce in the oven."],
    []
  ),

  // 3. Eggetarian
  helper(
    "Egg Shakshuka with Multigrain Toast",
    "Eggs gently poached in a simmering, spiced bell pepper, tomato, and cumin sauce served with crispy multigrain toast.",
    "Eggetarian", 12, 15, 370, 18.0, 36.0, 16.5, 6.0,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Tomato Puree", quantity: "1", unit: "cup" },
      { name: "Capsicum (Bell Pepper)", quantity: "1", unit: "piece" },
      { name: "Multigrain Bread", quantity: "2", unit: "slices" },
      { name: "Cumin Powder", quantity: "1", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Heat olive oil in a skillet, sauté diced onions, bell peppers, and garlic until soft.", "Add tomato puree, cumin, smoked paprika, chili flakes, and salt; simmer 8 minutes.", "Make two small wells in the thick sauce with the back of a spoon.", "Crack eggs directly into each well.", "Cover pan with lid and cook on low heat for 5-6 minutes until egg whites set and yolks remain runny.", "Garnish with fresh parsley and serve with warm multigrain toast."],
    ["Cook covered on gentle heat so egg whites cook evenly while yolks stay jammy.", "Multigrain toast is perfect for scooping up the spiced sauce and yolk."],
    ["Eggs", "Gluten-containing foods"]
  ),
  helper(
    "Kerala Style Egg Roast with Appam",
    "Hard-boiled eggs coated in a deeply caramelized onion, tomato, and black pepper masala served with soft fermented appams.",
    "Eggetarian", 15, 20, 390, 16.5, 48.0, 14.5, 5.0,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Appam Batter", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "2", unit: "pieces" },
      { name: "Tomato", quantity: "1", unit: "piece" },
      { name: "Black Pepper", quantity: "1", unit: "tsp" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Hard boil eggs, peel, and make light slits around whites.", "Heat coconut oil, sauté thinly sliced onions with curry leaves and salt on medium-low until dark brown.", "Add ginger-garlic paste, sliced green chilies, tomato, coriander, turmeric, and pepper.", "Cook masala until tomatoes dissolve into a thick luscious paste.", "Add quarter cup water and nestle the eggs into the masala.", "Roast for 5 minutes until sauce clings to eggs, serving with fresh appams."],
    ["Slowly browning the onions is the secret to an authentic Kerala egg roast.", "Slitting eggs allows the onion masala to season the whites."],
    ["Eggs"]
  ),
  helper(
    "Baked Egg and Spinach Florentine",
    "Nutritious baked egg casserole with tender sautéed spinach, a hint of garlic, and a light sprinkling of parmesan.",
    "Eggetarian", 12, 18, 320, 19.0, 12.0, 21.0, 4.0,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Spinach", quantity: "3", unit: "cups" },
      { name: "Garlic", quantity: "3", unit: "cloves" },
      { name: "Milk", quantity: "2", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" }
    ],
    ["Sauté minced garlic in olive oil, add washed spinach and cook 2 minutes until wilted.", "Season spinach with nutmeg, salt, and black pepper; transfer to two ramekins.", "Make a small depression in the spinach bed.", "Crack an egg into each ramekin and spoon a tablespoon of milk around the edges.", "Bake at 190°C for 12-14 minutes until whites are completely set.", "Serve warm with whole-wheat toast."],
    ["Spoon milk around the egg to keep the whites tender during baking.", "Nutmeg pairs exceptionally well with spinach."],
    ["Eggs", "Dairy"]
  ),
  helper(
    "Spicy Egg Masala Rice Bowl",
    "Golden pan-seared boiled eggs tossed in a fiery homestyle masala over steaming cumin-scented brown basmati rice.",
    "Eggetarian", 15, 18, 410, 17.5, 56.0, 13.0, 5.0,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "1", unit: "piece" },
      { name: "Tomato Puree", quantity: "0.5", unit: "cup" },
      { name: "Garam Masala", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Boil eggs, peel, and fry in a teaspoon of oil with turmeric and chili powder until blistered.", "In same pan, sauté chopped onions until brown, add ginger-garlic paste.", "Add tomato puree, cumin powder, coriander powder, and garam masala.", "Simmer sauce with a splash of water for 6 minutes until oil surfaces.", "Add eggs, spooning sauce all over to coat.", "Serve hot over a bowl of steamed brown basmati rice."],
    ["Blistering egg whites creates appetizing texture that catches thick gravy.", "Brown basmati rice adds complex carbs and nutty depth."],
    ["Eggs"]
  ),
  helper(
    "Egg Drop Vegetable Noodle Soup",
    "Comforting light broth with whole wheat noodles, shredded vegetables, ginger, and silky ribbons of beaten egg.",
    "Eggetarian", 10, 15, 340, 15.0, 52.0, 7.5, 5.5,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Whole Wheat Noodles", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Cabbage", quantity: "0.5", unit: "cup" },
      { name: "Soy Sauce", quantity: "1", unit: "tbsp" },
      { name: "Sesame Oil", quantity: "1", unit: "tsp" }
    ],
    ["Bring vegetable broth to a gentle simmer with ginger, garlic, and soy sauce.", "Add julienned carrots, cabbage, and whole wheat noodles; cook 5 minutes until noodles are tender.", "Beat eggs thoroughly with a drop of sesame oil in a small bowl.", "Stir the simmering broth in a circular whirlpool motion.", "Slowly drizzle beaten eggs into the vortex in a thin stream to form delicate egg ribbons.", "Turn off heat, garnish with spring onion greens, and serve piping hot."],
    ["Stir broth continuously while drizzling egg to produce fine, silky ribbons.", "Do not boil violently after adding egg ribbons."],
    ["Eggs", "Soy", "Gluten-containing foods"]
  ),
  helper(
    "Stuffed Omelette Roll with Veggies",
    "Fluffy two-egg omelette wrapped around sautéed mushrooms, bell peppers, and spinach served with green salad.",
    "Eggetarian", 10, 12, 310, 18.0, 14.0, 19.0, 4.0,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Mushroom", quantity: "0.5", unit: "cup" },
      { name: "Spinach", quantity: "1", unit: "cup" },
      { name: "Capsicum (Bell Pepper)", quantity: "0.5", unit: "cup" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" },
      { name: "Black Pepper", quantity: "0.5", unit: "tsp" }
    ],
    ["Sauté sliced mushrooms, bell peppers, and spinach in half the oil for 3 minutes; set aside.", "Whisk eggs with sea salt and black pepper until frothy.", "Heat remaining oil in a wide non-stick skillet on medium heat; pour eggs.", "Swirl pan so eggs cover base evenly; cook until bottom is set and top is creamy.", "Spread sautéed vegetable filling across one half of the omelette.", "Gently roll or fold the omelette over filling and slide onto plate; serve warm."],
    ["Frothing eggs introduces air for a light, fluffy omelette.", "Cook vegetables first so they don't release moisture inside the omelette."],
    ["Eggs"]
  ),
  helper(
    "Egg Fried Brown Rice with Spring Onions",
    "Fragrant wok-tossed brown rice with scrambled egg curds, crunchy sweet carrots, peas, and green scallions.",
    "Eggetarian", 12, 12, 380, 16.5, 54.0, 11.0, 6.0,
    [
      { name: "Egg", quantity: "2", unit: "pieces" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "0.5", unit: "cup" },
      { name: "Green Peas", quantity: "0.5", unit: "cup" },
      { name: "Soy Sauce", quantity: "1", unit: "tbsp" },
      { name: "Sesame Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Heat half the sesame oil in a wok, scramble eggs softly, and remove.", "Add remaining oil, sauté minced garlic, diced carrots, and peas on high flame.", "Toss cold cooked brown rice into wok, breaking any clumps.", "Drizzle soy sauce, rice vinegar, and a pinch of white pepper.", "Return scrambled eggs to wok and toss briskly on high flame for 2 minutes.", "Garnish with finely sliced spring onion greens and serve hot."],
    ["Chilled day-old brown rice prevents fried rice from turning mushy.", "High heat stir-frying imparts irresistible smoky aroma."],
    ["Eggs", "Soy"]
  ),

  // 4. Non-Vegetarian
  helper(
    "Herb Baked Chicken Breast with Steamed Veggies",
    "Juicy baked chicken breast seasoned with oregano, garlic, and olive oil served with steamed carrots and broccoli.",
    "Non-Vegetarian", 12, 20, 370, 36.0, 16.0, 17.0, 5.0,
    [
      { name: "Chicken Breast", quantity: "200", unit: "g" },
      { name: "Broccoli", quantity: "1", unit: "cup" },
      { name: "Carrot", quantity: "1", unit: "cup" },
      { name: "Garlic", quantity: "4", unit: "cloves" },
      { name: "Oregano", quantity: "1", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Rub chicken breast with olive oil, minced garlic, dried oregano, sea salt, and black pepper.", "Place chicken in a baking dish and bake at 200°C for 18-20 minutes until cooked through.", "Let chicken rest on a cutting board for 5 minutes before slicing.", "Steam broccoli florets and carrot batons until crisp-tender.", "Arrange sliced chicken breast alongside steamed vegetables.", "Drizzle remaining roasting juices over the plate and serve."],
    ["Resting chicken for 5 minutes allows moisture to redistribute throughout.", "Bake at high temperature for a juicy interior."],
    []
  ),
  helper(
    "Murgh Makhani with Whole Wheat Garlic Roti",
    "Tender grilled chicken pieces simmered in a mildly spiced, velvety tomato-butter gravy with whole wheat garlic rotis.",
    "Non-Vegetarian", 20, 25, 490, 34.0, 46.0, 20.0, 5.5,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Tomato Puree", quantity: "1", unit: "cup" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Butter", quantity: "1", unit: "tbsp" },
      { name: "Cashews", quantity: "8", unit: "pieces" },
      { name: "Kasuri Methi", quantity: "1", unit: "tsp" }
    ],
    ["Marinate chicken cubes with yogurt, Kashmiri chili, ginger-garlic, and grill until charred.", "Simmer tomato puree, soaked cashew paste, and butter into a silky gravy.", "Add garam masala, a pinch of honey, and salt; cook for 10 minutes until oil separates.", "Slide grilled chicken pieces into simmering gravy.", "Crush kasuri methi between palms and sprinkle into curry.", "Simmer for 4 minutes and serve alongside hot whole-wheat garlic rotis."],
    ["Charring chicken first gives authentic tandoori flavor in every bite.", "Cashew paste provides body without needing excessive heavy cream."],
    ["Dairy", "Nuts", "Gluten-containing foods"]
  ),
  helper(
    "Chicken Rogan Josh with Basmati Rice",
    "Traditional Kashmiri aromatic braised chicken cooked with Kashmiri red chilies, fennel, and dry ginger with basmati rice.",
    "Non-Vegetarian", 20, 30, 460, 33.0, 52.0, 15.0, 5.0,
    [
      { name: "Chicken (Skinless Pieces)", quantity: "200", unit: "g" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Fennel Powder", quantity: "1", unit: "tbsp" },
      { name: "Dry Ginger Powder", quantity: "1", unit: "tsp" },
      { name: "Mustard Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Heat mustard oil to smoking point; cool slightly, add whole black cardamom, cinnamon, and cloves.", "Add chicken pieces and sear on high heat until lightly browned.", "Whisk curd with fennel powder, dry ginger powder, Kashmiri chili powder, and salt.", "Lower heat, pour whisked curd mixture into pot, stirring vigorously to prevent curdling.", "Add 1 cup water, cover tightly, and simmer on low flame for 20 minutes until chicken is tender.", "Serve with fragrant steamed basmati rice."],
    ["Stir yogurt continuously upon adding until the sauce emulsifies.", "Kashmiri chili delivers vibrant red color without blistering heat."],
    ["Dairy"]
  ),
  helper(
    "Grilled Salmon Fillet with Asparagus",
    "Pan-grilled salmon fillet seasoned with lemon, dill, and garlic served with crisp-tender sautéed asparagus spears.",
    "Non-Vegetarian", 10, 12, 390, 32.0, 12.0, 22.0, 4.0,
    [
      { name: "Salmon Fillet", quantity: "180", unit: "g" },
      { name: "Asparagus", quantity: "1.5", unit: "cups" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Garlic", quantity: "3", unit: "cloves" },
      { name: "Dill Leaves", quantity: "1", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Season salmon fillet with sea salt, black pepper, minced garlic, and fresh dill.", "Heat olive oil in a non-stick skillet on medium-high heat.", "Place salmon skin-side down; cook for 4-5 minutes until skin is crisp and flesh turns opaque halfway.", "Flip gently and cook for 2-3 minutes on other side until cooked through; remove.", "In same skillet, toss trimmed asparagus spears with lemon juice for 3 minutes.", "Serve salmon fillet over tender asparagus spears with a lemon wedge."],
    ["Cook skin-side down first for extra-crispy skin.", "Do not overcook salmon; a slightly translucent center keeps it succulent."],
    ["Fish"]
  ),
  helper(
    "Chicken Saagwala with Whole Wheat Roti",
    "Tender chicken pieces simmered in a spiced garlicky spinach gravy served with warm whole wheat rotis.",
    "Non-Vegetarian", 15, 25, 430, 35.0, 44.0, 14.5, 6.5,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Spinach", quantity: "3", unit: "cups" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Garlic", quantity: "8", unit: "cloves" },
      { name: "Garam Masala", quantity: "1", unit: "tsp" },
      { name: "Ghee", quantity: "1", unit: "tbsp" }
    ],
    ["Blanch spinach leaves for 2 minutes, shock in ice water, and puree coarsely.", "Heat ghee, sauté plenty of minced garlic until light golden, then add chopped onions.", "Add chicken cubes and sear on high heat until sealed and white.", "Add turmeric, coriander, chili powder, and tomato puree; cook for 5 minutes.", "Stir in spinach puree and half cup water; cover and simmer for 12 minutes until chicken is tender.", "Garnish with garam masala and serve with whole wheat rotis."],
    ["Coarsely pureed spinach gives pleasant rustic texture.", "Garlic tempering balances earthy spinach notes."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Fish Tikka Masala with Jeera Brown Rice",
    "Oven-roasted spiced fish cubes simmered in a tangy onion-tomato masala served over cumin brown rice.",
    "Non-Vegetarian", 15, 20, 420, 29.0, 52.0, 11.0, 5.5,
    [
      { name: "Fish Fillet (Firm White Fish)", quantity: "200", unit: "g" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Tomato Puree", quantity: "0.75", unit: "cup" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Cumin Seeds", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Marinate fish cubes with curd, carom seeds, ginger-garlic, turmeric, and chili for 15 minutes.", "Bake fish at 200°C for 10 minutes until edges are golden.", "Heat oil in a pan, sauté chopped onions until brown, then add tomato puree and spices.", "Simmer gravy until oil separates, then gently add baked fish cubes.", "Simmer for 3 minutes without vigorous stirring.", "Serve hot over cumin-tempered brown rice."],
    ["Use firm white fish like seer fish or cod so cubes stay intact.", "Baking fish prior to adding to gravy seals in moisture."],
    ["Fish", "Dairy"]
  ),
  helper(
    "Chicken Sukka with Neer Dosa",
    "Mangalorean coastal chicken dish dry-roasted with freshly grated coconut, black pepper, and delicate lacy neer dosas.",
    "Non-Vegetarian", 15, 25, 450, 32.0, 50.0, 15.5, 5.0,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Fresh Grated Coconut", quantity: "0.5", unit: "cup" },
      { name: "Rice Flour", quantity: "1", unit: "cup" },
      { name: "Black Pepper", quantity: "1", unit: "tsp" },
      { name: "Curry Leaves", quantity: "10", unit: "pieces" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Dry roast whole coriander, cumin, fennel, and peppercorns; blend into sukka spice powder.", "Heat coconut oil, crackle curry leaves, sauté sliced onions and ginger-garlic.", "Add chicken pieces, turmeric, and half the spice powder; cook covered for 12 minutes.", "Add freshly grated coconut, remaining spice powder, and toss on medium-high until dry.", "Pour thin rice batter on hot tawa to make soft, lacy neer dosas.", "Serve dry chicken sukka wrapped inside delicate neer dosas."],
    ["Neer dosa batter should be watery thin to yield paper-soft dosas.", "Do not over-roast coconut; gentle warming keeps it sweet."],
    []
  ),
  helper(
    "Steamed Fish in Banana Leaf (Patra Ni Machhi)",
    "Fish fillets coated in a vibrant green mint-coconut-coriander chutney, wrapped in banana leaf and steamed until tender.",
    "Non-Vegetarian", 15, 15, 310, 28.0, 10.0, 16.0, 4.0,
    [
      { name: "Fish Fillet (Pomfret / Sea Bass)", quantity: "200", unit: "g" },
      { name: "Fresh Grated Coconut", quantity: "0.5", unit: "cup" },
      { name: "Coriander Leaves", quantity: "1", unit: "cup" },
      { name: "Mint Leaves", quantity: "0.5", unit: "cup" },
      { name: "Green Chilli", quantity: "3", unit: "pieces" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" }
    ],
    ["Blend coconut, cilantro, mint, green chilies, cumin, lemon juice, and sugar into thick chutney.", "Clean fish fillets and coat generously on all sides with green chutney.", "Wilt banana leaf over flame so it becomes pliable.", "Wrap coated fish tightly in banana leaf and tie with kitchen twine.", "Place in steamer and steam for 12-14 minutes.", "Unwrap at table and serve hot with lemon wedges."],
    ["Wilting banana leaf over heat softens fibers and prevents cracking.", "Steaming traps all herbal juices and moisture inside."],
    ["Fish"]
  ),
  helper(
    "Andhra Chicken Curry with Steamed Rice",
    "Fiery Andhra style chicken cooked with poppy seeds, roasted coriander, green chilies, and curry leaves with steamed rice.",
    "Non-Vegetarian", 15, 25, 440, 33.0, 52.0, 14.5, 4.5,
    [
      { name: "Chicken (Bone-in Pieces)", quantity: "200", unit: "g" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Onion", quantity: "2", unit: "pieces" },
      { name: "Green Chilli", quantity: "4", unit: "pieces" },
      { name: "Poppy Seeds (Khus Khus)", quantity: "1", unit: "tbsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Grind soaked poppy seeds, ginger, garlic, and fresh coriander into a fine paste.", "Heat oil, sauté sliced onions and green chilies until golden brown.", "Add chicken pieces, turmeric, and sear on high heat for 5 minutes.", "Stir in the poppy seed paste, chili powder, and coriander powder; fry until oil separates.", "Add 1 cup water, cover, and simmer for 15 minutes until chicken is tender.", "Serve hot over steamed basmati rice."],
    ["Poppy seed paste creates traditional Andhra thickness without heavy cream.", "Adjust green chilies to match preferred spice tolerance."],
    []
  ),
  helper(
    "Chicken Coriander Curry with Phulka",
    "Chicken cooked in a refreshing herbal green gravy of cilantro, mint, green chilies, and yogurt with soft phulkas.",
    "Non-Vegetarian", 15, 20, 410, 34.0, 44.0, 13.0, 5.0,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Coriander Leaves", quantity: "2", unit: "cups" },
      { name: "Mint Leaves", quantity: "0.5", unit: "cup" },
      { name: "Curd", quantity: "0.5", unit: "cup" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Blend fresh cilantro, mint, green chilies, and curd into a bright green puree.", "Heat oil in a skillet, sauté whole cumin, cloves, and chopped onions until soft.", "Add chicken pieces and ginger-garlic paste, searing for 4 minutes.", "Pour in the green coriander puree and season with salt and coriander powder.", "Simmer covered on low heat for 12 minutes until chicken is cooked through.", "Serve with fresh puffed whole wheat phulkas."],
    ["Blend greens with cold curd to maintain vivid green color.", "Do not boil on high flame after adding yogurt to prevent splitting."],
    ["Dairy", "Gluten-containing foods"]
  ),
  helper(
    "Lemon Garlic Prawns with Herbed Quinoa",
    "Plump prawns pan-seared with garlic, lemon zest, crushed chili flakes, and parsley over warm herbed quinoa.",
    "Non-Vegetarian", 12, 12, 360, 26.0, 42.0, 11.5, 5.0,
    [
      { name: "Prawns (Shrimp)", quantity: "180", unit: "g" },
      { name: "Quinoa", quantity: "0.75", unit: "cup" },
      { name: "Garlic", quantity: "5", unit: "cloves" },
      { name: "Lemon Juice", quantity: "1.5", unit: "tbsp" },
      { name: "Parsley", quantity: "2", unit: "tbsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Cook quinoa in salted water, drain, and toss with parsley and olive oil.", "Devein prawns and pat dry with paper towels.", "Heat olive oil in a wide skillet, sauté sliced garlic and chili flakes for 30 seconds.", "Add prawns in a single layer; sear for 2 minutes on high heat until pink.", "Flip prawns, add lemon juice and zest, cooking 1 minute more.", "Serve immediately on a bed of warm herbed quinoa."],
    ["Pat prawns dry before cooking so they sear rather than steam.", "Do not overcook prawns; 3 minutes total is ideal."],
    ["Crustaceans"]
  ),
  helper(
    "Chicken Dopiaza with Whole Wheat Roti",
    "Tender chicken pieces cooked with double the onions—some pureed into gravy and some caramelized as crunchy petals.",
    "Non-Vegetarian", 15, 25, 430, 33.0, 48.0, 14.5, 6.0,
    [
      { name: "Chicken Breast", quantity: "180", unit: "g" },
      { name: "Onion", quantity: "3", unit: "pieces" },
      { name: "Whole Wheat Flour", quantity: "1", unit: "cup" },
      { name: "Tomato Puree", quantity: "0.5", unit: "cup" },
      { name: "Garam Masala", quantity: "1", unit: "tsp" },
      { name: "Vegetable Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Cut one onion into large petals and sauté in oil until golden; set aside.", "Chop remaining two onions finely and sauté in pot until brown.", "Add ginger-garlic paste, tomato puree, turmeric, coriander, and chili powder.", "Add chicken pieces and sear for 5 minutes, then add half cup water and simmer covered 12 minutes.", "Add the sautéed onion petals and garam masala, cooking 3 minutes more.", "Serve alongside whole wheat rotis."],
    ["Adding onion petals at the end provides signature crunchy Dopiaza texture.", "Brown the base onions well for deep sauce color."],
    ["Gluten-containing foods"]
  ),
  helper(
    "Goan Fish Curry with Brown Rice",
    "Traditional coastal Goan curry cooked with freshly ground coconut, red chilies, coriander, and sour kokum with brown rice.",
    "Non-Vegetarian", 15, 20, 420, 27.0, 54.0, 12.5, 6.0,
    [
      { name: "Fish Fillet (Kingfish / Pomfret)", quantity: "200", unit: "g" },
      { name: "Brown Rice", quantity: "1", unit: "cup" },
      { name: "Fresh Grated Coconut", quantity: "0.75", unit: "cup" },
      { name: "Kokum", quantity: "3", unit: "pieces" },
      { name: "Kashmiri Red Chilli", quantity: "4", unit: "pieces" },
      { name: "Coconut Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Grind coconut, Kashmiri chilies, coriander seeds, garlic, and turmeric into a fine paste.", "Heat coconut oil, add green chilies and sliced onion, cooking until translucent.", "Add the ground coconut paste and 1 cup of water, bringing to a simmer.", "Add soaked kokum pieces and salt, simmering for 6 minutes.", "Slide fish fillets into the curry and simmer on low heat for 5-6 minutes.", "Serve hot over steamed brown rice."],
    ["Kokum provides authentic tangy sourness that complements rich coconut.", "Do not stir fish fillets with a ladle; swirl the pan."],
    ["Fish"]
  ),
  helper(
    "Chicken Chettinad with Steamed Basmati Rice",
    "Fiery South Indian chicken cooked in freshly roasted and ground star anise, black pepper, and kalpasi with rice.",
    "Non-Vegetarian", 20, 25, 460, 34.0, 52.0, 16.0, 5.0,
    [
      { name: "Chicken (Skinless Pieces)", quantity: "200", unit: "g" },
      { name: "Basmati Rice", quantity: "1", unit: "cup" },
      { name: "Fresh Grated Coconut", quantity: "2", unit: "tbsp" },
      { name: "Black Pepper", quantity: "1.5", unit: "tsp" },
      { name: "Fennel Seeds", quantity: "1", unit: "tsp" },
      { name: "Sesame Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Dry roast peppercorns, coriander seeds, cumin, fennel, cinnamon, and coconut; grind to paste.", "Heat sesame oil in a pot, crackle mustard seeds, curry leaves, and shallots.", "Add ginger-garlic paste and chicken pieces, searing on high heat for 5 minutes.", "Add chopped tomatoes, turmeric, and the Chettinad spice paste.", "Add 1 cup water, cover, and simmer for 15 minutes until chicken is succulent.", "Serve hot alongside fragrant steamed basmati rice."],
    ["Sesame oil (gingelly oil) gives traditional Chettinad earthiness.", "Freshly pounded black pepper delivers signature pungency."],
    []
  ),
  helper(
    "Grilled Herb Fish with Roasted Bell Peppers",
    "Tender white fish fillet marinated with lemon, thyme, and garlic served alongside blistered roasted bell peppers.",
    "Non-Vegetarian", 12, 15, 340, 29.0, 16.0, 16.5, 4.5,
    [
      { name: "Fish Fillet (Tilapia / Cod)", quantity: "200", unit: "g" },
      { name: "Capsicum (Bell Pepper)", quantity: "1.5", unit: "pieces" },
      { name: "Lemon Juice", quantity: "1", unit: "tbsp" },
      { name: "Garlic", quantity: "3", unit: "cloves" },
      { name: "Thyme", quantity: "1", unit: "tsp" },
      { name: "Olive Oil", quantity: "1", unit: "tbsp" }
    ],
    ["Marinate fish fillet with olive oil, lemon juice, minced garlic, thyme, and salt.", "Slice mixed bell peppers into wide strips.", "Toss peppers in a hot skillet with olive oil until edges blister and soften; set aside.", "Place fish fillet in same skillet on medium-high heat.", "Cook for 4 minutes, flip gently and cook 3 minutes until flaky.", "Serve fish alongside warm blistered roasted peppers with lemon wedges."],
    ["Blistering bell peppers brings out rich natural sweetness.", "Fish cooks quickly; test with a fork for flakiness."],
    ["Fish"]
  )
];

console.log('Generated dinner recipes:', dinnerRecipes.length);

fs.writeFileSync(
  path.join(__dirname, 'data_dinner_59.js'),
  '/**\n * 59 Unique Dinner Recipes for MealMate Expansion\n */\nmodule.exports = ' +
    JSON.stringify(dinnerRecipes, null, 2) +
    ';\n'
);
console.log('Successfully wrote data_dinner_59.js');
