const assert = require('assert');
const { readText, fileExists, createSuite } = require('./helpers');

function buildSuite() {
  const suite = createSuite('Phase 3 - Speed');

  suite.test('Meeting list endpoints support pagination (OFFSET / FETCH or page & limit)', () => {
    const virtualCont = readText('zoom-server/controller/virtualMeetCont.js');
    const physicalCont = readText('zoom-server/controller/physicalMeetCont.js');
    const adminCont = readText('zoom-server/controller/adminCont.js');

    const hasPagination = (txt) => /OFFSET\s+@|FETCH\s+NEXT|req\.(query|body)\.(page|limit)/i.test(txt);
    assert(hasPagination(virtualCont), 'virtualMeetCont.js does not have pagination yet');
    assert(hasPagination(physicalCont), 'physicalMeetCont.js does not have pagination yet');
    assert(hasPagination(adminCont), 'adminCont.js does not have pagination yet');
  });

  suite.test('Both frontends lazy-load route screens with React.lazy', () => {
    assert(
      readText('zoom-frontend/src/App.jsx').includes('lazy('),
      'zoom-frontend/src/App.jsx does not use React.lazy yet'
    );
    assert(
      readText('zoom-admin/src/App.jsx').includes('lazy('),
      'zoom-admin/src/App.jsx does not use React.lazy yet'
    );
  });

  suite.test('zoom-frontend index.html no longer loads unused legacy jQuery/amCharts scripts', () => {
    const html = readText('zoom-frontend/index.html');
    assert(!html.includes('amcharts.min.js'), 'zoom-frontend/index.html still loads amcharts.min.js');
    assert(!html.includes('todo.js'), 'zoom-frontend/index.html still loads todo.js');
  });

  suite.test('Shared API client module exists in both frontends', () => {
    const hasFrontendClient =
      fileExists('zoom-frontend/src/utils/api.js') ||
      readText('zoom-frontend/src/utils/axiosAuth.js').includes('axios.create');
    const hasAdminClient =
      fileExists('zoom-admin/src/components/constant/api.js') ||
      readText('zoom-admin/src/components/constant/axiosAuth.js').includes('axios.create');

    assert(hasFrontendClient, 'zoom-frontend shared axios client not created yet');
    assert(hasAdminClient, 'zoom-admin shared axios client not created yet');
  });

  return suite;
}

module.exports = { buildSuite };

if (require.main === module) {
  buildSuite()
    .run()
    .then((res) => process.exit(res.failed ? 1 : 0));
}
