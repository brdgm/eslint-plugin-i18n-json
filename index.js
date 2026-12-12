/* eslint-disable global-require */

// the preprocessor wraps the json source into a comment,
// prefixed with this string
const SOURCE_PREFIX = '/* ';

// fixes are reported on the preprocessed text, map them back to the original file
const mapFix = error => (error.fix ? Object.assign({}, error, {
  fix: Object.assign({}, error.fix, {
    range: error.fix.range.map(index => Math.max(index - SOURCE_PREFIX.length, 0))
  })
}) : error);

module.exports = {
  rules: {
    'valid-json': require('./src/valid-json'),
    'valid-message-syntax': require('./src/valid-message-syntax'),
    'identical-keys': require('./src/identical-keys'),
    'sorted-keys': require('./src/sorted-keys'),
    'identical-placeholders': require('./src/identical-placeholders')
  },
  processors: {
    '.json': {
      preprocess: (source, filePath) =>
        // augment the json into a comment
        // along with the source path :D
        // so we can pass it to the rules

        // note: due to the spaced comment rule, include
        // spaced comments

        // leading whitespace is kept, so that positions
        // in the preprocessed text map to the original file
        [`${SOURCE_PREFIX}${source.replace(/\s+$/, '')} *//* ${filePath.trim()} */\n`],
      // since we only return one line in the preprocess step,
      // we only care about the first array of errors
      postprocess: ([errors]) => errors.map(mapFix),
      supportsAutofix: true
    }
  },
  configs: {
    recommended: {
      plugins: ['i18n-json'],
      rules: {
        'i18n-json/valid-message-syntax': [
          2,
          {
            syntax: 'icu' // default syntax
          }
        ],
        'i18n-json/valid-json': 2,
        'i18n-json/sorted-keys': [
          2,
          {
            order: 'asc',
            indentSpaces: 2
          }
        ],
        'i18n-json/identical-keys': 0,
        'i18n-json/identical-placeholders': 0
      }
    }
  }
};
