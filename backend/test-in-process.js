/**
 * MealMate Day 1 - In-Process Authentication Test Runner
 * 
 * Tests all 12 authentication scenarios in-process without requiring external network ports:
 * 1. Register a new user
 * 2. Register with an existing email
 * 3. Register with invalid email
 * 4. Register with empty fields
 * 5. Register with mismatched passwords
 * 6. Register with a weak password (<8 characters)
 * 7. Login with valid credentials
 * 8. Login with incorrect password
 * 9. Login with an unregistered email
 * 10. Access dashboard (/api/auth/me) after login
 * 11. Access dashboard without authentication
 * 12. Logout and verify session cleared
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validateRegisterInput, validateLoginInput } = require('./validators/authValidator');
const { generateToken, sendTokenCookie, clearTokenCookie } = require('./utils/generateToken');
const { register, login, getMe, logout } = require('./controllers/authController');
const { verifyToken } = require('./middleware/authMiddleware');
const userModel = require('./models/userModel');

// Mock response creator
const createMockRes = () => {
  const res = {
    statusCode: 200,
    headers: {},
    cookies: {},
    clearedCookies: [],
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
    clearCookie(name, options) {
      this.clearedCookies.push({ name, options });
      delete this.cookies[name];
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

const runInProcessTests = async () => {
  console.log('\n=============================================================');
  console.log(' MealMate Day 1 - In-Process Auth Verification (12 Scenarios)');
  console.log('=============================================================\n');

  // -----------------------------------------------------------------
  // SCENARIO 4: Register with empty fields
  // -----------------------------------------------------------------
  const vEmpty = validateRegisterInput({});
  const resEmpty = createMockRes();
  await register({ body: {} }, resEmpty, () => {});
  assert(
    !vEmpty.isValid && resEmpty.statusCode === 400 && resEmpty.jsonData?.success === false,
    'Scenario 4: Register with empty fields rejected with 400',
    JSON.stringify(resEmpty.jsonData)
  );

  // -----------------------------------------------------------------
  // SCENARIO 3: Register with invalid email
  // -----------------------------------------------------------------
  const vInvalidEmail = validateRegisterInput({
    fullName: 'Jane Doe',
    email: 'not-an-email',
    password: 'Password123!',
    confirmPassword: 'Password123!',
  });
  const resInvalidEmail = createMockRes();
  await register(
    {
      body: {
        fullName: 'Jane Doe',
        email: 'not-an-email',
        password: 'Password123!',
        confirmPassword: 'Password123!',
      },
    },
    resInvalidEmail,
    () => {}
  );
  assert(
    !vInvalidEmail.isValid && resInvalidEmail.statusCode === 400,
    'Scenario 3: Register with invalid email rejected with 400',
    JSON.stringify(resInvalidEmail.jsonData)
  );

  // -----------------------------------------------------------------
  // SCENARIO 6: Register with a weak password (<8 chars)
  // -----------------------------------------------------------------
  const vWeakPass = validateRegisterInput({
    fullName: 'Jane Doe',
    email: 'jane@example.com',
    password: 'short',
    confirmPassword: 'short',
  });
  const resWeakPass = createMockRes();
  await register(
    {
      body: {
        fullName: 'Jane Doe',
        email: 'jane@example.com',
        password: 'short',
        confirmPassword: 'short',
      },
    },
    resWeakPass,
    () => {}
  );
  assert(
    !vWeakPass.isValid && resWeakPass.statusCode === 400,
    'Scenario 6: Register with weak password (<8 characters) rejected with 400',
    JSON.stringify(resWeakPass.jsonData)
  );

  // -----------------------------------------------------------------
  // SCENARIO 5: Register with mismatched passwords
  // -----------------------------------------------------------------
  const vMismatch = validateRegisterInput({
    fullName: 'Jane Doe',
    email: 'jane@example.com',
    password: 'Password123!',
    confirmPassword: 'DifferentPassword456!',
  });
  const resMismatch = createMockRes();
  await register(
    {
      body: {
        fullName: 'Jane Doe',
        email: 'jane@example.com',
        password: 'Password123!',
        confirmPassword: 'DifferentPassword456!',
      },
    },
    resMismatch,
    () => {}
  );
  assert(
    !vMismatch.isValid && resMismatch.statusCode === 400,
    'Scenario 5: Register with mismatched passwords rejected with 400',
    JSON.stringify(resMismatch.jsonData)
  );

  // -----------------------------------------------------------------
  // SCENARIO 11: Access dashboard without authentication (/api/auth/me)
  // -----------------------------------------------------------------
  const reqNoAuth = { cookies: {}, headers: {} };
  const resNoAuth = createMockRes();
  let nextCalledNoAuth = false;
  await verifyToken(reqNoAuth, resNoAuth, () => { nextCalledNoAuth = true; });
  assert(
    resNoAuth.statusCode === 401 && !nextCalledNoAuth && resNoAuth.jsonData?.success === false,
    'Scenario 11: Access dashboard without authentication rejected with 401',
    JSON.stringify(resNoAuth.jsonData)
  );

  // -----------------------------------------------------------------
  // IN-MEMORY MOCK DATABASE FOR COMPLETE INTEGRATION OF SCENARIOS 1, 2, 7, 8, 9, 10, 12
  // -----------------------------------------------------------------
  const originalFindByEmail = userModel.findByEmail;
  const originalFindById = userModel.findById;
  const originalCreateUser = userModel.createUser;

  const inMemoryDb = [];
  let autoId = 1;

  userModel.findByEmail = async (email) => {
    return inMemoryDb.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  };
  userModel.findById = async (id) => {
    return inMemoryDb.find((u) => u.user_id === Number(id)) || null;
  };
  userModel.createUser = async ({ fullName, email, password }) => {
    const user = {
      user_id: autoId++,
      full_name: fullName,
      email: email,
      password: password,
      created_at: new Date(),
    };
    inMemoryDb.push(user);
    return user.user_id;
  };

  try {
    // -----------------------------------------------------------------
    // SCENARIO 1: Register a new user
    // -----------------------------------------------------------------
    const testEmail = 'chef.alex@mealmate.app';
    const testPassword = 'HealthyPassword2026!';
    const testName = 'Chef Alex';

    const reqReg = {
      body: {
        fullName: testName,
        email: testEmail,
        password: testPassword,
        confirmPassword: testPassword,
      },
    };
    const resReg = createMockRes();
    await register(reqReg, resReg, (err) => console.error(err));

    assert(
      resReg.statusCode === 201 &&
        resReg.jsonData?.success === true &&
        resReg.jsonData?.data?.email === testEmail &&
        resReg.jsonData?.data?.password === undefined,
      'Scenario 1: Register new user succeeds with 201 Created (password never returned)',
      JSON.stringify(resReg.jsonData)
    );

    // -----------------------------------------------------------------
    // SCENARIO 2: Register with an existing email
    // -----------------------------------------------------------------
    const resDup = createMockRes();
    await register(reqReg, resDup, (err) => console.error(err));
    assert(
      resDup.statusCode === 409 && resDup.jsonData?.success === false,
      'Scenario 2: Register with existing email rejected with 409 Conflict',
      JSON.stringify(resDup.jsonData)
    );

    // -----------------------------------------------------------------
    // SCENARIO 8: Login with incorrect password
    // -----------------------------------------------------------------
    const reqBadPass = {
      body: {
        email: testEmail,
        password: 'IncorrectPassword999!',
      },
    };
    const resBadPass = createMockRes();
    await login(reqBadPass, resBadPass, (err) => console.error(err));
    assert(
      resBadPass.statusCode === 401 && resBadPass.jsonData?.success === false,
      'Scenario 8: Login with incorrect password rejected with 401 Unauthorized',
      JSON.stringify(resBadPass.jsonData)
    );

    // -----------------------------------------------------------------
    // SCENARIO 9: Login with an unregistered email
    // -----------------------------------------------------------------
    const reqUnreg = {
      body: {
        email: 'unknown.user@mealmate.app',
        password: testPassword,
      },
    };
    const resUnreg = createMockRes();
    await login(reqUnreg, resUnreg, (err) => console.error(err));
    assert(
      resUnreg.statusCode === 401 && resUnreg.jsonData?.success === false,
      'Scenario 9: Login with unregistered email rejected with 401 Unauthorized',
      JSON.stringify(resUnreg.jsonData)
    );

    // -----------------------------------------------------------------
    // SCENARIO 7: Login with valid credentials
    // -----------------------------------------------------------------
    const reqValidLogin = {
      body: {
        email: testEmail,
        password: testPassword,
      },
    };
    const resValidLogin = createMockRes();
    await login(reqValidLogin, resValidLogin, (err) => console.error(err));
    const tokenSet = resValidLogin.cookies['token']?.val;

    assert(
      resValidLogin.statusCode === 200 &&
        resValidLogin.jsonData?.success === true &&
        Boolean(tokenSet) &&
        resValidLogin.cookies['token']?.options?.httpOnly === true &&
        resValidLogin.jsonData?.user?.email === testEmail &&
        resValidLogin.jsonData?.user?.password === undefined,
      'Scenario 7: Login with valid credentials returns 200 OK & sets secure HTTP-only cookie',
      JSON.stringify(resValidLogin.jsonData)
    );

    // -----------------------------------------------------------------
    // SCENARIO 10: Access dashboard after login (/api/auth/me)
    // -----------------------------------------------------------------
    const reqMe = {
      cookies: { token: tokenSet },
      headers: {},
    };
    const resMe = createMockRes();
    let authPassed = false;
    await verifyToken(reqMe, resMe, () => {
      authPassed = true;
    });

    const resGetMe = createMockRes();
    if (authPassed) {
      await getMe(reqMe, resGetMe, (err) => console.error(err));
    }

    assert(
      authPassed &&
        resGetMe.statusCode === 200 &&
        resGetMe.jsonData?.user?.email === testEmail &&
        resGetMe.jsonData?.user?.fullName === testName &&
        resGetMe.jsonData?.user?.password === undefined,
      'Scenario 10: Access dashboard after login (/api/auth/me) returns profile details',
      JSON.stringify(resGetMe.jsonData)
    );

    // -----------------------------------------------------------------
    // SCENARIO 12: Logout and verify that the session is cleared
    // -----------------------------------------------------------------
    const resLogout = createMockRes();
    await logout({ cookies: { token: tokenSet } }, resLogout, (err) => console.error(err));
    const isCleared = resLogout.clearedCookies.some((c) => c.name === 'token');

    assert(
      resLogout.statusCode === 200 && resLogout.jsonData?.success === true && isCleared,
      'Scenario 12: Logout clears HTTP-only cookie and ends session',
      JSON.stringify(resLogout.jsonData)
    );

  } finally {
    // Restore original models
    userModel.findByEmail = originalFindByEmail;
    userModel.findById = originalFindById;
    userModel.createUser = originalCreateUser;
  }

  console.log('\n=============================================================');
  console.log(` Summary: ${passed} of 12 tests passed, ${failed} failed.`);
  console.log('=============================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
};

runInProcessTests().catch((err) => {
  console.error('Test Suite encountered fatal error:', err);
  process.exit(1);
});

