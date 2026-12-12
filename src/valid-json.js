const { default: parseJson } = require('parse-json');
const { isPlainObject } = require('lodash');
const { default: chalk } = require('chalk');
const requireNoCache = require('./util/require-no-cache');
const getTranslationFileSource = require('./util/get-translation-file-source');

const lineRegex = /line\s+(\d+):?/i;

const validJSON = ([{ linter } = {}], source, sourceStartLine = 1) => {
  const errors = [];
  try {
    let parsed;

    if (linter) {
      // use custom linter
      parsed = requireNoCache(linter)(source);
    } else {
      parsed = parseJson(source);
    }

    if (!isPlainObject(parsed)) {
      throw new SyntaxError('Translation file must be a JSON object.');
    }
  } catch (e) {
    const [, lineNumber = 1] = e.message.match(lineRegex) || [];
    // line numbers reported by the parser are relative to the translation source
    const sourceLine = Math.max(Number.parseInt(lineNumber, 10) || 1, 1);
    errors.push({
      message: `\n${chalk.bold.red('Invalid JSON.')}\n\n${e}`,
      loc: {
        start: {
          line: (sourceStartLine + sourceLine) - 1,
          column: 0
        }
      }
    });
  }
  return errors;
};

module.exports = {
  meta: {
    docs: {
      category: 'Validation',
      description: 'Validates the JSON translation file',
      recommended: true
    },
    schema: [
      {
        properties: {
          linter: {
            type: 'string'
          }
        },
        type: 'object',
        additionalProperties: false
      }
    ]
  },
  create(context) {
    return {
      Program(node) {
        const { valid, source, sourceStartLine } = getTranslationFileSource({
          context,
          node
        });
        if (!valid) {
          return;
        }
        const errors = validJSON(context.options, source, sourceStartLine);
        errors.forEach((error) => {
          context.report(error);
        });
      }
    };
  }
};
