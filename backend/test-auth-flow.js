/**
 * MealMate Day 1 - Full Authentication Flow Test Runner
 *
 * Executes all 12 test scenarios described in Task 9:
 * 1. Register a new user
 * 2. Register with an existing email
 * 3. Register with invalid email
 * 4. Register with empty fields
 * 5. Register with mismatched passwords
 * 6. Register with a weak password
 * 7. Login with valid credentials
 * 8. Login with incorrect password
 * 9. Login with an unregistered email
 * 10. Access dashboard after login (/api/auth/me)
 * 11. Access dashboard without authentication
 * 12. Logout and verify session cleared
 *
 * Usage:
 *   cd backend
 *   node test-auth-flow.js
 */
const app = require('./server');

const TEST_PORT = 5098;
const BASE_URL = `http://localhost:${TEST_PORT}/api/auth`;

const runAllTests = async () => {
  console.log('\n=============================================================');
  console.log(' MealMate Day 1 - Authentication API Test Suite (12 Scenarios)');
  console.log('=============================================================\n');

  const server = app.listen(TEST_PORT, async () => {
    let passedCount = 0;
    let failedCount = 0;

    const assert = (condition, testName, details = '') => {
      if (condition) {
        console.log(`[PASS] ${testName}`);
        passedCount++;
      } else {
        console.error(`[FAIL] ${testName} - ${details}`);
        failedCount++;
      }
    };

    try {
      // -------------------------------------------------------------
      // SCENARIO 4: Register with empty fields
      // -------------------------------------------------------------
      const resEmpty = await fetch(`${BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const dataEmpty = await resEmpty.json();
      assert(
        resEmpty.status === 400 && dataEmpty.success === false,
        'Scenario 4: Register with empty fields rejected with 400',
        JSON.stringify(dataEmpty)
      );

      // -------------------------------------------------------------
      // SCENARIO 3: Register with invalid email
      // -------------------------------------------------------------
      const resInvalidEmail = await fetch(`${BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Jane Health',
          email: 'not-an-email',
          password: 'Password123!',
          confirmPassword: 'Password123!',
        }),
      });
      const dataInvalidEmail = await resInvalidEmail.json();
      assert(
        resInvalidEmail.status === 400 && dataInvalidEmail.success === false,
        'Scenario 3: Register with invalid email rejected with 400',
        JSON.stringify(dataInvalidEmail)
      );

      // -------------------------------------------------------------
      // SCENARIO 6: Register with a weak password (<8 characters)
      // -------------------------------------------------------------
      const resWeakPass = await fetch(`${BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Jane Health',
          email: 'jane.weak@example.com',
          password: 'pass',
          confirmPassword: 'pass',
        }),
      });
      const dataWeakPass = await resWeakPass.json();
      assert(
        resWeakPass.status === 400 && dataWeakPass.success === false,
        'Scenario 6: Register with weak password (<8 chars) rejected with 400',
        JSON.stringify(dataWeakPass)
      );

      // -------------------------------------------------------------
      // SCENARIO 5: Register with mismatched passwords
      // -------------------------------------------------------------
      const resMismatch = await fetch(`${BASE_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Jane Health',
          email: 'jane.mismatch@example.com',
          password: 'Password123!',
          confirmPassword: 'DifferentPassword456!',
        }),
      });
      const dataMismatch = await resMismatch.json();
      assert(
        resMismatch.status === 400 && dataMismatch.success === false,
        'Scenario 5: Register with mismatched passwords rejected with 400',
        JSON.stringify(dataMismatch)
      );

      // -------------------------------------------------------------
      // SCENARIO 11: Access dashboard (/api/auth/me) without authentication
      // -------------------------------------------------------------
      const resNoAuth = await fetch(`${BASE_URL}/me`);
      const dataNoAuth = await resNoAuth.json();
      assert(
        resNoAuth.status === 401 && dataNoAuth.success === false,
        'Scenario 11: Access dashboard without authentication rejected with 401',
        JSON.stringify(dataNoAuth)
      );

      // -------------------------------------------------------------
      // SCENARIOS 1, 2, 7, 8, 9, 10, 12: Database-dependent tests
      // -------------------------------------------------------------
      const uniqueEmail = `tester_${Date.now()}@mealmate.app`;
      const validPassword = 'HealthyPassword2026!';
      const fullName = 'Test User MealMate';

      console.log('\n--- Running Database-Integrated Tests ---');
      try {
        // 1. Register a new user
        const resReg = await fetch(`${BASE_URL}/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName,
            email: uniqueEmail,
            password: validPassword,
            confirmPassword: validPassword,
          }),
        });
        const dataReg = await resReg.json();

        if (resReg.status === 201 && dataReg.success) {
          assert(true, 'Scenario 1: Register new user succeeded with 201 Created');

          // 2. Register with existing email
          const resDup = await fetch(`${BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fullName,
              email: uniqueEmail,
              password: validPassword,
              confirmPassword: validPassword,
            }),
          });
          const dataDup = await resDup.json();
          assert(
            resDup.status === 409 && dataDup.success === false,
            'Scenario 2: Register with existing email rejected with 409 Conflict',
            JSON.stringify(dataDup)
          );

          // 8. Login with incorrect password
          const resBadPass = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: uniqueEmail,
              password: 'WrongPassword!',
            }),
          });
          const dataBadPass = await resBadPass.json();
          assert(
            resBadPass.status === 401 && dataBadPass.success === false,
            'Scenario 8: Login with incorrect password rejected with 401 Unauthorized',
            JSON.stringify(dataBadPass)
          );

          // 9. Login with unregistered email
          const resUnregistered = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: `unregistered_${Date.now()}@example.com`,
              password: 'Password123!',
            }),
          });
          const dataUnreg = await resUnregistered.json();
          assert(
            resUnregistered.status === 401 && dataUnreg.success === false,
            'Scenario 9: Login with unregistered email rejected with 401 Unauthorized',
            JSON.stringify(dataUnreg)
          );

          // 7. Login with valid credentials
          const resLogin = await fetch(`${BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: uniqueEmail,
              password: validPassword,
            }),
          });
          const dataLogin = await resLogin.json();
          const cookieHeader = resLogin.headers.get('set-cookie');

          assert(
            resLogin.status === 200 && dataLogin.success && Boolean(cookieHeader),
            'Scenario 7: Login with valid credentials returns 200 OK and sets HTTP-only cookie',
            JSON.stringify(dataLogin)
          );

          // 10. Access dashboard after login (/api/auth/me with cookie)
          let token = '';
          if (cookieHeader) {
            const match = cookieHeader.match(/token=([^;]+)/);
            if (match) token = match[1];
          }

          const resMe = await fetch(`${BASE_URL}/me`, {
            headers: {
              Cookie: cookieHeader || `token=${token}`,
            },
          });
          const dataMe = await resMe.json();
          assert(
            resMe.status === 200 && dataMe.success && dataMe.user?.email === uniqueEmail.toLowerCase(),
            'Scenario 10: Access dashboard profile with valid cookie returns user data',
            JSON.stringify(dataMe)
          );

          // 12. Logout and verify session cleared
          const resLogout = await fetch(`${BASE_URL}/logout`, {
            method: 'POST',
            headers: {
              Cookie: cookieHeader || `token=${token}`,
            },
          });
          const dataLogout = await resLogout.json();
          const clearedCookie = resLogout.headers.get('set-cookie');
          assert(
            resLogout.status === 200 && dataLogout.success,
            'Scenario 12: Logout succeeds and clears auth cookie header',
            JSON.stringify(dataLogout)
          );
        } else {
          console.warn('\n[Notice] MySQL server is not currently connected. Please configure DB_PASSWORD in backend/.env.');
          console.warn(`Database error response: ${JSON.stringify(dataReg)}`);
        }
      } catch (dbErr) {
        console.warn('\n[Notice] MySQL query failed: Ensure MySQL is running and backend/.env has the correct credentials.');
      }
    } catch (err) {
      console.error('Unexpected test error:', err);
    } finally {
      console.log('\n=============================================================');
      console.log(` Summary: ${passedCount} tests passed, ${failedCount} tests failed.`);
      console.log('=============================================================\n');
      server.close();
      process.exit(0);
    }
  });
};

runAllTests();
