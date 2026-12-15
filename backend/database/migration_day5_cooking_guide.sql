-- ============================================================
-- MealMate Day 5 Migration: Interactive Cooking Guidance
-- Adds cooking_time and cooking_tips columns to recipes table
-- ============================================================
USE mealmate;

-- 1. Add columns to recipes table if they don't already exist
SET @dbname = DATABASE();
SET @tablename = "recipes";
SET @columnname = "cooking_time";
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      TABLE_SCHEMA = @dbname
      AND TABLE_NAME = @tablename
      AND COLUMN_NAME = @columnname
  ) > 0,
  "SELECT 1",
  "ALTER TABLE recipes ADD COLUMN cooking_time INT DEFAULT 15 AFTER preparation_time;"
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

SET @columnname2 = "cooking_tips";
SET @preparedStatement2 = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      TABLE_SCHEMA = @dbname
      AND TABLE_NAME = @tablename
      AND COLUMN_NAME = @columnname2
  ) > 0,
  "SELECT 1",
  "ALTER TABLE recipes ADD COLUMN cooking_tips JSON NULL AFTER instructions;"
));
PREPARE alterIfNotExists2 FROM @preparedStatement2;
EXECUTE alterIfNotExists2;
DEALLOCATE PREPARE alterIfNotExists2;

-- 2. Populate recipe-specific cooking times and healthy cooking tips for all 24 recipes

-- Recipe 1: Idli
UPDATE recipes SET
  cooking_time = 12,
  cooking_tips = JSON_ARRAY(
    "Ensure batter is fermented until doubled in volume for the softest idlis.",
    "Do not over-steam beyond 12 minutes, or idlis will become tough and dry.",
    "Rest the idli stand for 2 minutes before demolding with a wet spoon to prevent sticking."
  )
WHERE id = 1;

-- Recipe 2: Vegetable Dosa
UPDATE recipes SET
  cooking_time = 8,
  cooking_tips = JSON_ARRAY(
    "Sprinkle a few drops of water on the tawa and wipe with a cloth to regulate heat before spreading batter.",
    "Finely dice the vegetables so they cook through quickly on the tawa.",
    "Cook on medium-high heat until the edges lift naturally for a crispy texture."
  )
WHERE id = 2;

-- Recipe 3: Vegetable Upma
UPDATE recipes SET
  cooking_time = 15,
  cooking_tips = JSON_ARRAY(
    "Roast the rava on low flame until aromatic to prevent lumpy upma.",
    "Use a 1:2.5 ratio of rava to boiling water for a soft, fluffy texture.",
    "Cover and rest with the heat turned off for 2 minutes before serving."
  )
WHERE id = 3;

-- Recipe 4: Oats Porridge
UPDATE recipes SET
  cooking_time = 7,
  cooking_tips = JSON_ARRAY(
    "Cook rolled oats on low heat stirring continuously to prevent scorching.",
    "Add chopped nuts and chia seeds just before serving to retain crunch.",
    "Use plant-based milk (almond or oat) for a lighter, vegan alternative."
  )
WHERE id = 4;

-- Recipe 5: Poha
UPDATE recipes SET
  cooking_time = 8,
  cooking_tips = JSON_ARRAY(
    "Rinse thick poha gently in a colander and drain immediately; never soak in standing water.",
    "Toss with turmeric and a pinch of sugar while resting to evenly coat the flakes.",
    "Finish with fresh lemon juice and coriander leaves for maximum freshness."
  )
WHERE id = 5;

-- Recipe 6: Masala Egg Omelette with Brown Bread
UPDATE recipes SET
  cooking_time = 6,
  cooking_tips = JSON_ARRAY(
    "Whisk eggs with a splash of milk or water for 60 seconds to incorporate air for fluffiness.",
    "Cook on low-medium flame in a non-stick pan with minimal olive oil.",
    "Fold gently when eggs are almost set on top to avoid drying out the center."
  )
WHERE id = 6;

-- Recipe 7: Vegetable Rice
UPDATE recipes SET
  cooking_time = 20,
  cooking_tips = JSON_ARRAY(
    "Soak basmati rice for 20 minutes beforehand to ensure long, fluffy grains.",
    "Sauté whole spices in hot oil first to release aromatic essential oils.",
    "Let rice rest covered for 5 minutes after cooking before gently fluffing with a fork."
  )
WHERE id = 7;

-- Recipe 8: Dal Rice
UPDATE recipes SET
  cooking_time = 20,
  cooking_tips = JSON_ARRAY(
    "Simmer toor dal with a pinch of turmeric and asafoetida for easier digestion.",
    "Temper spices (cumin, mustard, garlic) in ghee or cold-pressed oil right before serving.",
    "Pair with steamed brown or red matta rice for higher dietary fiber."
  )
WHERE id = 8;

-- Recipe 9: Vegetable Pulao
UPDATE recipes SET
  cooking_time = 22,
  cooking_tips = JSON_ARRAY(
    "Do not over-stir rice while cooking to prevent the grains from breaking.",
    "Use fresh seasonal vegetables cut into uniform sizes for even cooking.",
    "Garnish with toasted mint leaves and fried onions for rich aroma."
  )
WHERE id = 9;

-- Recipe 10: Chapati with Dal
UPDATE recipes SET
  cooking_time = 18,
  cooking_tips = JSON_ARRAY(
    "Knead whole wheat dough with warm water and rest for 20 minutes for softer chapatis.",
    "Puff chapatis on high heat so they remain soft rather than drying out.",
    "Keep cooked chapatis stacked in a clean kitchen towel to retain moisture."
  )
WHERE id = 10;

-- Recipe 11: Healthy Vegetable Khichdi
UPDATE recipes SET
  cooking_time = 20,
  cooking_tips = JSON_ARRAY(
    "Use yellow moong dal for gentle and quick digestion.",
    "Add vegetables like spinach and carrots during the final pressure cooking cycle.",
    "Serve hot with a dollop of pure A2 ghee and roasted papad."
  )
WHERE id = 11;

-- Recipe 12: Grilled Chicken Rice Bowl
UPDATE recipes SET
  cooking_time = 18,
  cooking_tips = JSON_ARRAY(
    "Marinate chicken breast with lemon, garlic, and herbs for at least 30 minutes.",
    "Grill on medium-high heat for 6-7 minutes per side until internal temperature reaches 75°C.",
    "Rest grilled chicken for 5 minutes before slicing so the juices redistribute."
  )
WHERE id = 12;

-- Recipe 13: Chapati with Vegetable Curry
UPDATE recipes SET
  cooking_time = 20,
  cooking_tips = JSON_ARRAY(
    "Cook curry with low-fat tomato-onion gravy instead of heavy cream.",
    "Add kasuri methi (crushed dried fenugreek) at the very end for restaurant-style fragrance.",
    "Steam hard vegetables like cauliflower and peas before adding to the gravy."
  )
WHERE id = 13;

-- Recipe 14: Vegetable Soup
UPDATE recipes SET
  cooking_time = 15,
  cooking_tips = JSON_ARRAY(
    "Simmer vegetable broth on low heat to preserve vitamins and natural sweetness.",
    "Puree a small portion of boiled potatoes or carrots to thicken without cornstarch.",
    "Season with freshly cracked black pepper right before ladling into warm bowls."
  )
WHERE id = 14;

-- Recipe 15: Millet Dosa
UPDATE recipes SET
  cooking_time = 10,
  cooking_tips = JSON_ARRAY(
    "Millet batter requires slightly more fermentation time than regular rice batter.",
    "Keep tawa well-seasoned and cook on medium heat for even browning.",
    "Pair with iron-rich coriander or flaxseed chutney for a nutritional boost."
  )
WHERE id = 15;

-- Recipe 16: Paneer Bhurji
UPDATE recipes SET
  cooking_time = 12,
  cooking_tips = JSON_ARRAY(
    "Crumble fresh paneer by hand rather than grating for a better texture.",
    "Do not overcook paneer after adding to the pan; 2-3 minutes is sufficient to keep it tender.",
    "Garnish with chopped green chillies and fresh mint."
  )
WHERE id = 16;

-- Recipe 17: Egg Fried Brown Rice
UPDATE recipes SET
  cooking_time = 12,
  cooking_tips = JSON_ARRAY(
    "Use day-old chilled cooked brown rice for the best fried rice texture.",
    "Scramble eggs separately first, then fold them into the stir-fried rice at the end.",
    "Use low-sodium soy sauce and toasted sesame oil for authentic flavor."
  )
WHERE id = 17;

-- Recipe 18: Steamed Fish with Herb Veggies
UPDATE recipes SET
  cooking_time = 15,
  cooking_tips = JSON_ARRAY(
    "Use firm white fish fillets like cod, tilapia, or sea bass for gentle steaming.",
    "Place ginger slices and lemon rounds beneath the fish to infuse delicate aroma.",
    "Steam until the fish turns opaque and flakes easily with a fork (approx 10-12 mins)."
  )
WHERE id = 18;

-- Recipe 19: Fruit Salad
UPDATE recipes SET
  cooking_time = 0,
  cooking_tips = JSON_ARRAY(
    "Toss cut apples and pears in orange or lime juice to prevent enzymatic browning.",
    "Chill all fruits in the refrigerator before chopping for a crisp, refreshing bite.",
    "Sprinkle with roasted chia or sunflower seeds just before eating."
  )
WHERE id = 19;

-- Recipe 20: Sprouts Salad
UPDATE recipes SET
  cooking_time = 5,
  cooking_tips = JSON_ARRAY(
    "Steam moong sprouts for 3 minutes if you have a sensitive digestive system.",
    "Add chaat masala and pomegranate arils for a tangy and antioxidant-rich dressing.",
    "Assemble right before serving to avoid sogginess."
  )
WHERE id = 20;

-- Recipe 21: Roasted Chana
UPDATE recipes SET
  cooking_time = 6,
  cooking_tips = JSON_ARRAY(
    "Dry roast on low flame in a heavy-bottomed iron kadai for the crunchiest bite.",
    "Lightly spray with olive oil before sprinkling rock salt, cumin powder, and amchur.",
    "Cool completely before storing in an airtight jar to retain crispness for weeks."
  )
WHERE id = 21;

-- Recipe 22: Mixed Nuts
UPDATE recipes SET
  cooking_time = 4,
  cooking_tips = JSON_ARRAY(
    "Lightly toast raw almonds and walnuts in a dry pan on low heat for 3-4 minutes.",
    "Avoid salted or fried nuts to maintain heart-healthy nutritional values.",
    "Portion into 30g servings to prevent accidental caloric overconsumption."
  )
WHERE id = 22;

-- Recipe 23: Yogurt with Fruits
UPDATE recipes SET
  cooking_time = 0,
  cooking_tips = JSON_ARRAY(
    "Use thick Greek yogurt or hung curd for high-protein, creamy consistency.",
    "Avoid artificial sweeteners; sweeten naturally with ripe berries and half a teaspoon of raw honey.",
    "Layer in a glass jar for an appealing parfait presentation."
  )
WHERE id = 23;

-- Recipe 24: Boiled Egg Chaat
UPDATE recipes SET
  cooking_time = 10,
  cooking_tips = JSON_ARRAY(
    "Boil eggs for exactly 9-10 minutes for firm yet tender yolks.",
    "Transfer boiled eggs immediately into an ice water bath for effortless peeling.",
    "Toss gently with finely diced onions, tomatoes, green chutney, and roasted cumin."
  )
WHERE id = 24;

