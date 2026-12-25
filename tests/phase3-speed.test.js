const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { ROOT, SERVER_DIR, readText, fileExists, createSuite } = require('./helpers');

function buildSuite() {
  const suite = createSuite('Phase 3 - Speed');

  suite.test('Pagination helper builds OFFSET/FETCH SQL and extracts metadata cleanly', () => {
    const { applyPagination, extractPagination } = require(path.join(SERVER_DIR, 'utils/pagination'));

    // Unpaginated call leaves query untouched (for Excel full-export calls)
    const unpaged = applyPagination(
      { input() {} },
      'SELECT WcCode, Title FROM Webcast_Mst ORDER BY WcCode DESC',
      { body: {} }
    );
    assert.strictEqual(unpaged.isPaginated, false);
    assert(!unpaged.query.includes('OFFSET'));

    // Paginated call injects COUNT(*) OVER(), binds @offset/@limit, and adds OFFSET/FETCH
    const bound = {};
    const paged = applyPagination(
      { input: (k, _t, v) => { bound[k] = v; } },
      'SELECT WcCode, Title FROM Webcast_Mst WHERE EventStatus = @y',
      { body: { page: 3, limit: 20 } },
      'WcCode DESC'
    );
    assert.strictEqual(paged.isPaginated, true);
    assert.strictEqual(bound.offset, 40);
    assert.strictEqual(bound.limit, 20);
    assert(paged.query.includes('COUNT(*) OVER() AS __totalCount'));
    assert(paged.query.includes('ORDER BY WcCode DESC OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY'));

    const extracted = extractPagination(
      [
        { __totalCount: 45, WcCode: 10, Title: 'Meet A' },
        { __totalCount: 45, WcCode: 9, Title: 'Meet B' },
      ],
      paged
    );
    assert.strictEqual(extracted.rows.length, 2);
    assert.strictEqual(extracted.rows[0].__totalCount, undefined);
    assert.strictEqual(extracted.pagination.totalCount, 45);
    assert.strictEqual(extracted.pagination.totalPages, 3);
    assert.strictEqual(extracted.pagination.hasMore, false);
  });

  suite.test('Meeting list endpoints wire applyPagination and extractPagination', () => {
    for (const rel of [
      'zoom-server/controller/virtualMeetCont.js',
      'zoom-server/controller/physicalMeetCont.js',
      'zoom-server/controller/adminCont.js',
    ]) {
      const txt = readText(rel);
      assert(txt.includes('applyPagination('), `${rel} must call applyPagination`);
      assert(txt.includes('extractPagination('), `${rel} must call extractPagination`);
    }
  });

  suite.test('Dashboards and SummaryReport request paginated pages and lazy-load xlsx on download', () => {
    const feDash = readText('zoom-frontend/src/components/dashboard/Dashboard.jsx');
    const adminSummary = readText('zoom-admin/src/components/SummaryReport/SummaryReport.jsx');
    const adminDash = readText('zoom-admin/src/components/dashboard/dashboard.jsx');

    assert(feDash.includes('limit: PAGE_SIZE'), 'zoom-frontend Dashboard must send limit: PAGE_SIZE');
    assert(adminSummary.includes('limit: PAGE_SIZE'), 'zoom-admin SummaryReport must send limit: PAGE_SIZE');

    assert(!feDash.includes("from 'xlsx/xlsx.mjs'"), 'zoom-frontend Dashboard should dynamically import xlsx');
    assert(feDash.includes("import('xlsx/xlsx.mjs')"), 'zoom-frontend Dashboard should dynamically import xlsx');
    assert(adminSummary.includes('import("xlsx/xlsx.mjs")'), 'SummaryReport should dynamically import xlsx');
    assert(adminDash.includes('import("xlsx/xlsx.mjs")'), 'zoom-admin dashboard should dynamically import xlsx');
  });

  suite.test('Both frontends lazy-load route screens with React.lazy + Suspense', () => {
    const feApp = readText('zoom-frontend/src/App.jsx');
    const adminApp = readText('zoom-admin/src/App.jsx');

    assert(feApp.includes('lazy(') && feApp.includes('<Suspense'), 'zoom-frontend App.jsx must use React.lazy + Suspense');
    assert(adminApp.includes('lazy(') && adminApp.includes('<Suspense'), 'zoom-admin App.jsx must use React.lazy + Suspense');
  });

  suite.test('Unused legacy scripts and ~30 MB of unused vendor directories are removed', () => {
    const feHtml = readText('zoom-frontend/index.html');
    const adminHtml = readText('zoom-admin/index.html');

    assert(!feHtml.includes('/assets/js/'), 'zoom-frontend/index.html must not load legacy /assets/js/ scripts');
    assert(!feHtml.includes('amcharts'), 'zoom-frontend/index.html must not load amcharts');
    assert(!adminHtml.includes('/style/vendor/'), 'zoom-admin/index.html should import CSS via Vite instead of /style/ link');

    for (const removedDir of [
      'zoom-frontend/assets/pages',
      'zoom-frontend/assets/js',
      'zoom-frontend/assets/scss',
      'zoom-admin/style/vendor/bootstrap',
      'zoom-admin/style/vendor/chart.js',
      'zoom-admin/style/vendor/datatables',
      'zoom-admin/style/vendor/jquery',
      'zoom-admin/style/vendor/fontawesome-free/svgs',
    ]) {
      assert(!fileExists(removedDir), `Unused vendor directory still exists: ${removedDir}`);
    }
  });

  suite.test('All Vite-imported stylesheets resolve local font/asset URLs with zero missing files', () => {
    const cssFiles = [
      'zoom-frontend/assets/css/bootstrap/css/bootstrap.min.css',
      'zoom-frontend/assets/icon/themify-icons/themify-icons.css',
      'zoom-frontend/assets/icon/font-awesome/css/font-awesome.min.css',
      'zoom-frontend/assets/icon/icofont/css/icofont.css',
      'zoom-frontend/assets/css/style.css',
      'zoom-admin/style/css/sb-admin-2.min.css',
      'zoom-admin/style/vendor/fontawesome-free/css/all.min.css',
    ];
    const urlRegex = /url\(["']?([^"')]+)["']?\)/g;
    for (const rel of cssFiles) {
      const full = path.join(ROOT, rel);
      const base = path.dirname(full);
      const css = fs.readFileSync(full, 'utf8');
      let match;
      while ((match = urlRegex.exec(css)) !== null) {
        const u = match[1];
        if (u.startsWith('data:') || u.startsWith('http') || u.startsWith('#')) continue;
        const clean = u.split('?')[0].split('#')[0];
        assert(
          fs.existsSync(path.join(base, clean)),
          `Broken asset reference "${u}" in ${rel}`
        );
      }
    }
  });

  suite.test('Shared axios API client exists in both frontends', () => {
    assert(fileExists('zoom-frontend/src/utils/api.js'), 'Missing zoom-frontend/src/utils/api.js');
    assert(fileExists('zoom-admin/src/components/constant/api.js'), 'Missing zoom-admin/src/components/constant/api.js');
    assert(readText('zoom-frontend/src/utils/api.js').includes('axios.create'), 'zoom-frontend api.js must use axios.create');
    assert(readText('zoom-admin/src/components/constant/api.js').includes('axios.create'), 'zoom-admin api.js must use axios.create');
  });

  return suite;
}

module.exports = { buildSuite };

if (require.main === module) {
  buildSuite()
    .run()
    .then((res) => process.exit(res.failed ? 1 : 0));
}
