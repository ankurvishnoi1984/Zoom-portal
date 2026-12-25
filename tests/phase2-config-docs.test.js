const assert = require('assert');
const { readText, fileExists, createSuite } = require('./helpers');

function buildSuite() {
  const suite = createSuite('Phase 2 - Config and Docs');

  suite.test('zoom-frontend reads API_URL from import.meta.env.VITE_API_URL', () => {
    const content = readText('zoom-frontend/src/utils/constant.js');
    assert(
      content.includes('import.meta.env.VITE_API_URL'),
      'zoom-frontend constant.js must use import.meta.env.VITE_API_URL'
    );
    assert(
      !content.includes('netcastautomationapi.netcastservice.online'),
      'zoom-frontend constant.js should not hardcode the live URL'
    );
  });

  suite.test('zoom-admin reads BASEURL from import.meta.env.VITE_API_URL', () => {
    const content = readText('zoom-admin/src/components/constant/constant.js');
    assert(
      content.includes('import.meta.env.VITE_API_URL'),
      'zoom-admin constant.js must use import.meta.env.VITE_API_URL'
    );
    assert(
      !content.includes('kotak1.netcastservice.co.in'),
      'zoom-admin constant.js should not hardcode old client URLs'
    );
  });

  suite.test('.env.example exists in all 3 apps with expected keys', () => {
    assert(fileExists('zoom-server/.env.example'), 'Missing zoom-server/.env.example');
    assert(fileExists('zoom-frontend/.env.example'), 'Missing zoom-frontend/.env.example');
    assert(fileExists('zoom-admin/.env.example'), 'Missing zoom-admin/.env.example');

    assert(readText('zoom-server/.env.example').includes('PORT='), 'zoom-server/.env.example missing PORT=');
    assert(readText('zoom-frontend/.env.example').includes('VITE_API_URL='), 'zoom-frontend/.env.example missing VITE_API_URL=');
    assert(readText('zoom-admin/.env.example').includes('VITE_API_URL='), 'zoom-admin/.env.example missing VITE_API_URL=');
  });

  suite.test('.gitignore in all 3 apps ignores .env and keeps .env.example trackable', () => {
    for (const app of ['zoom-server', 'zoom-frontend', 'zoom-admin']) {
      const gi = readText(`${app}/.gitignore`);
      assert(gi.includes('.env'), `${app}/.gitignore must ignore .env`);
      assert(gi.includes('!.env.example'), `${app}/.gitignore must allow !.env.example`);
    }
  });

  suite.test('zoom-server reads PORT from process.env.PORT', () => {
    const serverIndex = readText('zoom-server/index.js');
    assert(serverIndex.includes('process.env.PORT'), 'zoom-server/index.js must use process.env.PORT');
  });

  suite.test('Real README.md exists at root and in each app (not default Vite template)', () => {
    const readmes = [
      'README.md',
      'zoom-server/README.md',
      'zoom-frontend/README.md',
      'zoom-admin/README.md',
    ];
    for (const rel of readmes) {
      assert(fileExists(rel), `Missing ${rel}`);
      const text = readText(rel);
      assert(
        !text.includes('This template provides a minimal setup to get React working in Vite'),
        `${rel} is still the default Vite template`
      );
      assert(text.length > 300, `${rel} is too short to be complete documentation`);
    }

    assert(readText('README.md').includes('200'), 'Root README should document admin role 200');
    assert(readText('README.md').includes('101'), 'Root README should document coordinator role 101');
    assert(readText('zoom-frontend/README.md').includes('VITE_API_URL'), 'zoom-frontend README must document VITE_API_URL');
    assert(readText('zoom-admin/README.md').includes('VITE_API_URL'), 'zoom-admin README must document VITE_API_URL');
    assert(readText('zoom-server/README.md').includes('JWT_SECRET'), 'zoom-server README must document JWT_SECRET');
  });

  return suite;
}

module.exports = { buildSuite };

if (require.main === module) {
  buildSuite()
    .run()
    .then((res) => process.exit(res.failed ? 1 : 0));
}
