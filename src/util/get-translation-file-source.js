const path = require('path');

const isJSONFile = context => path.extname(context.filename || context.getFilename()) === '.json';

const INVALID_SOURCE = {
  valid: false,
  source: null,
  sourceFilePath: null,
  sourceStart: null,
  sourceStartLine: null
};

// length of the comment opening token "/*"
const COMMENT_OPENING_LENGTH = 2;

module.exports = ({ context, node }) => {
  if (
    !isJSONFile(context) ||
    !Array.isArray(node.comments) ||
    node.comments.length < 2
  ) {
    // is not a json file or the file
    // has not been through the plugin preprocessor
    return INVALID_SOURCE;
  }

  const sourceComment = node.comments[0];
  const { value: source } = sourceComment;
  const { value: sourceFilePath } = node.comments[1];

  // position of the (trimmed) translation source within the linted text
  const [leadingWhitespace] = (source || '').match(/^\s*/);
  const sourceStart = sourceComment.range[0] + COMMENT_OPENING_LENGTH + leadingWhitespace.length;
  const sourceStartLine = sourceComment.loc.start.line + (leadingWhitespace.match(/\n/g) || []).length;

  // valid source
  return {
    valid: true,
    source: source && source.trim(),
    sourceFilePath: sourceFilePath && sourceFilePath.trim(),
    sourceStart,
    sourceStartLine
  };
};
