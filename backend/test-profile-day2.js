/**
 * MealMate Day 2 - Profile & Personalization Automated Verification Runner
 * Runs automated integration tests on Profile controllers, models, validators, and MySQL storage.
 */
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '.env') });

const jwt = require('jsonwebtoken');
const { pool } = require('./config/db');
const { validateProfileInput } = require('./validators/profileValidator');
const { createProfile, getProfile, updateProfile } = require('./controllers/profileController');
const profileModel = require('./models/profileModel');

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
    setHeader(key, val) {
      this.headers[key] = val;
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
  console.log(' MealMate Day 2 - Profile & Personalization Verification');
  console.log('=============================================================\n');

  try {
    // 1. Database Connectivity
    const [dbTest] = await pool.query('SELECT 1 as connected');
    assert(dbTest[0].connected === 1, '1. MySQL Database connection established');

    // 2. Schema Verification
    const [cols] = await pool.query('DESCRIBE user_profiles');
    const colNames = cols.map(c => c.Field);
    const requiredCols = [
      'profile_id', 'user_id', 'age', 'gender', 'height_cm',
      'current_weight_kg', 'target_weight_kg', 'fitness_goal',
      'goal_timeline', 'planner_type', 'dietary_preference',
      'food_allergies', 'food_restrictions', 'health_goal',
      'activity_level', 'preferred_cuisines', 'food_dislikes',
      'preferred_snacks', 'preferred_breakfast', 'preferred_lunch', 'preferred_dinner'
    ];
    const missing = requiredCols.filter(c => !colNames.includes(c));
    assert(missing.length === 0, '2. All Day 2 schema columns exist in MySQL', missing.join(', '));

    // 3. Validator: Reject invalid age
    const vBadAge = validateProfileInput({ age: 150 });
    assert(!vBadAge.isValid && vBadAge.message.includes('Age'), '3. Validator rejects age > 120');

    // 4. Validator: Reject negative height
    const vBadHeight = validateProfileInput({ height_cm: -5 });
    assert(!vBadHeight.isValid && vBadHeight.message.includes('Height'), '4. Validator rejects negative height');

    // 5. Validator: Reject target weight >= current weight for Weight Loss
    const vBadLoss = validateProfileInput({
      fitness_goal: 'Weight Loss',
      current_weight_kg: 65,
      target_weight_kg: 70
    });
    assert(!vBadLoss.isValid && vBadLoss.message.includes('Weight Loss'), '5. Validator checks target weight for Weight Loss');

    // 6. Validator: Reject target weight <= current weight for Weight Gain
    const vBadGain = validateProfileInput({
      fitness_goal: 'Weight Gain',
      current_weight_kg: 65,
      target_weight_kg: 60
    });
    assert(!vBadGain.isValid && vBadGain.message.includes('Weight Gain'), '6. Validator checks target weight for Weight Gain');

    // 7. Validator: Accept valid complete Day 2 profile data
    const validData = {
      age: 25,
      gender: 'Female',
      height_cm: 165,
      current_weight_kg: 60,
      target_weight_kg: 55,
      fitness_goal: 'Weight Loss',
      goal_timeline: 'Gradual',
      planner_type: 'diet',
      dietary_preference: 'Vegetarian',
      food_allergies: ['Peanuts', 'Other: Kiwi'],
      food_restrictions: ['Excess Sugar', 'Fried Foods'],
      health_goal: 'Balanced Nutrition',
      activity_level: 'Moderately Active',
      preferred_cuisines: ['South Indian', 'Mediterranean'],
      food_dislikes: 'Bitter gourd',
      preferred_snacks: 'Almonds and fruits',
      preferred_breakfast: 'Idli, oats',
      preferred_lunch: 'Roti, dal',
      preferred_dinner: 'Soup, salad',
    };
    const vValid = validateProfileInput(validData);
    assert(vValid.isValid, '7. Validator accepts valid complete profile payload');

    // 8. Controller: PUT /api/profile update existing user profile
    const reqUpdate = {
      user: { userId: 1, email: 'mkruthika7007@gmail.com' },
      body: validData,
    };
    const resUpdate = createMockRes();
    await updateProfile(reqUpdate, resUpdate, (err) => { throw err; });

    assert(
      resUpdate.statusCode === 200 && resUpdate.jsonData?.success === true,
      '8. PUT /api/profile updates profile successfully with HTTP 200'
    );
    assert(
      resUpdate.jsonData?.data?.planner_type === 'diet',
      '9. Planner type "diet" saved and returned properly'
    );
    assert(
      resUpdate.jsonData?.data?.fitness_goal === 'Weight Loss',
      '10. Fitness goal "Weight Loss" saved and returned properly'
    );
    assert(
      Array.isArray(resUpdate.jsonData?.data?.food_allergies) &&
      resUpdate.jsonData?.data?.food_allergies.includes('Other: Kiwi'),
      '11. Food allergies JSON array with "Other: Kiwi" saved and parsed properly'
    );

    // 12. Controller: GET /api/profile retrieves saved data from MySQL
    const reqGet = { user: { userId: 1 } };
    const resGet = createMockRes();
    await getProfile(reqGet, resGet, (err) => { throw err; });

    assert(
      resGet.statusCode === 200 && resGet.jsonData?.data?.age === 25,
      '12. GET /api/profile retrieves updated age and personal data from MySQL'
    );
    assert(
      parseFloat(resGet.jsonData?.data?.height_cm) === 165 &&
      parseFloat(resGet.jsonData?.data?.current_weight_kg) === 60,
      '13. Height (165 cm) and Weight (60 kg) stored accurately in MySQL'
    );

    // 14. Controller: GET /api/profile for nonexistent user returns 404
    const reqGet404 = { user: { userId: 999999 } };
    const resGet404 = createMockRes();
    await getProfile(reqGet404, resGet404, (err) => { throw err; });

    assert(
      resGet404.statusCode === 404 && resGet404.jsonData?.success === false,
      '14. GET /api/profile for nonexistent profile returns HTTP 404'
    );

    // 15. Controller: POST /api/profile with duplicate user returns 409 Conflict
    const reqPostDup = { user: { userId: 1 }, body: validData };
    const resPostDup = createMockRes();
    await createProfile(reqPostDup, resPostDup, (err) => { throw err; });

    assert(
      resPostDup.statusCode === 409 && resPostDup.jsonData?.message?.includes('already exists'),
      '15. POST /api/profile prevents duplicate profile creation (HTTP 409 Conflict)'
    );

    console.log(`\n=============================================================`);
    console.log(` Day 2 Tests Completed: ${passed} PASSED, ${failed} FAILED`);
    console.log(`=============================================================\n`);

  } catch (error) {
    console.error('Test execution failed with error:', error);
  } finally {
    await pool.end();
  }
}

runTests();

