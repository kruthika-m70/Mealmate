const { fork } = require('child_process');
const path = require('path');
const http = require('http');

function waitForServer(port, timeoutMs = 10000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const req = http.get(`http://localhost:${port}/api/health`, (res) => {
        resolve();
      });
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Timeout waiting for server on port ${port}`));
        } else {
          setTimeout(check, 300);
        }
      });
    };
    check();
  });
}

async function run() {
  const testFile = process.argv[2] || 'test-health-tips-day11.js';
  const backendDir = path.join(__dirname, '..');

  console.log(`[Runner] Starting backend server from ${backendDir}...`);
  const serverProc = fork(path.join(backendDir, 'server.js'), [], {
    cwd: backendDir,
    stdio: 'ignore'
  });

  try {
    await waitForServer(5000, 10000);
    console.log('[Runner] Server is ready on port 5000! Running test: ' + testFile);

    await new Promise((resolve, reject) => {
      const testProc = fork(path.join(backendDir, testFile), [], {
        cwd: backendDir,
        stdio: 'inherit'
      });
      testProc.on('exit', (code) => {
        if (code === 0) resolve();
        else reject(new Error(`Test exited with code ${code}`));
      });
    });
    console.log('[Runner] Test execution completed successfully.');
  } finally {
    console.log('[Runner] Stopping backend server...');
    serverProc.kill();
  }
}

run().catch((err) => {
  console.error('[Runner Error]', err.message);
  process.exit(1);
});
