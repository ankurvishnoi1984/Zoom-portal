const assert = require('assert');
const path = require('path');
const {
  ROOT,
  SERVER_DIR,
  readText,
  fileExists,
  listCodeFiles,
  withTestServer,
  createSuite,
} = require('./helpers');

function buildSuite() {
  const suite = createSuite('Phase 1 - Safety');

  suite.test('No hardcoded DB, Zoom, or SMTP secrets remain in JS/JSX files', () => {
    const leakedPatterns = [
      'Dev@2023',
      'qetkjtijntaeatdt',
      'zszcolqkeqlptagp',
      '0U4sezR7180TOQDA1URIX6AamPhGJwrg',
      'FgnJKucg3hKRe2qBRbp6AelGLu0PQYV4',
      'GS6647LvZ2qOY3vCia6gYepTks9f2ivo',
    ];
    for (const file of listCodeFiles(ROOT)) {
      if (path.resolve(file) === path.resolve(__filename)) continue;
      const content = require('fs').readFileSync(file, 'utf8');
      for (const secret of leakedPatterns) {
        assert(
          !content.includes(secret),
          `Found hardcoded secret "${secret}" in ${path.relative(ROOT, file)}`
        );
      }
    }
  });

  suite.test('zoom-server/.gitignore ignores .env, logs, and event.ics', () => {
    const gitignore = readText('zoom-server/.gitignore');
    assert(gitignore.includes('.env'), 'Missing .env in zoom-server/.gitignore');
    assert(gitignore.includes('*.log'), 'Missing *.log in zoom-server/.gitignore');
    assert(gitignore.includes('event.ics'), 'Missing event.ics in zoom-server/.gitignore');
  });

  suite.test('zoom-server/.env.example exists without real secret values', () => {
    assert(fileExists('zoom-server/.env.example'), 'zoom-server/.env.example is missing');
    const example = readText('zoom-server/.env.example');
    for (const key of ['DB_PASSWORD=', 'JWT_SECRET=', 'SMTP_PASS=', 'ZOOM_ACCOUNTS=']) {
      assert(example.includes(key), `Missing ${key} in zoom-server/.env.example`);
    }
    assert(!example.includes('Dev@2023'), '.env.example must not contain real DB password');
  });

  suite.test('Password helper verifies both plain text and bcrypt hashes', async () => {
    const bcrypt = require(path.join(SERVER_DIR, 'node_modules/bcryptjs'));
    const { verifyPassword } = require(path.join(SERVER_DIR, 'utils/password'));

    assert.strictEqual(await verifyPassword('Secret123', 'Secret123'), true);
    assert.strictEqual(await verifyPassword('wrong', 'Secret123'), false);

    const hash = await bcrypt.hash('Secret123', 10);
    assert.strictEqual(await verifyPassword('Secret123', hash), true);
    assert.strictEqual(await verifyPassword('secret123', hash), false);
  });

  suite.test('Login and host controllers do not log request bodies with passwords', () => {
    const authCont = readText('zoom-server/controller/authenticateCont.js');
    const adminCont = readText('zoom-server/controller/adminCont.js');
    const formCont = readText('zoom-server/controller/formCont.js');

    assert(!authCont.includes('JSON.stringify(req.body)'), 'authenticateCont still logs req.body');
    assert(!adminCont.slice(0, 1200).includes('req.body)'), 'adminCont login logs req.body');
    assert(!/console\.log\(\s*req\.body\s*\)/.test(formCont), 'formCont still logs req.body');
  });

  suite.test('Speaker image deletion strips directory traversal with path.basename', () => {
    const speakerCont = readText('zoom-server/controller/speakerDetlCont.js');
    assert(speakerCont.includes('path.basename'), 'speakerDetlCont should sanitize imgname with path.basename');
  });

  suite.test('Zoom token middleware stops request with 502 instead of calling next() on error', () => {
    const zoomMw = readText('zoom-server/middleware/authenticate.js');
    assert(zoomMw.includes('res.status(502)'), 'Zoom middleware must return 502 on OAuth failure');
  });

  suite.test('Live API enforces JWT auth, role checks, CORS, upload filter, and static CORP header', async () => {
    const jwt = require(path.join(SERVER_DIR, 'node_modules/jsonwebtoken'));

    await withTestServer(async ({ baseUrl, jwtSecret }) => {
      // 1. Missing token -> 401
      const noTokenRes = await fetch(`${baseUrl}/virtualMeet/getTotalMeet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      assert.strictEqual(noTokenRes.status, 401, 'Expected 401 when token is missing');

      // 2. Invalid token -> 401
      const badTokenRes = await fetch(`${baseUrl}/virtualMeet/getMeeting`, {
        headers: { Authorization: 'Bearer invalid.token.value' },
      });
      assert.strictEqual(badTokenRes.status, 401, 'Expected 401 when token is invalid');

      // 3. Coordinator user token on /admin/* -> 403
      const userToken = jwt.sign({ type: 'user', id: 10, role: '101' }, jwtSecret);
      const userOnAdminRes = await fetch(`${baseUrl}/admin/getVirtualMeetingCount`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}`, 'Content-Type': 'application/json' },
        body: '{}',
      });
      assert.strictEqual(userOnAdminRes.status, 403, 'Expected 403 for user token on /admin/*');

      // 4. Client admin (201) on super-admin route /auth/addClient -> 403
      const clientAdminToken = jwt.sign(
        { type: 'admin', id: 2, role: 201, clientId: 5, departmentId: 7 },
        jwtSecret
      );
      const addClientRes = await fetch(`${baseUrl}/auth/addClient`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${clientAdminToken}`, 'Content-Type': 'application/json' },
        body: '{}',
      });
      assert.strictEqual(addClientRes.status, 403, 'Expected 403 for role 201 on /auth/addClient');

      // 5. CORS allows configured origin and omits header for untrusted origin
      const allowedCors = await fetch(`${baseUrl}/auth/login`, {
        method: 'OPTIONS',
        headers: {
          Origin: 'http://localhost:5173',
          'Access-Control-Request-Method': 'POST',
        },
      });
      assert.strictEqual(
        allowedCors.headers.get('access-control-allow-origin'),
        'http://localhost:5173'
      );

      const blockedCors = await fetch(`${baseUrl}/auth/login`, {
        method: 'OPTIONS',
        headers: {
          Origin: 'https://untrusted.example.com',
          'Access-Control-Request-Method': 'POST',
        },
      });
      assert.strictEqual(blockedCors.headers.get('access-control-allow-origin'), null);

      // 6. Disallowed upload file type (.txt) rejected with 400
      const form = new FormData();
      form.append('image', new Blob(['not an image'], { type: 'text/plain' }), 'bad.txt');
      const uploadRes = await fetch(`${baseUrl}/speaker/addSpeaker`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${userToken}` },
        body: form,
      });
      assert.strictEqual(uploadRes.status, 400, 'Expected 400 for non-image upload');

      // 7. Static poster image works without token and sets cross-origin CORP header
      const imgRes = await fetch(`${baseUrl}/uploads/poster/poster1.jpg`);
      assert.strictEqual(imgRes.status, 200, 'Expected static poster1.jpg to return 200');
      assert.strictEqual(
        imgRes.headers.get('cross-origin-resource-policy'),
        'cross-origin'
      );
    });
  });

  suite.test('Both frontends store token, attach Authorization header, and clear session on logout', () => {
    assert(fileExists('zoom-frontend/src/utils/axiosAuth.js'), 'Missing zoom-frontend axiosAuth.js');
    assert(fileExists('zoom-admin/src/components/constant/axiosAuth.js'), 'Missing zoom-admin axiosAuth.js');

    assert(readText('zoom-frontend/src/main.jsx').includes('axiosAuth'), 'zoom-frontend main.jsx must import axiosAuth');
    assert(readText('zoom-admin/src/main.jsx').includes('axiosAuth'), 'zoom-admin main.jsx must import axiosAuth');

    assert(readText('zoom-frontend/src/components/login/Login.jsx').includes("setItem('token'"), 'zoom-frontend Login must store token');
    assert(readText('zoom-admin/src/components/login/login.jsx').includes('setItem("token"'), 'zoom-admin login must store token');

    assert(readText('zoom-frontend/src/protectedroutes/protect.jsx').includes("getItem('token')"), 'zoom-frontend guard must check token');
    assert(readText('zoom-admin/src/components/protectedroutes/protect.jsx').includes("getItem('token')"), 'zoom-admin guard must check token');

    assert(readText('zoom-admin/src/components/navbar/navbar.jsx').includes('sessionStorage.clear()'), 'zoom-admin logout must clear sessionStorage');
  });

  return suite;
}

module.exports = { buildSuite };

if (require.main === module) {
  buildSuite()
    .run()
    .then((res) => process.exit(res.failed ? 1 : 0));
}
