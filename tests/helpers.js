const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SERVER_DIR = path.join(ROOT, 'zoom-server');
const FRONTEND_DIR = path.join(ROOT, 'zoom-frontend');
const ADMIN_DIR = path.join(ROOT, 'zoom-admin');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function fileExists(relPath) {
  return fs.existsSync(path.join(ROOT, relPath));
}

function listCodeFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', 'dist', 'uploads', 'style', 'assets'].includes(entry.name)) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      listCodeFiles(full, out);
    } else if (/\.(js|jsx|mjs|cjs)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

async function withTestServer(fn) {
  const jwtSecret = 'test-secret-for-automated-phase-checks-0123456789abcdef';
  process.env.JWT_SECRET = jwtSecret;
  process.env.JWT_EXPIRES_IN = '1h';
  process.env.CORS_ORIGINS = 'http://localhost:5173,http://localhost:5174';
  process.env.BODY_LIMIT = '2mb';
  process.env.ZOOM_ACCOUNTS = '{"defaultHost":{"clientId":"cid","clientSecret":"csec","accountId":"aid"}}';
  process.env.ZOOM_DEFAULT_HOST_ID = 'defaultHost';

  const app = require(path.join(SERVER_DIR, 'index.js'));
  const server = await new Promise((resolve, reject) => {
    const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
    srv.on('error', reject);
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    return await fn({ baseUrl, jwtSecret, serverDir: SERVER_DIR });
  } finally {
    await new Promise((resolve) => server.close(() => resolve()));
  }
}

function createSuite(title) {
  const checks = [];
  return {
    test(name, fn) {
      checks.push({ name, fn });
    },
    async run() {
      console.log(`\n=== ${title} ===`);
      let passed = 0;
      let failed = 0;
      for (const { name, fn } of checks) {
        try {
          await fn();
          passed += 1;
          console.log(`  [PASS] ${name}`);
        } catch (err) {
          failed += 1;
          console.log(`  [FAIL] ${name}`);
          console.log(`         ${err.message}`);
        }
      }
      console.log(`Result: ${passed}/${checks.length} passed${failed ? ` (${failed} failed)` : ''}`);
      return { title, passed, failed, total: checks.length };
    },
  };
}

module.exports = {
  ROOT,
  SERVER_DIR,
  FRONTEND_DIR,
  ADMIN_DIR,
  readText,
  fileExists,
  listCodeFiles,
  withTestServer,
  createSuite,
};
