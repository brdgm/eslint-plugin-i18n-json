/*
  Smoke test using the Node.js test runner, without Jest.

  Jest supports loading ESM-only dependencies via require(esm) only on Node.js >= 24.9,
  this test verifies the plugin works on all supported Node.js versions.

  Run with: node --test test/smoke.js
*/
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { Linter } = require('eslint');
const plugin = require('..');
const formatter = require('../formatter');

const FILENAME = 'translations/en.json';
const REFERENCE_FILE = path.resolve(__dirname, 'fixtures', 'reference.json');

const config = [{
  files: ['**/*.json'],
  plugins: { 'i18n-json': plugin },
  processor: {
    meta: { name: '.json' },
    ...plugin.processors['.json']
  },
  rules: {
    ...plugin.configs.recommended.rules,
    'i18n-json/identical-keys': [2, { filePath: REFERENCE_FILE }],
    'i18n-json/identical-placeholders': [2, { filePath: REFERENCE_FILE }]
  }
}];

describe('eslint-plugin-i18n-json smoke test', () => {
  it('reports problems of all rules', () => {
    const messages = new Linter().verify('{\n  "b": "B",\n  "a": "A {x}",\n  "c": "{"\n}\n', config, FILENAME);
    assert.deepEqual(messages.map(({ ruleId, line, column }) => ({ ruleId, line, column })), [
      { ruleId: 'i18n-json/valid-message-syntax', line: 1, column: 1 },
      { ruleId: 'i18n-json/sorted-keys', line: 1, column: 1 },
      { ruleId: 'i18n-json/identical-keys', line: 1, column: 1 },
      { ruleId: 'i18n-json/identical-placeholders', line: 1, column: 1 }
    ]);
    assert.match(messages[0].message, /EXPECT_ARGUMENT_CLOSING_BRACE/);
    assert.match(messages[2].message, /Expected[\s\S]*Received/);
    assert.match(messages[3].message, /Placeholders don't match/);
  });

  it('reports invalid json', () => {
    const messages = new Linter().verify('{\n  "a": \n}\n', config, FILENAME);
    assert.equal(messages.length, 1);
    assert.equal(messages[0].ruleId, 'i18n-json/valid-json');
    assert.match(messages[0].message, /Invalid JSON\./);
  });

  it('sorts keys with --fix', () => {
    const { output } = new Linter().verifyAndFix('\n{\n  "b": "B",\n  "a": "A"\n}\n', [{
      ...config[0],
      rules: { 'i18n-json/sorted-keys': 2 }
    }], FILENAME);
    assert.equal(output, '\n{\n  "a": "A",\n  "b": "B"\n}\n');
  });

  it('formats lint results', () => {
    const output = formatter([{
      filePath: path.join(process.cwd(), FILENAME),
      errorCount: 1,
      warningCount: 0,
      messages: [{ ruleId: 'i18n-json/valid-json', severity: 2, message: 'Invalid JSON.' }]
    }]);
    assert.match(output, /Invalid JSON\./);
    assert.match(output, /1 ERROR/);
  });
});
