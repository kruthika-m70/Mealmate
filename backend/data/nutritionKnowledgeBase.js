/**
 * nutritionKnowledgeBase.js
 * Curated, evidence-based educational knowledge base for the MealMate Adaptive Smart Nutrition Assistant.
 *
 * Covers Nutrition Concepts, Food Science, Comparisons, Hydration, Cooking Methods, and Budget Wisdom.
 * Multiple accurate framing variants prevent repetitive answers across turns while keeping facts consistent.
 */
'use strict';

const KNOWLEDGE_TOPICS = {
  calories: {
    id: 'calories',
    title: 'Understanding Calories & Energy Balance',
    category: 'Nutrition Basics',
    summaryVariants: [
      'A **calorie** (kcal) is a unit of energy that measures how much fuel your body gets from food and uses for breathing, thinking, organ function, and physical movement.',
      '**Calories** represent the energy stored in carbohydrates (4 kcal/g), proteins (4 kcal/g), and dietary fats (9 kcal/g) that power daily bodily functions and activity.',
    ],
    simpleExplanation:
      'Think of calories as **fuel for your body**. Eating roughly the energy you burn maintains weight, eating slightly fewer nutrient-dense calories supports gradual fat loss, and quality matters just as much as quantity.',
    detailedPoints: [
      '**Macronutrient energy:** Carbohydrates and protein provide ~4 kcal per gram, while fats provide ~9 kcal per gram.',
      '**Nutrient density matters:** 300 kcal from oats, dal, and vegetables delivers fiber, vitamins, and steady energy compared to 300 kcal from sugary snacks.',
      '**Individual targets vary:** Daily calorie needs depend on age, height, weight, sex, activity level, and health goals.',
    ],
    practicalTips: [
      'Use MealMate’s **Personalized Meal Planner** and **Health Dashboard** to track daily calorie targets without guesswork.',
      'Pair fiber-rich vegetables and protein in every meal so you feel satisfied within your calorie range.',
    ],
    dbHint: { type: 'low_calorie' },
  },

  protein: {
    id: 'protein',
    title: 'What Is Protein & Why Does It Matter?',
    category: 'Macronutrients',
    summaryVariants: [
      '**Protein** is an essential macronutrient built from amino acids that repairs tissues, maintains lean muscle, produces enzymes and hormones, and keeps you fuller for longer.',
      '**Proteins** serve as your body’s structural building blocks—supporting muscle recovery, immune health, enzyme production, and steady satiety between meals.',
    ],
    simpleExplanation:
      'Protein is the **building and repair nutrient**. Including a source like dal, paneer, curd, tofu, sprouts, eggs, or lean meat at each meal keeps energy steady and reduces unnecessary snacking.',
    detailedPoints: [
      '**Energy contribution:** Protein provides 4 kcal per gram and requires more energy to digest than refined carbs.',
      '**Plant-based combinations:** Combining grains and legumes (such as dal + rice, chapati + chana, or idli + sambar) supplies a complete amino acid profile.',
      '**Everyday Indian sources:** Moong dal, chana, rajma, soy chunks, tofu, paneer, curd/yogurt, nuts, seeds, eggs, and fish.',
    ],
    practicalTips: [
      'Aim to include at least one clear protein source in breakfast, lunch, and dinner.',
      'Ask me *"Give me high-protein vegetarian meals"* to browse protein-rich recipes in MealMate.',
    ],
    dbHint: { type: 'high_protein' },
  },

  fiber: {
    id: 'fiber',
    title: 'Why Dietary Fiber Is Important',
    category: 'Digestive & Metabolic Health',
    summaryVariants: [
      '**Dietary fiber** is the indigestible part of plant foods that supports smooth digestion, feeds beneficial gut bacteria, slows blood sugar spikes, and promotes lasting fullness.',
      '**Fiber** keeps your digestive system healthy, helps regulate cholesterol and post-meal blood glucose, and increases meal satiety without adding excess calories.',
    ],
    simpleExplanation:
      'Fiber acts like a **natural broom and sponge** in your digestive tract—slowing sugar absorption, supporting regular digestion, and helping meals keep you full for hours.',
    detailedPoints: [
      '**Soluble fiber** (oats, apples, dal, flaxseeds, barley) forms a gentle gel that supports healthy cholesterol and steady blood glucose.',
      '**Insoluble fiber** (whole wheat, brown rice, leafy greens, vegetable skins) adds bulk and supports healthy bowel regularity.',
      '**Hydration synergy:** Increasing dietary fiber works best alongside adequate daily water intake.',
    ],
    practicalTips: [
      'Swap refined flour (maida) for whole wheat, millets (ragi/jowar), or rolled oats.',
      'Add a bowl of vegetables or sprouted salad alongside lunch and dinner.',
    ],
    dbHint: { type: 'high_fiber' },
  },

  carbs_vs_fats: {
    id: 'carbs_vs_fats',
    title: 'Carbohydrates vs. Fats: Key Differences',
    category: 'Macronutrients',
    summaryVariants: [
      '**Carbohydrates** are your body’s fastest, preferred fuel source (4 kcal/g), while **fats** are a concentrated energy reserve (9 kcal/g) essential for hormone balance, cell membranes, and absorbing vitamins A, D, E, and K.',
      'While **carbohydrates** deliver quick and sustained glucose energy for the brain and muscles, **healthy fats** provide dense energy, joint/cell support, and fat-soluble vitamin absorption.',
    ],
    simpleExplanation:
      'Carbs are **quick, clean daily fuel** (choose whole grains, fruits, and millets), whereas fats are **dense long-term fuel and vitamin helpers** (choose nuts, seeds, and measured cold-pressed oils).',
    detailedPoints: [
      '**Energy density:** Carbs = 4 kcal/g; Fats = 9 kcal/g (more than double per gram).',
      '**Best carbohydrates:** Whole grains, oats, brown rice, millets, dals, fruits, and vegetables.',
      '**Best fats:** Almonds, walnuts, chia/flax seeds, avocado, olive oil, mustard oil, and small measured amounts of ghee—while minimizing trans fats and deep-fried foods.',
    ],
    practicalTips: [
      'Measure cooking oils with a teaspoon so healthy dishes do not become unintentionally calorie-heavy.',
    ],
  },

  carbohydrates: {
    id: 'carbohydrates',
    title: 'Understanding Carbohydrates',
    category: 'Macronutrients',
    summaryVariants: [
      '**Carbohydrates** (4 kcal/g) are the primary energy source for your brain, nervous system, and muscles. Choosing complex, high-fiber carbs keeps energy steady.',
      '**Complex carbohydrates** found in whole grains, millets, pulses, and vegetables release glucose gradually, whereas refined sugars and maida spike and crash energy.',
    ],
    simpleExplanation:
      'Carbs give you energy to move and think. Favor **unrefined carbs** like oats, ragi, brown rice, and whole wheat chapati over sugary or refined flour items.',
    detailedPoints: [
      '**Complex carbs:** Oats, millets, brown rice, whole wheat, lentils, and vegetables provide fiber and B vitamins.',
      '**Simple refined carbs:** Sugary drinks, sweets, and white maida digest very quickly and offer low satiety.',
    ],
    practicalTips: [
      'Pair carbohydrates with protein and fiber (e.g., chapati + dal + sabzi) to keep post-meal energy balanced.',
    ],
  },

  fats: {
    id: 'fats',
    title: 'Understanding Dietary Fats',
    category: 'Macronutrients',
    summaryVariants: [
      '**Dietary fats** (9 kcal/g) are vital for brain function, hormone synthesis, cell structure, and absorbing fat-soluble vitamins (A, D, E, and K). Focus on unsaturated fats and portion control.',
      'Not all **fats** act alike: unsaturated fats from nuts, seeds, avocado, and plant oils support heart health, while excess trans fats and repeated deep-frying should be minimized.',
    ],
    simpleExplanation:
      'Healthy fats help your body absorb vitamins and stay satisfied, but because fat packs **9 kcal per gram**, measuring oils and nuts in small portions keeps meals balanced.',
    detailedPoints: [
      '**Unsaturated fats:** Olive oil, mustard oil, groundnut oil, walnuts, almonds, flaxseeds, and fatty fish.',
      '**Saturated & trans fats:** Limit butter, heavy cream, bakery shortenings, and reused frying oil.',
    ],
    practicalTips: [
      'Use steam, grill, sauté, or air-fry techniques to cut excess cooking oil while keeping texture crisp.',
    ],
  },

  iron: {
    id: 'iron',
    title: 'Iron-Rich Foods & Absorption Tips',
    category: 'Micronutrients',
    summaryVariants: [
      '**Iron** is a vital mineral needed to form hemoglobin, which carries oxygen throughout your body and supports energy levels and focus.',
      'Getting enough **iron** helps prevent fatigue and supports oxygen transport in red blood cells. Combining plant-based iron with Vitamin C dramatically boosts absorption.',
    ],
    simpleExplanation:
      'Iron helps carry **oxygen in your blood**. Great sources include spinach, lentils (dal), chickpeas, rajma, ragi, pumpkin seeds, tofu, eggs, and lean meats—squeeze lemon on them to absorb more!',
    detailedPoints: [
      '**Plant (non-heme) iron sources:** Spinach (palak), methi, lentils (moong/masoor dal), chickpeas, kidney beans, ragi (finger millet), sesame seeds, pumpkin seeds, jaggery/dates in moderation, and tofu.',
      '**Animal (heme) iron sources:** Eggs, poultry, and fish (absorbed more easily by the body).',
      '**Boost absorption:** Pair iron-rich meals with **Vitamin C** (lemon juice, amla, tomatoes, capsicum, oranges) and avoid drinking tea or coffee immediately with iron-rich meals.',
    ],
    practicalTips: [
      'I also pulled MealMate recipes from our database that are naturally higher in iron below (when available).',
    ],
    dbHint: { type: 'high_iron' },
  },

  plant_protein: {
    id: 'plant_protein',
    title: 'Good Sources of Plant-Based Protein',
    category: 'Plant Nutrition',
    summaryVariants: [
      '**Plant proteins** come from legumes, soy foods, grains, nuts, and seeds—providing protein alongside fiber, minerals, and heart-healthy phytonutrients.',
      'You can comfortably meet protein goals on a vegetarian or vegan diet by mixing **lentils, soy foods, whole grains, and seeds** across the day.',
    ],
    simpleExplanation:
      'Top vegetarian/vegan proteins include **moong dal, chana, rajma, soy chunks, tofu, paneer/curd (vegetarian), quinoa, ragi, peanuts, and chia/pumpkin seeds**.',
    detailedPoints: [
      '**Legumes & pulses:** Moong dal, toor dal, masoor dal, kala chana, chickpeas (kabuli chana), and rajma.',
      '**Soy & dairy:** Tofu, tempeh, edamame, soy chunks (~52g protein/100g dry), paneer, and Greek yogurt/hung curd.',
      '**Grains, nuts & seeds:** Quinoa, oats, amaranth, peanuts, almonds, hemp seeds, and pumpkin seeds.',
      '**Complementary pairing:** Grain + pulse pairings like **Dal + Rice**, **Idli + Sambar**, or **Chapati + Chana** complete essential amino acids.',
    ],
    practicalTips: [
      'Ask me *"Give me high-protein vegetarian meals"* to see actual high-protein dishes from MealMate.',
    ],
    dbHint: { type: 'high_protein_veg' },
  },

  balanced_diet: {
    id: 'balanced_diet',
    title: 'What Makes a Balanced Diet?',
    category: 'Healthy Eating Foundations',
    summaryVariants: [
      'A **balanced diet** supplies the right mix of complex carbohydrates, lean or plant proteins, healthy fats, dietary fiber, vitamins, minerals, and water—tailored to your energy needs.',
      '**Balanced eating** isn’t about rigid restriction; it means building each plate with colorful vegetables, whole grains, quality protein, healthy fats, and steady hydration.',
    ],
    simpleExplanation:
      'Picture the **Balanced Plate**: fill **½ your plate with vegetables/fruits**, **¼ with whole grains** (roti, brown rice, millets, oats), and **¼ with protein** (dal, paneer, tofu, eggs, fish), plus a small amount of healthy fat and water.',
    detailedPoints: [
      '**½ Plate Vegetables & Salad:** Supplies fiber, potassium, antioxidants, and volume.',
      '**¼ Plate Whole Grains/Millets:** Oats, whole wheat chapati, brown rice, or ragi for steady glucose.',
      '**¼ Plate Protein:** Lentils, beans, soy, paneer, curd, eggs, or lean meat for satiety and muscle repair.',
      '**Healthy Fats & Hydration:** Measured unsaturated oils, nuts/seeds, and ~2–2.5L water across the day.',
    ],
    practicalTips: [
      'You can generate a full daily meal plan right here by asking *"Generate a daily meal plan"*.',
    ],
  },

  balanced_breakfast: {
    id: 'balanced_breakfast',
    title: 'What Is a Balanced Breakfast?',
    category: 'Meal Timing & Nutrition',
    summaryVariants: [
      'A **balanced breakfast** pairs **slow-digesting complex carbs**, **10–20g of protein**, **fiber**, and a touch of **healthy fat** to fuel focus and avoid a mid-morning energy crash.',
      'Instead of sugary or refined snacks alone, a **well-balanced morning meal** combines whole grains or fermented batters with protein and vegetables or fruit.',
    ],
    simpleExplanation:
      'Combine **Whole Grain/Batter + Protein + Fiber**: e.g., Oats with nuts & milk/seeds, Idli with vegetable sambar, Moong dal chilla with paneer/veggies, or Multigrain paratha with curd.',
    detailedPoints: [
      '**Complex carbs + fiber:** Rolled oats, poha with peas, ragi/millet dosa, or whole wheat toast.',
      '**Morning protein anchor:** Moong dal chilla, paneer bhurji/sandwich, sprouts, Greek yogurt, or eggs.',
      '**Why skip sugar-only breakfasts?** Refined sugar causes a quick glucose spike followed by hunger within 1–2 hours.',
    ],
    practicalTips: [
      'Want ideas right now? Say *"Suggest a healthy breakfast"* and I’ll pull matching options from MealMate!',
    ],
    dbHint: { type: 'breakfast' },
  },

  hydration: {
    id: 'hydration',
    title: 'Healthy Hydration Habits',
    category: 'Wellness & Hydration',
    summaryVariants: [
      '**Consistent hydration** supports digestion, nutrient transport, temperature regulation, concentration, and kidney health—aim to sip water steadily across the day rather than chugging all at once.',
      'Staying well-hydrated helps your body digest fiber smoothly, manage fatigue often mistaken for hunger, and maintain healthy metabolism.',
    ],
    simpleExplanation:
      'Keep a bottle nearby and **sip regularly from morning through evening**—most adults do well around **2 to 2.5 liters/day** (more in hot weather or after exercise), plus hydrating foods like cucumber, buttermilk, and soups.',
    detailedPoints: [
      '**Start the day right:** Drink 1–2 glasses of plain water after waking up.',
      '**Space it out:** Sip a glass 20–30 minutes before meals and carry a refillable bottle.',
      '**Hydrating foods count:** Chaas (buttermilk), coconut water, clear vegetable soups, watermelon, and cucumber add fluids and electrolytes.',
      '**Limit sugary beverages:** Replace sodas and packaged juices with plain water, lemon water, or unsweetened herbal infusions.',
    ],
    practicalTips: [
      'You can track your daily water goal (ml) on your MealMate **Health Dashboard**.',
    ],
  },

  fermentation: {
    id: 'fermentation',
    title: 'What Is Fermentation in Food?',
    category: 'Food Science',
    summaryVariants: [
      '**Fermentation** is a natural biological process where beneficial bacteria or yeast break down carbohydrates in foods—improving digestibility, tangy flavor, nutrient availability, and shelf life.',
      'In traditional Indian cooking (like **idli, dosa, dhokla, and curd**), **fermentation** uses friendly microbes to pre-digest starches and boost B-vitamins and gut-friendly compounds.',
    ],
    simpleExplanation:
      'Fermentation lets **good bacteria or yeast** gently transform ingredients—making foods like **idli batter, curd/dahi, kanji, and sourdough** lighter to digest and richer in flavor.',
    detailedPoints: [
      '**Digestibility boost:** Fermentation reduces anti-nutrients (like phytic acid) in grains and lentils, helping your body absorb minerals like iron and zinc better.',
      '**Everyday fermented foods:** Idli & dosa batter, dahi/curd, buttermilk (chaas), dhokla, pickles (in moderation for salt), kimchi, and kefir.',
      '**Cooking note:** Heat during steaming/cooking (like idli) kills live bacteria while still preserving digestibility benefits; unheated foods like **curd/chaas** retain live probiotics.',
    ],
    practicalTips: [
      'MealMate has several fermented-grain breakfast dishes such as **Idli**, **Ragi Idli**, and **Millet Dosa**.',
    ],
  },

  probiotics: {
    id: 'probiotics',
    title: 'What Are Probiotics?',
    category: 'Gut Health',
    summaryVariants: [
      '**Probiotics** are live beneficial bacteria and yeasts found in certain unheated fermented foods that help maintain a balanced gut microbiome and support digestive immunity.',
      'Eating **probiotic-rich foods** like fresh homemade curd (dahi), buttermilk (chaas), kefir, or unpasteurized fermented vegetables introduces helpful microbes to your digestive tract.',
    ],
    simpleExplanation:
      '**Probiotics** are **friendly gut bacteria** (found in fresh curd, chaas, and live fermented foods), while **prebiotics** are the plant fibers (oats, bananas, garlic, onions, dal) that feed them!',
    detailedPoints: [
      '**Top food sources:** Fresh curd/dahi, buttermilk (chaas), Greek yogurt with live active cultures, kefir, and traditionally fermented pickles/kimchi.',
      '**Pair with prebiotics:** Eat probiotic curd alongside fiber-rich meals (like vegetable khichdi, poha, or oats) so good microbes thrive.',
      '**Heat caution:** Boiling or high heat kills live probiotics, so add curd/raita at room temperature or cooled.',
    ],
    practicalTips: [
      'A small bowl of fresh curd or spiced buttermilk alongside lunch is an easy daily probiotic habit.',
    ],
  },

  whole_grains: {
    id: 'whole_grains',
    title: 'What Are Whole Grains?',
    category: 'Nutrition Basics',
    summaryVariants: [
      '**Whole grains** contain the entire grain kernel—the fiber-rich **bran**, nutrient-packed **germ**, and starchy **endosperm**—unlike refined grains that strip away the bran and germ.',
      'Because **whole grains** keep their natural fiber, B-vitamins, iron, and antioxidants intact, they digest more slowly and support heart, gut, and blood sugar health.',
    ],
    simpleExplanation:
      'Whole grains keep **all 3 natural parts of the seed** (like **oats, brown rice, whole wheat atta, ragi, jowar, bajra, and quinoa**), whereas refined grains (white maida, polished white rice) strip away the fiber and vitamins.',
    detailedPoints: [
      '**Common whole grains:** Rolled oats, whole wheat (atta), brown rice, finger millet (ragi), pearl millet (bajra), sorghum (jowar), barley (jau), and quinoa.',
      '**Why they help:** More dietary fiber, slower glucose release, better gut motility, and higher micronutrients.',
    ],
    practicalTips: [
      'Check labels for **"100% whole wheat / whole grain"** as the first ingredient rather than "wheat flour" (which often means refined maida).',
    ],
  },

  vegan_vs_vegetarian: {
    id: 'vegan_vs_vegetarian',
    title: 'Difference Between Vegan and Vegetarian Diets',
    category: 'Dietary Patterns',
    summaryVariants: [
      'A **vegetarian** diet excludes meat, poultry, and fish/seafood but usually includes dairy (milk, paneer, curd, ghee) and sometimes honey, whereas a **vegan** diet excludes **all** animal-derived foods including dairy, eggs, and honey.',
      'Both **vegetarian** and **vegan** diets center on plants, grains, legumes, fruits, and nuts—the key distinction is that vegans avoid dairy, eggs, and all animal byproducts.',
    ],
    simpleExplanation:
      '**Vegetarian** = no meat, fish, or eggs (milk, curd, paneer, ghee are allowed). **Vegan** = 100% plant-based (no meat, fish, eggs, milk, paneer, curd, butter, ghee, or honey).',
    detailedPoints: [
      '**Vegetarian protein staples:** Dal, chickpeas, paneer, curd, milk, tofu, nuts, and seeds.',
      '**Vegan protein staples:** Dal, chickpeas, rajma, tofu, soy chunks, tempeh, plant milks, peanuts, and seeds.',
      '**Note on Eggetarian:** Includes vegetarian foods plus eggs (but no meat/fish).',
      '**Nutrition watch-out:** Strict vegans should pay special attention to **Vitamin B12** (fortified foods or professional guidance), iron, calcium, and omega-3s.',
    ],
    practicalTips: [
      'MealMate tags every recipe clearly as **Vegan**, **Vegetarian**, **Eggetarian**, or **Non-Vegetarian** so filtering stays accurate.',
    ],
  },

  brown_vs_white_rice: {
    id: 'brown_vs_white_rice',
    title: 'Nutritional Difference: Brown Rice vs. White Rice',
    category: 'Food Comparisons',
    summaryVariants: [
      '**Brown rice** is a whole grain that keeps its fibrous **bran and nutrient-rich germ**, giving it more fiber, magnesium, B-vitamins, and a lower glycemic impact than **white rice**, which has the bran and germ milled away.',
      'Per cooked cup, **brown rice and white rice** have fairly similar calories (~200–220 kcal depending on serving size and cooking), but **brown rice** retains ~3–4× more dietary fiber and key minerals.',
    ],
    simpleExplanation:
      '**Brown rice** = whole grain (more fiber, chewy texture, slower energy release). **White rice** = milled grain (softer, cooks faster, easier on sensitive stomachs, lower fiber). *Exact values depend on serving size and preparation.*',
    detailedPoints: [
      '**Fiber & minerals:** Brown rice retains its bran layer, offering significantly more fiber, magnesium, phosphorus, and B vitamins.',
      '**Calories & carbs:** Total calories and carbohydrates per cooked 100g are quite close; exact numbers vary with rice variety, water ratio, and added oil/ghee.',
      '**Glycemic effect:** Brown rice raises blood sugar more gradually, while pairing white rice with **dal, vegetables, and curd** also lowers the overall meal glycemic impact.',
    ],
    practicalTips: [
      'If white rice feels lighter to digest, balance it with extra fiber-rich vegetables and dal—or blend 50/50 brown and white rice.',
    ],
  },

  oats_vs_rice: {
    id: 'oats_vs_rice',
    title: 'Nutritional Difference: Oats vs. Rice',
    category: 'Food Comparisons',
    summaryVariants: [
      'Dry weight for weight, **oats** provide notably more **protein (~13–17g/100g dry)** and **soluble beta-glucan fiber (~10g/100g dry)** than **white rice** (~7g protein, <1g fiber/100g dry), making oats slower-digesting and more filling.',
      'Compared to rice (especially polished white rice), **oats** deliver higher protein, heart-healthy beta-glucan soluble fiber, and minerals—while rice is naturally gluten-free and lighter for quick digestion.',
    ],
    simpleExplanation:
      '**Oats** win on **fiber and protein** (keeping you full much longer), while **rice** is softer, cooks cleanly with dals/curries, and suits quick energy or sensitive digestion. *(Exact nutrition varies by serving size and cooking method.)*',
    detailedPoints: [
      '**Fiber advantage:** Oats are rich in **beta-glucan soluble fiber**, which supports healthy LDL cholesterol and steady blood sugar.',
      '**Protein & healthy fats:** Oats naturally contain about double the protein of white rice and a small amount of unsaturated fats.',
      '**MealMate note:** Exact recipe calories depend on add-ins like milk, nuts, oil, or vegetables—you can ask me to compare two specific MealMate dishes like *"Compare Oats Porridge and Vegetable Rice"*!',
    ],
    practicalTips: [
      'Try savory dishes like **Oats Chilla** or **Masala Oats** if you enjoy Indian spices with the benefits of oats.',
    ],
    dbHint: { type: 'compare_oats_rice' },
  },

  rice_vs_chapati: {
    id: 'rice_vs_chapati',
    title: 'General Nutritional Comparison: Rice vs. Chapati',
    category: 'Food Comparisons',
    summaryVariants: [
      '**Whole-wheat chapati** generally provides more **dietary fiber and protein** per equal calorie portion than **polished white rice**, while **rice** is naturally gluten-free and lighter to digest. Pairing either with dal and vegetables balances the meal.',
      'Comparing **rice and chapati** depends on grain type and portion size: whole-wheat atta chapati digests more slowly due to higher bran fiber, whereas white rice digests faster and brown rice narrows the fiber gap.',
    ],
    simpleExplanation:
      '**Chapati (whole wheat)** has more **fiber and protein** for longer fullness; **Rice** is **gluten-free** and lighter on digestion. Exact calories depend on chapati size, ghee/oil, and cup portion of rice!',
    detailedPoints: [
      '**Fiber & satiety:** Whole-wheat chapati retains wheat bran, helping keep hunger away longer than white rice.',
      '**Gluten note:** Wheat chapati contains **gluten**, whereas plain rice is naturally gluten-free.',
      '**Portion balance:** Two medium phulkas (~140–170 kcal without ghee) ≈ ~1 cooked cup of plain rice (~180–205 kcal); adding ghee/butter increases calories.',
    ],
    practicalTips: [
      'Below is also a verified side-by-side comparison from MealMate’s database when matching dishes exist!',
    ],
  },

  intermittent_fasting: {
    id: 'intermittent_fasting',
    title: 'What Is Intermittent Fasting?',
    category: 'Eating Patterns (Educational)',
    summaryVariants: [
      '**Intermittent fasting (IF)** is an eating schedule that cycles between set periods of eating and fasting (such as **12:12** or **16:8**), focusing on *when* you eat rather than prescribing specific foods.',
      '**Intermittent fasting** structures daily meals into an eating window and an overnight fasting window. While some people find it simplifies calorie control, **individual suitability varies widely** and food quality inside the eating window still matters most.',
    ],
    simpleExplanation:
      'Intermittent fasting means **grouping your meals into a consistent daily time window** (for instance, eating between 9 AM and 7 PM, fasting overnight) rather than snacking late at night. It is **not suitable for everyone**.',
    detailedPoints: [
      '**Common gentle patterns:** 12-hour overnight fast (e.g., 8 PM–8 AM) or 14:10 / 16:8 windows.',
      '**Diet quality still drives health:** Skipping breakfast only to overeat ultra-processed food later does not improve nutrition.',
      '**Who should avoid or seek medical guidance first:** Pregnant or breastfeeding individuals, children/teens, anyone underweight or with a history of eating disorders, and people with **diabetes or on blood-sugar/blood-pressure medications**.',
    ],
    practicalTips: [
      'Stay well hydrated with plain water during non-eating hours, and break fasts gently with balanced protein, fiber, and vegetables.',
    ],
    disclaimer:
      'Educational information only—not medical advice. Individual suitability varies; consult a doctor or registered dietitian before starting fasting regimens, especially if you have health conditions or take medication.',
  },

  alternatives_to_fried_food: {
    id: 'alternatives_to_fried_food',
    title: 'Healthy Alternatives to Deep-Fried Food',
    category: 'Healthy Cooking',
    summaryVariants: [
      'You can get crisp, satisfying textures without deep-frying by switching to **air-frying, oven/tawa roasting, steaming, pan-searing with a teaspoon of oil, or grilling**.',
      'Replacing deep-frying with **dry roasting, steaming, or light tawa cooking** dramatically reduces oxidized fats and excess oil calories while preserving flavor and crunch.',
    ],
    simpleExplanation:
      'Swap deep-fried snacks for **steamed idli/dhokla, dry-roasted chana/makhana, tawa-toasted chillas/cutlets, baked/air-fried sweet potato wedges, or sprouted chaat**!',
    detailedPoints: [
      '**Instead of samosa/pakora:** Try **Moong Dal Chilla**, **Roasted Makhana/Chana**, or **Baked Vegetable Cutlets**.',
      '**Instead of poori/bhatura:** Choose dry **phulka/chapati**, **millet roti**, or **steamed idli**.',
      '**Instead of French fries:** Air-fry or bake spiced potato/sweet-potato wedges lightly brushed with 1 tsp olive oil.',
    ],
    practicalTips: [
      'Check out MealMate’s **Snacks** recipes below for non-fried, tasty options.',
    ],
    dbHint: { type: 'snacks' },
  },

  leftover_vegetables: {
    id: 'leftover_vegetables',
    title: 'Smart Ways to Use Leftover Vegetables',
    category: 'Zero-Waste Healthy Cooking',
    summaryVariants: [
      'Leftover cooked or raw vegetables are fantastic shortcuts for **mixed vegetable poha/upma, savory oats/besan chilla batter, quick stir-fries, stuffed multigrain parathas, soups, or khichdi**.',
      'Reinventing leftover vegetables into **wraps, grain bowls, omelettes/paneer bhurji, or vegetable dal** saves time, cuts food waste, and doubles your daily fiber.',
    ],
    simpleExplanation:
      'Fold chopped leftover veggies into **poha/upma**, **besan or oats chilla**, **stuffed roti/wraps**, **vegetable khichdi**, or **a quick garlic-herb stir-fry with dal/paneer**!',
    detailedPoints: [
      '**Breakfast rescue:** Finely chop cooked carrots/peas/spinach into besan chilla, oats porridge (savory), or scrambled eggs/paneer bhurji.',
      '**10-minute dinner:** Toss leftover roasted veggies into cooked brown rice or quinoa with spices and a spoon of curd or tofu.',
      '**Soup or cutlet:** Mash soft leftover veggies with boiled potato/oats and spices to make tawa-roasted vegetable cutlets.',
    ],
    practicalTips: [
      'Tell me the exact leftover vegetables you have (e.g., *"I have carrot, peas and potato"*) and I’ll find matching MealMate recipes!',
    ],
  },

  reduce_food_expenses: {
    id: 'reduce_food_expenses',
    title: 'Practical Ways to Reduce Food Expenses Without Sacrificing Nutrition',
    category: 'Smart Food Budget',
    summaryVariants: [
      'You can lower grocery bills while eating nutritiously by **planning weekly meals before shopping, buying seasonal local produce, batch-cooking staples (dal, rice, millets), and avoiding duplicate impulse buys**.',
      'Smart meal planning, whole seasonal ingredients, and affordable plant proteins like **dals, chana, soy chunks, and eggs** deliver high nutrition per rupee.',
    ],
    simpleExplanation:
      'Plan meals first, shop with a checked **Grocery List**, choose **seasonal vegetables and dried pulses** over packaged snacks, and reuse core staples across 2–3 dishes.',
    detailedPoints: [
      '**Shop from a meal plan:** Generate a weekly MealMate plan and grocery list so nothing spoils unused in the fridge.',
      '**Buy dried legumes in bulk:** Moong dal, chana, and rajma cost far less per serving than processed protein bars or restaurant meals.',
      '**Seasonal produce:** Seasonal greens, gourds, carrots, and tomatoes are fresher, tastier, and much cheaper.',
      '**Cook once, eat twice:** Make extra dal or roasted veggies for next-day wraps or rice bowls.',
    ],
    practicalTips: [
      'Record your actual unit prices in MealMate’s **Food Budget** page to track cost per meal accurately.',
    ],
  },

  five_ingredients: {
    id: 'five_ingredients',
    title: 'Cooking Healthy with 5 Ingredients or Fewer',
    category: 'Simple Cooking',
    summaryVariants: [
      'Simple 5-ingredient meals rely on **one grain/base, one protein, one vegetable, a healthy fat, and 1–2 pantry spices**—fast to prep and easy on the budget.',
      'You don’t need a long ingredient list to eat well: wholesome dishes like **Dal Khichdi, Poha, Paneer Bhurji, Oats Porridge, or Sprouts Chaat** shine with minimal ingredients.',
    ],
    simpleExplanation:
      'Pick **1 base + 1 protein + 1 veggie + spice + 1 tsp oil** (for example: oats + milk/curd + fruit, or moong dal + rice + turmeric + cumin + spinach).',
    detailedPoints: [
      '**Savory combo:** Rolled oats/poha + onion + peas + turmeric + 1 tsp oil.',
      '**High-protein combo:** Paneer or eggs + tomato + onion + pepper/turmeric + whole wheat toast.',
    ],
    practicalTips: [
      'I’ve also checked MealMate’s active recipe catalog for simpler, fewer-ingredient dishes below!',
    ],
    dbHint: { type: 'five_ingredients' },
  },
};

/**
 * Matches a normalized query string to a knowledge topic ID.
 */
const matchKnowledgeTopic = (normalizedQuery) => {
  const q = normalizedQuery.toLowerCase();

  if (/\bintermittent\s*fasting\b|\bif diet\b|\bfasting window\b/.test(q)) return 'intermittent_fasting';
  if (/\bferment(ation|ed|ing)?\b/.test(q)) return 'fermentation';
  if (/\bprobiotic(s)?\b|\bgut bacteria\b|\bmicrobiome\b/.test(q)) return 'probiotics';
  if (/\bwhole\s*grains?\b/.test(q)) return 'whole_grains';
  if (/\bvegan\b.*\bvegetarian\b|\bvegetarian\b.*\bvegan\b/.test(q)) return 'vegan_vs_vegetarian';
  if (/\bbrown\s*rice\b.*\bwhite\s*rice\b|\bwhite\s*rice\b.*\bbrown\s*rice\b/.test(q)) return 'brown_vs_white_rice';
  if (/\boats\b.*\brice\b|\brice\b.*\boats\b/.test(q)) return 'oats_vs_rice';
  if (/\bcarbohydrates?\b.*\bfats?\b|\bcarbs?\b.*\bfats?\b|\bfats?\b.*\bcarbs?\b/.test(q)) return 'carbs_vs_fats';
  if (/\bplant\s*protein\b|\bvegetarian\s*protein\b|\bvegan\s*protein\b/.test(q)) return 'plant_protein';
  if (/\biron\b/.test(q) && /(food|source|contain|rich|eat|what|which|get)/.test(q)) return 'iron';
  if (/\bfiber\b|\bfibre\b/.test(q) && /(why|important|importance|what|benefit|help|good)/.test(q)) return 'fiber';
  if (/\bwhat\s+(is|are)\s+(a\s+)?calories?\b|\bdefine calories?\b|\bexplain calories?\b/.test(q)) return 'calories';
  if (/\bwhat\s+(is|are)\s+(a\s+)?protein\b|\bwhy\s+(is\s+)?protein\b|\bexplain protein\b/.test(q)) return 'protein';
  if (/\bwhat\s+(is|are)\s+carbohydrates?\b|\bwhat\s+are\s+carbs\b|\bexplain carbs\b/.test(q)) return 'carbohydrates';
  if (/\bwhat\s+(is|are)\s+(dietary\s+)?fats?\b|\bexplain fats?\b/.test(q)) return 'fats';
  if (/\bbalanced\s+breakfast\b/.test(q)) return 'balanced_breakfast';
  if (/\bbalanced\s+diet\b|\bbalanced\s+plate\b/.test(q)) return 'balanced_diet';
  if (/\bhydrat(ion|e|ing)\b|\bdrinking\s+water\b|\bwater\s+habits?\b/.test(q)) return 'hydration';
  if (/\b(alternative|alternatives|instead of|replace|swap)\b.*\bfried\b|\bnon[- ]fried\b/.test(q)) return 'alternatives_to_fried_food';
  if (/\bleftover\s+vegetables?\b|\bleftover\s+veggies?\b/.test(q)) return 'leftover_vegetables';
  if (/\breduce\s+(food|grocery)\s+(expense|expenses|cost|bill|bills|spending)\b|\bsave\s+money\s+on\s+food\b/.test(q)) return 'reduce_food_expenses';

  return null;
};

const formatKnowledgeReply = (topicKey, mode = 'standard', variantIndex = 0) => {
  const topic = KNOWLEDGE_TOPICS[topicKey];
  if (!topic) return null;

  if (mode === 'simple') {
    return (
      `**${topic.title} (Simple Version):**\n\n` +
      `${topic.simpleExplanation}\n\n` +
      `• **Quick Action:** ${topic.practicalTips[0] || 'Keep meals colorful, balanced, and minimally processed.'}` +
      (topic.disclaimer ? `\n\n*Note: ${topic.disclaimer}*` : '')
    );
  }

  const summary = topic.summaryVariants[variantIndex % topic.summaryVariants.length];
  const points = topic.detailedPoints.map((p) => `• ${p}`).join('\n');
  const tip = topic.practicalTips[variantIndex % topic.practicalTips.length];

  let text = `**${topic.title}**\n\n${summary}\n\n${points}`;
  if (mode === 'more') {
    const extraTips = topic.practicalTips.map((t) => `• ${t}`).join('\n');
    text += `\n\n**Practical Takeaways:**\n${extraTips}`;
  } else if (tip) {
    text += `\n\n💡 **MealMate Tip:** ${tip}`;
  }

  if (topic.disclaimer) {
    text += `\n\n*Disclaimer: ${topic.disclaimer}*`;
  }

  return text;
};

module.exports = {
  KNOWLEDGE_TOPICS,
  matchKnowledgeTopic,
  formatKnowledgeReply,
};
