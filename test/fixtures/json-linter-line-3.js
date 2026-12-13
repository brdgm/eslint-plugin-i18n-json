// custom json linter, which reports a syntax error on line 3
module.exports = () => {
  throw new SyntaxError('line 3: invalid json syntax');
};
