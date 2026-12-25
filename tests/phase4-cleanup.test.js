const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { ROOT, readText, fileExists, listCodeFiles, createSuite } = require('./helpers');

function buildSuite() {
  const suite = createSuite('Phase 4 - Cleanup and Bugs');

  suite.test('zoom-frontend Login.jsx does not destructure missing handelSetUserId', () => {
    const login = readText('zoom-frontend/src/components/login/Login.jsx');
    const ctx = readText('zoom-frontend/src/context/LoginContext.jsx');
    if (login.includes('handelSetUserId')) {
      assert(ctx.includes('handelSetUserId'), 'Login.jsx uses handelSetUserId but LoginContext does not provide it');
    }
  });

  suite.test('zoom-admin dashboard export does not shadow meetingType state variable', () => {
    const dash = readText('zoom-admin/src/components/dashboard/dashboard.jsx');
    assert(
      !/let\s+meetingType\b/.test(dash),
      'zoom-admin dashboard.jsx still shadows meetingType with `let meetingType`'
    );
  });

  suite.test('zoom-admin /group route enforces super-admin role (200) in route guard', () => {
    const app = readText('zoom-admin/src/App.jsx');
    const guard = readText('zoom-admin/src/components/protectedroutes/protect.jsx');
    assert(
      app.includes('200') || guard.includes('200') || guard.includes('allowedRoles'),
      'zoom-admin /group route does not enforce role 200 in route guard yet'
    );
  });

  suite.test('Broken orphan page wrappers (EmployeeData, ActivDates) are removed or fixed', () => {
    for (const orphan of [
      'zoom-admin/src/components/Pages/EmployeeData.jsx',
      'zoom-admin/src/components/Pages/ActivDates.jsx',
    ]) {
      if (fileExists(orphan)) {
        const txt = readText(orphan);
        assert(!txt.includes('../EmployeeData/employeeData'), `${orphan} imports missing folder`);
        assert(!txt.includes('../ActivDates/activDates'), `${orphan} imports missing folder`);
      }
    }
  });

  suite.test('Unused backend dependencies (body-parser, googleapis, msnodesqlv8) removed', () => {
    const pkg = JSON.parse(readText('zoom-server/package.json'));
    const deps = pkg.dependencies || {};
    for (const unused of ['body-parser', 'googleapis', 'msnodesqlv8']) {
      assert(!deps[unused], `zoom-server/package.json still lists unused dependency "${unused}"`);
    }
  });

  suite.test('Monolithic source files are split below 800 lines', () => {
    const oversized = [];
    for (const file of listCodeFiles(ROOT)) {
      const lines = fs.readFileSync(file, 'utf8').split('\n').length;
      if (lines > 800) {
        oversized.push(`${path.relative(ROOT, file)} (${lines} lines)`);
      }
    }
    assert.strictEqual(
      oversized.length,
      0,
      `Files still over 800 lines: ${oversized.join(', ')}`
    );
  });

  return suite;
}

module.exports = { buildSuite };

if (require.main === module) {
  buildSuite()
    .run()
    .then((res) => process.exit(res.failed ? 1 : 0));
}
