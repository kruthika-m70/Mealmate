/**
 * MealMate Day 3 - Complete End-to-End Test Suite
 * Validates Day 1 Auth, Day 2 Profile Integration, and Day 3 Healthy Recipe Management.
 */
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '.env') });

const { pool } = require('./config/db');
const { login } = require('./controllers/authController');
const { getProfile } = require('./controllers/profileController');
const {
  getRecipes,
  getRecipeById,
  getFavorites,
  addFavorite,
  removeFavorite,
} = require('./controllers/recipeController');

const createMockRes = () => {
  const res = {
    statusCode: 200,
    headers: {},
    cookies: {},
    jsonData: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.jsonData = data;
      return this;
    },
    cookie(name, val, options) {
      this.cookies[name] = { val, options };
      return this;
    },
    setHeader(k, v) {
      this.headers[k] = v;
    },
  };
  return res;
};

let passed = 0;
let failed = 0;

const assert = (condition, title, details = '') => {
  if (condition) {
    console.log(`\x1b[32m[PASS]\x1b[0m ${title}`);
    passed++;
  } else {
    console.error(`\x1b[31m[FAIL]\x1b[0m ${title} - ${details}`);
    failed++;
  }
};

async function runE2ETests() {
  console.log('\n========================================================================');
  console.log(' MealMate Day 3 – Comprehensive End-to-End Integration Verification');
  console.log(' Modules: Day 1 (Auth) + Day 2 (Profile) + Day 3 (Recipes & Favourites)');
  console.log('========================================================================\n');

  try {
    // Phase 1: Day 1 Auth Check (Retrieve User #1 directly or verify user table)
    const [userRows] = await pool.query('SELECT user_id, full_name, email FROM users WHERE user_id = 1 LIMIT 1');
    assert(
      userRows.length > 0,
      'Phase 1: Day 1 Auth user exists in MySQL (user_id = 1)'
    );
    const authUser = userRows[0];

    // Phase 2: Day 2 Profile Check
    const reqProfile = { user: { userId: authUser.user_id, email: authUser.email } };
    const resProfile = createMockRes();
    await getProfile(reqProfile, resProfile, (err) => { throw err; });
    assert(
      resProfile.statusCode === 200 && resProfile.jsonData?.data?.dietary_preference === 'Vegetarian',
      'Phase 2: Day 2 Profile retrieved from MySQL with dietary_preference = Vegetarian'
    );
    const profile = resProfile.jsonData.data;

    // Phase 3: Recipe Catalog (GET /api/recipes)
    const reqAll = { query: {}, user: { userId: authUser.user_id } };
    const resAll = createMockRes();
    await getRecipes(reqAll, resAll, (err) => { throw err; });
    const allRecipes = resAll.jsonData?.data || [];
    assert(
      allRecipes.length >= 20,
      `Phase 3: Recipe catalog loaded ${allRecipes.length} recipes from MySQL (>= 20 verified)`
    );

    // Phase 4: Category Filtering (Breakfast, Lunch, Dinner, Snacks)
    for (const cat of ['Breakfast', 'Lunch', 'Dinner', 'Snacks']) {
      const reqCat = { query: { category: cat }, user: null };
      const resCat = createMockRes();
      await getRecipes(reqCat, resCat, (err) => { throw err; });
      const recs = resCat.jsonData?.data || [];
      const matchCat = recs.length > 0 && recs.every((r) => r.category === cat);
      assert(matchCat, `Phase 4.${cat}: Filter category '${cat}' returned ${recs.length} matching recipes`);
    }

    // Phase 5: Dietary Preference Filtering
    for (const diet of ['Vegetarian', 'Vegan', 'Eggetarian', 'Non-Vegetarian']) {
      const reqDiet = { query: { dietary_type: diet }, user: null };
      const resDiet = createMockRes();
      await getRecipes(reqDiet, resDiet, (err) => { throw err; });
      const recs = resDiet.jsonData?.data || [];
      const matchDiet = recs.length > 0 && recs.every((r) => r.dietary_type === diet);
      assert(matchDiet, `Phase 5.${diet}: Filter dietary_type '${diet}' returned ${recs.length} matching recipes`);
    }

    // Phase 6: Search by Recipe Name ("Vegetable")
    const reqSearch = { query: { search: 'Vegetable' }, user: null };
    const resSearch = createMockRes();
    await getRecipes(reqSearch, resSearch, (err) => { throw err; });
    assert(
      resSearch.jsonData?.data?.length >= 3,
      `Phase 6: Search by keyword 'Vegetable' found ${resSearch.jsonData?.data?.length} recipes`
    );

    // Phase 7: Allergen Exclusion
    const reqExAllergy = { query: { exclude_allergies: 'Milk' }, user: null };
    const resExAllergy = createMockRes();
    await getRecipes(reqExAllergy, resExAllergy, (err) => { throw err; });
    const hasPaneer = resExAllergy.jsonData?.data?.some((r) => r.name.includes('Paneer'));
    assert(
      !hasPaneer,
      'Phase 7: Allergen exclusion for Milk successfully filtered out Paneer recipes'
    );

    // Phase 8: Day 2 Profile Match Integration
    const reqMatch = { query: { profile_match: 'true' }, user: { userId: authUser.user_id } };
    const resMatch = createMockRes();
    await getRecipes(reqMatch, resMatch, (err) => { throw err; });
    const matchedRecipes = resMatch.jsonData?.data || [];
    const allMatchProfileDiet = matchedRecipes.every(
      (r) => r.dietary_type === profile.dietary_preference
    );
    assert(
      allMatchProfileDiet && matchedRecipes.length > 0,
      `Phase 8: Profile match filter successfully applied user's dietary preference (${profile.dietary_preference})`
    );

    // Phase 9: Detailed Recipe Retrieval with Ingredients & Nutrition
    const targetRecipe = allRecipes[0];
    const reqDetail = { params: { id: targetRecipe.id }, user: { userId: authUser.user_id } };
    const resDetail = createMockRes();
    await getRecipeById(reqDetail, resDetail, (err) => { throw err; });
    const detailData = resDetail.jsonData?.data;
    assert(
      detailData &&
      detailData.name === targetRecipe.name &&
      detailData.ingredients.length > 0 &&
      detailData.instructions.length > 0 &&
      detailData.calories > 0,
      `Phase 9: Recipe details for '${targetRecipe.name}' returned with complete ingredients & nutritional breakdown`
    );

    // Phase 10: Favourite Persistence (Add, Duplicate check, Retrieve, Remove)
    const reqAddFav = { user: { userId: authUser.user_id }, params: { id: targetRecipe.id } };
    const resAddFav = createMockRes();
    await addFavorite(reqAddFav, resAddFav, (err) => { throw err; });
    assert(
      resAddFav.statusCode === 201 || resAddFav.statusCode === 200,
      'Phase 10.1: Added recipe to user favorites in MySQL'
    );

    const resDupFav = createMockRes();
    await addFavorite(reqAddFav, resDupFav, (err) => { throw err; });
    assert(
      resDupFav.statusCode === 200 && resDupFav.jsonData?.message?.includes('already'),
      'Phase 10.2: Duplicate favorite prevented gracefully'
    );

    const reqFavs = { user: { userId: authUser.user_id } };
    const resFavs = createMockRes();
    await getFavorites(reqFavs, resFavs, (err) => { throw err; });
    const favExists = resFavs.jsonData?.data?.some((r) => r.id === targetRecipe.id);
    assert(
      favExists,
      'Phase 10.3: GET /api/recipes/favorites confirms recipe persisted in favorites table'
    );

    const reqDelFav = { user: { userId: authUser.user_id }, params: { id: targetRecipe.id } };
    const resDelFav = createMockRes();
    await removeFavorite(reqDelFav, resDelFav, (err) => { throw err; });
    assert(
      resDelFav.statusCode === 200 && resDelFav.jsonData?.data?.is_favorite === false,
      'Phase 10.4: Removed recipe from user favorites in MySQL'
    );

    console.log('\n========================================================================');
    console.log(` E2E Integration Suite Finished: ${passed} PASSED, ${failed} FAILED`);
    console.log('========================================================================\n');

  } catch (error) {
    console.error('E2E test failed:', error);
  } finally {
    await pool.end();
  }
}

runE2ETests();
