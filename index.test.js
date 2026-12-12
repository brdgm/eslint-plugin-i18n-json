const path = require('path');
const { Linter } = require('eslint');
const plugin = require('./index');

const processor = plugin.processors['.json'];
const FILENAME = path.join('path', 'to', 'file.json');
const REFERENCE_FILE = path.resolve(__dirname, 'test', 'fixtures', 'reference.json');

const IS_LEGACY_ESLINT = Number.parseInt(Linter.version, 10) < 9;

// flat config (ESLint >= 9), as documented in the README
const createFlatConfig = rules => [{
  files: ['**/*.json'],
  plugins: { 'i18n-json': plugin },
  processor: {
    meta: { name: '.json' },
    ...processor
  },
  rules
}];

// eslintrc config (ESLint 8)
const createLegacyLinter = () => {
  const linter = new Linter();
  Object.keys(plugin.rules).forEach((ruleName) => {
    linter.defineRule(`i18n-json/${ruleName}`, plugin.rules[ruleName]);
  });
  return linter;
};
const legacyOptions = {
  filename: FILENAME,
  preprocess: source => processor.preprocess(source, FILENAME),
  postprocess: messages => processor.postprocess(messages, FILENAME),
  // the eslint cli lints the code blocks of all configured file extensions
  filterCodeBlock: () => true
};

const lint = (source, rules) => (IS_LEGACY_ESLINT
  ? createLegacyLinter().verify(source, { rules }, legacyOptions)
  : new Linter().verify(source, createFlatConfig(rules), FILENAME));
const lintAndFix = (source, rules) => (IS_LEGACY_ESLINT
  ? createLegacyLinter().verifyAndFix(source, { rules }, legacyOptions)
  : new Linter().verifyAndFix(source, createFlatConfig(rules), FILENAME));

// custom linter reporting a syntax error on line 3 of the json
const validJsonWithLineRule = {
  'i18n-json/valid-json': [2, { linter: path.resolve(__dirname, 'test', 'fixtures', 'json-linter-line-3.js') }]
};

const sortedKeysRule = { 'i18n-json/sorted-keys': [2, { order: 'asc', indentSpaces: 2 }] };

describe('processor', () => {
  describe('sorted-keys autofix', () => {
    it('sorts the keys of a file without leading whitespace', () => {
      const source = '{\n  "b": "B",\n  "a": "A"\n}\n';
      const { output, messages } = lintAndFix(source, sortedKeysRule);
      expect(messages).toEqual([]);
      expect(output).toBe('{\n  "a": "A",\n  "b": "B"\n}\n');
    });

    it('sorts the keys of a file with leading whitespace without corrupting it', () => {
      const source = '\n\n  {\n  "b": "B",\n  "a": "A"\n}\n';
      const { output, messages } = lintAndFix(source, sortedKeysRule);
      expect(messages).toEqual([]);
      expect(output).toBe('\n\n  {\n  "a": "A",\n  "b": "B"\n}\n');
      expect(() => JSON.parse(output)).not.toThrow();
    });

    it('sorts the keys of a file with CRLF line endings and trailing whitespace', () => {
      const source = '\r\n{\r\n  "b": "B",\r\n  "a": "A"\r\n}\r\n\r\n';
      const { output } = lintAndFix(source, sortedKeysRule);
      expect(output).toBe('\r\n{\n  "a": "A",\n  "b": "B"\n}\r\n\r\n');
    });

    it('does not change a sorted file', () => {
      const source = '\n{\n  "a": "A",\n  "b": "B"\n}\n';
      const { output, fixed } = lintAndFix(source, sortedKeysRule);
      expect(fixed).toBe(false);
      expect(output).toBe(source);
    });
  });

  describe('report locations', () => {
    it('reports file level problems at line 1, column 1', () => {
      const messages = lint('{\n  "b": "B",\n  "a": "A {x}",\n  "c": "{"\n}\n', {
        'i18n-json/sorted-keys': 2,
        'i18n-json/valid-message-syntax': [2, { syntax: 'icu' }],
        'i18n-json/identical-keys': [2, { filePath: REFERENCE_FILE }],
        'i18n-json/identical-placeholders': [2, { filePath: REFERENCE_FILE }]
      });
      expect(messages.map(({ ruleId, line, column }) => ({ ruleId, line, column }))).toEqual([
        { ruleId: 'i18n-json/sorted-keys', line: 1, column: 1 },
        { ruleId: 'i18n-json/valid-message-syntax', line: 1, column: 1 },
        { ruleId: 'i18n-json/identical-keys', line: 1, column: 1 },
        { ruleId: 'i18n-json/identical-placeholders', line: 1, column: 1 }
      ]);
    });

    it('reports rule configuration problems at line 1, column 1', () => {
      const messages = lint('{}', {
        'i18n-json/valid-message-syntax': [2, {}],
        'i18n-json/identical-keys': [2, {}],
        'i18n-json/identical-placeholders': [2, {}]
      });
      expect(messages).toHaveLength(3);
      messages.forEach(({ line, column }) => {
        expect(line).toBe(1);
        expect(column).toBe(1);
      });
    });

    it('reports invalid json at the line of the syntax error', () => {
      const messages = lint('{\n  "a": "A",\n  "b": \n}\n', validJsonWithLineRule);
      expect(messages).toHaveLength(1);
      expect(messages[0]).toMatchObject({ line: 3, column: 1 });
    });

    it('reports invalid json at the line of the syntax error in a file with leading whitespace', () => {
      const messages = lint('\n\n{\n  "a": "A",\n  "b": \n}\n', validJsonWithLineRule);
      expect(messages).toHaveLength(1);
      expect(messages[0]).toMatchObject({ line: 5, column: 1 });
    });

    it('reports invalid json without a line number at the start of the json', () => {
      const messages = lint('\n"just a string"\n', { 'i18n-json/valid-json': 2 });
      expect(messages).toHaveLength(1);
      expect(messages[0]).toMatchObject({ line: 2, column: 1 });
    });
  });

  describe('postprocess', () => {
    it('maps fix ranges from the preprocessed text back to the original file', () => {
      const error = { message: 'fixable', fix: { range: [3, 10], text: 'x' } };
      expect(processor.postprocess([[error]], FILENAME)).toEqual([
        { message: 'fixable', fix: { range: [0, 7], text: 'x' } }
      ]);
      // original message is not modified
      expect(error.fix.range).toEqual([3, 10]);
    });

    it('keeps messages without fixes unchanged', () => {
      const error = { message: 'not fixable', line: 1, column: 1 };
      expect(processor.postprocess([[error]], FILENAME)).toEqual([error]);
    });
  });
});
