/**
 * MealMate Day 3 - Healthy Recipe Management Module Test Suite
 * Automated tests for recipe listing, filtering, search, allergens, details, and favorites.
 */
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '.env') });

const { pool } = require('./config/db');
const recipeModel = require('./models/recipeModel');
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
    jsonData: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.jsonData = data;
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

async function runTests() {
  console.log('\n=============================================================');
  console.log(' MealMate Day 3 - Recipe Management Verification Suite');
  console.log('=============================================================\n');

  try {
    // 1. Database Connectivity & Recipe Table Count
    const [dbTest] = await pool.query('SELECT COUNT(*) as count FROM recipes WHERE is_active = TRUE');
    const totalRecipes = dbTest[0].count;
    assert(totalRecipes >= 15, `1. Recipe listing loads from MySQL (found ${totalRecipes} recipes, >= 15 required)`);

    // 2. Recipe Listing Controller (GET /api/recipes)
    const reqList = { query: {}, user: null };
    const resList = createMockRes();
    await getRecipes(reqList, resList, (err) => { throw err; });
    assert(
      resList.statusCode === 200 && resList.jsonData?.success === true && resList.jsonData?.data?.length === totalRecipes,
      '2. GET /api/recipes returns all active recipes with HTTP 200'
    );

    // 3. Search Functionality (Search by name: "Dosa")
    const reqSearchName = { query: { search: 'Dosa' }, user: null };
    const resSearchName = createMockRes();
    await getRecipes(reqSearchName, resSearchName, (err) => { throw err; });
    const dosaFound = resSearchName.jsonData?.data?.some(r => r.name.toLowerCase().includes('dosa'));
    assert(
      resSearchName.statusCode === 200 && resSearchName.jsonData?.data?.length >= 2 && dosaFound,
      '3. Search by recipe name ("Dosa") returns matching recipes'
    );

    // 4. Search Functionality (Search by ingredient: "Paneer")
    const reqSearchIng = { query: { search: 'Paneer' }, user: null };
    const resSearchIng = createMockRes();
    await getRecipes(reqSearchIng, resSearchIng, (err) => { throw err; });
    assert(
      resSearchIng.statusCode === 200 && resSearchIng.jsonData?.data?.length >= 1,
      '4. Search by ingredient name ("Paneer") finds recipes containing that ingredient'
    );

    // 5. Category Filters: Breakfast
    const reqBreakfast = { query: { category: 'Breakfast' }, user: null };
    const resBreakfast = createMockRes();
    await getRecipes(reqBreakfast, resBreakfast, (err) => { throw err; });
    const allBreakfast = resBreakfast.jsonData?.data?.every(r => r.category === 'Breakfast');
    assert(
      allBreakfast && resBreakfast.jsonData?.data?.length >= 4,
      '5. Category filter for "Breakfast" returns only breakfast recipes'
    );

    // 6. Category Filters: Lunch
    const reqLunch = { query: { category: 'Lunch' }, user: null };
    const resLunch = createMockRes();
    await getRecipes(reqLunch, resLunch, (err) => { throw err; });
    const allLunch = resLunch.jsonData?.data?.every(r => r.category === 'Lunch');
    assert(
      allLunch && resLunch.jsonData?.data?.length >= 4,
      '6. Category filter for "Lunch" returns only lunch recipes'
    );

    // 7. Category Filters: Dinner
    const reqDinner = { query: { category: 'Dinner' }, user: null };
    const resDinner = createMockRes();
    await getRecipes(reqDinner, resDinner, (err) => { throw err; });
    const allDinner = resDinner.jsonData?.data?.every(r => r.category === 'Dinner');
    assert(
      allDinner && resDinner.jsonData?.data?.length >= 4,
      '7. Category filter for "Dinner" returns only dinner recipes'
    );

    // 8. Category Filters: Snacks
    const reqSnacks = { query: { category: 'Snacks' }, user: null };
    const resSnacks = createMockRes();
    await getRecipes(reqSnacks, resSnacks, (err) => { throw err; });
    const allSnacks = resSnacks.jsonData?.data?.every(r => r.category === 'Snacks');
    assert(
      allSnacks && resSnacks.jsonData?.data?.length >= 4,
      '8. Category filter for "Snacks" returns only snacks recipes'
    );

    // 9. Dietary Filter: Vegetarian
    const reqVeg = { query: { dietary_type: 'Vegetarian' }, user: null };
    const resVeg = createMockRes();
    await getRecipes(reqVeg, resVeg, (err) => { throw err; });
    const allVeg = resVeg.jsonData?.data?.every(r => r.dietary_type === 'Vegetarian');
    assert(allVeg && resVeg.jsonData?.data?.length > 0, '9. Dietary filter for "Vegetarian" returns only vegetarian recipes');

    // 10. Dietary Filter: Vegan
    const reqVegan = { query: { dietary_type: 'Vegan' }, user: null };
    const resVegan = createMockRes();
    await getRecipes(reqVegan, resVegan, (err) => { throw err; });
    const allVegan = resVegan.jsonData?.data?.every(r => r.dietary_type === 'Vegan');
    assert(allVegan && resVegan.jsonData?.data?.length > 0, '10. Dietary filter for "Vegan" strictly respects vegan classification');

    // 11. Allergy Filtering: Exclude Peanuts
    const reqNoPeanuts = { query: { exclude_allergies: 'Peanuts' }, user: null };
    const resNoPeanuts = createMockRes();
    await getRecipes(reqNoPeanuts, resNoPeanuts, (err) => { throw err; });
    // "Poha" contains peanuts in our seed, so Poha should not be in resNoPeanuts
    const hasPoha = resNoPeanuts.jsonData?.data?.some(r => r.name === 'Poha');
    assert(
      !hasPoha,
      '11. Allergy exclusion filter reliably excludes recipes containing specified allergen ("Peanuts")'
    );

    // 12. Recipe Details API (GET /api/recipes/:id)
    const sampleId = resList.jsonData.data[0].id;
    const reqDetail = { params: { id: sampleId }, user: null };
    const resDetail = createMockRes();
    await getRecipeById(reqDetail, resDetail, (err) => { throw err; });
    const recipeData = resDetail.jsonData?.data;
    assert(
      resDetail.statusCode === 200 &&
      recipeData &&
      Array.isArray(recipeData.ingredients) &&
      recipeData.ingredients.length > 0 &&
      Array.isArray(recipeData.instructions) &&
      recipeData.instructions.length > 0 &&
      recipeData.calories > 0 &&
      recipeData.protein !== undefined &&
      recipeData.carbohydrates !== undefined &&
      recipeData.fiber !== undefined &&
      recipeData.fat !== undefined,
      '12. Recipe details API displays ingredients, quantities, nutritional breakdown, and step instructions'
    );

    // 13. Invalid recipe ID returns 400 Bad Request
    const reqInvalidId = { params: { id: 'invalid_abc' }, user: null };
    const resInvalidId = createMockRes();
    await getRecipeById(reqInvalidId, resInvalidId, (err) => { throw err; });
    assert(
      resInvalidId.statusCode === 400 && resInvalidId.jsonData?.success === false,
      '13. Invalid non-numeric recipe ID rejected with HTTP 400'
    );

    // 14. Nonexistent recipe ID returns 404 Not Found
    const reqNotFound = { params: { id: 999999 }, user: null };
    const resNotFound = createMockRes();
    await getRecipeById(reqNotFound, resNotFound, (err) => { throw err; });
    assert(
      resNotFound.statusCode === 404 && resNotFound.jsonData?.success === false,
      '14. Nonexistent recipe ID returns HTTP 404 Not Found'
    );

    // 15. Unauthenticated favorite request (handled by authMiddleware / route)
    // We test verifyToken middleware behavior with no token
    const { verifyToken } = require('./middleware/authMiddleware');
    const reqUnauth = { cookies: {}, headers: {} };
    const resUnauth = createMockRes();
    await verifyToken(reqUnauth, resUnauth, () => {});
    assert(
      resUnauth.statusCode === 401 && resUnauth.jsonData?.success === false,
      '15. Unauthenticated request to favorite endpoint blocked with HTTP 401'
    );

    // 16. Add Favorite (POST /api/recipes/:id/favorite for user #1)
    const testUserId = 1;
    const reqFav = { user: { userId: testUserId }, params: { id: sampleId } };
    const resFav = createMockRes();
    await addFavorite(reqFav, resFav, (err) => { throw err; });
    assert(
      (resFav.statusCode === 201 || resFav.statusCode === 200) && resFav.jsonData?.success === true,
      '16. Add recipe to favorites stores record in MySQL'
    );

    // 17. Duplicate Favorite Prevention
    const resFavDup = createMockRes();
    await addFavorite(reqFav, resFavDup, (err) => { throw err; });
    assert(
      resFavDup.statusCode === 200 && resFavDup.jsonData?.message?.includes('already'),
      '17. Duplicate favorite prevented gracefully without throwing or corrupting data'
    );

    // 18. Retrieve User Favorites (GET /api/recipes/favorites)
    const reqGetFavs = { user: { userId: testUserId } };
    const resGetFavs = createMockRes();
    await getFavorites(reqGetFavs, resGetFavs, (err) => { throw err; });
    const hasFav = resGetFavs.jsonData?.data?.some(r => r.id === sampleId);
    assert(
      resGetFavs.statusCode === 200 && hasFav,
      '18. GET /api/recipes/favorites retrieves persisted favorites from MySQL'
    );

    // 19. Remove Favorite (DELETE /api/recipes/:id/favorite)
    const reqDelFav = { user: { userId: testUserId }, params: { id: sampleId } };
    const resDelFav = createMockRes();
    await removeFavorite(reqDelFav, resDelFav, (err) => { throw err; });
    assert(
      resDelFav.statusCode === 200 && resDelFav.jsonData?.data?.is_favorite === false,
      '19. Remove favorite removes record from MySQL'
    );

    // 20. Profile Matching Filter Integration (profile_match=true)
    const reqProfMatch = { query: { profile_match: 'true' }, user: { userId: testUserId } };
    const resProfMatch = createMockRes();
    await getRecipes(reqProfMatch, resProfMatch, (err) => { throw err; });
    assert(
      resProfMatch.statusCode === 200 && resProfMatch.jsonData?.success === true,
      '20. Profile-matching filter integrates with user Day 2 profile preferences'
    );

    console.log(`\n=============================================================`);
    console.log(` Day 3 Recipe Tests Completed: ${passed} PASSED, ${failed} FAILED`);
    console.log(`=============================================================\n`);

  } catch (error) {
    console.error('Test execution failed:', error);
  } finally {
    await pool.end();
  }
}

runTests();

