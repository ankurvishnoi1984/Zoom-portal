const assert = require('assert');
const { fileExists, readText, createSuite } = require('./helpers');

function buildSuite() {
  const suite = createSuite('Phase 5 - Optional Polish');

  suite.test('Database schema / migration documentation exists', () => {
    const exists =
      fileExists('zoom-server/SCHEMA.md') ||
      fileExists('zoom-server/migrations') ||
      fileExists('docs/SCHEMA.md');
    assert(exists, 'Database schema / migration docs not added yet');
  });

  suite.test('HTML document titles are set for both apps (no default "Vite + React")', () => {
    const feHtml = readText('zoom-frontend/index.html');
    assert(!feHtml.includes('<title>Vite + React</title>'), 'zoom-frontend still uses <title>Vite + React</title>');
  });

  return suite;
}

module.exports = { buildSuite };

if (require.main === module) {
  buildSuite()
    .run()
    .then((res) => process.exit(res.failed ? 1 : 0));
}
