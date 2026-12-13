# eslint-plugin-i18n-json

[![Latest npm version](https://img.shields.io/npm/v/@brdgm/eslint-plugin-i18n-json.svg)](https://www.npmjs.com/package/@brdgm/eslint-plugin-i18n-json)
[![Build Status](https://github.com/brdgm/eslint-plugin-i18n-json/actions/workflows/build.yml/badge.svg?branch=develop)](https://github.com/brdgm/eslint-plugin-i18n-json/actions/workflows/build.yml)

> Fully extendable eslint plugin for JSON i18n translation files.

This project is a fork of
[GoDaddy's eslint-plugin-i18n-json](https://github.com/godaddy/eslint-plugin-i18n-json),
maintained independently by [brdgm](https://github.com/brdgm) and published on npm as
`@brdgm/eslint-plugin-i18n-json`. Please open issues and pull requests (targeting the
`develop` branch) in [brdgm/eslint-plugin-i18n-json](https://github.com/brdgm/eslint-plugin-i18n-json).

<p align="center">
  <img src="assets/logo-transparent.png" width="400" alt="logo"/>
</p>

## Table of Contents

- [Features](#features-)
- [Requirements](#requirements)
- [Getting Started](#getting-started)
- [ESLint 8 (`.eslintrc`)](#eslint-8-eslintrc)
- [Examples](#examples)
- [Rules](#rules)
  - [i18n-json/valid-json](#i18n-jsonvalid-json)
  - [i18n-json/valid-message-syntax](#i18n-jsonvalid-message-syntax)
  - [i18n-json/identical-keys](#i18n-jsonidentical-keys)
  - [i18n-json/sorted-keys](#i18n-jsonsorted-keys)
  - [i18n-json/identical-placeholders](#i18n-jsonidentical-placeholders)
- [Settings](#settings)
  - [i18n-json/ignore-keys](#i18n-jsonignore-keys)
- [Changelog](#changelog)
- [Special Thanks](#special-thanks-)
- [License](#license-)

## Features 🚀

- lint JSON translation files (`i18n-json/valid-json`), with support for a custom linter
- validate the syntax of each message (`i18n-json/valid-message-syntax`), ICU message syntax by default, any other syntax through custom validators
- ensure translation files have identical keys (`i18n-json/identical-keys`), with support for custom mappings and on-the-fly key structure generation
- sort translation keys through ESLint autofix (`i18n-json/sorted-keys`), with support for custom sort functions
- ensure translation files have identical placeholders (`i18n-json/identical-placeholders`)
- ignore certain keys, e.g. metadata keys or translations in progress (setting `i18n-json/ignore-keys`)
- **any level of nesting** in the translation files is supported (`.` in key names is escaped)
- a custom report formatter which handles the multi-line lint messages of this plugin well

## Requirements

- ESLint >= 8.0.0
- Node.js >= 22.13.0

## Getting Started

Let's say your project has the following translation files:

```
translations
├── en-US
│   └── index.json
└── es-MX
    └── index.json
```

1. Install ESLint and the plugin:

   ```bash
   npm install --save-dev eslint @brdgm/eslint-plugin-i18n-json
   ```

2. Configure the plugin for your translation files in `eslint.config.mjs` (or `eslint.config.js` if your package uses `"type": "module"`).
   The `.json` processor is required, it passes the translation files to the rules.

   ```javascript
   // eslint.config.mjs
   import i18nJsonPlugin from '@brdgm/eslint-plugin-i18n-json';

   export default [
     {
       files: ['translations/**/*.json'],
       plugins: { 'i18n-json': i18nJsonPlugin },
       processor: {
         meta: { name: '.json' },
         ...i18nJsonPlugin.processors['.json'],
       },
       rules: {
         // valid-json, valid-message-syntax (ICU) and sorted-keys
         ...i18nJsonPlugin.configs.recommended.rules,
         // override or add rules here, see "Rules" below
       },
     },
   ];
   ```

3. Add a lint script to your `package.json`. `--fix` is required to sort the translation keys automatically.
   The optional custom formatter displays the lint messages of this plugin better than ESLint's default formatter.

   ```json
   {
     "scripts": {
       "lint": "eslint --fix --format ./node_modules/@brdgm/eslint-plugin-i18n-json/formatter.js translations/"
     }
   }
   ```

4. Run `npm run lint`.

   *Example output for an invalid ICU message syntax:*

   ![](assets/invalid-icu-syntax-screenshot.png)

### Migrating from `eslint-plugin-i18n-json`

If your configuration refers to the package name `eslint-plugin-i18n-json` (e.g. imports, `.eslintrc` files or formatter paths),
you can install this fork with an npm alias instead:

```bash
npm install --save-dev eslint-plugin-i18n-json@npm:@brdgm/eslint-plugin-i18n-json
```

## ESLint 8 (`.eslintrc`)

ESLint 8 with the legacy `.eslintrc` configuration is still supported. The plugin must be installed with the
npm alias shown above, so ESLint finds it by the plugin name `i18n-json`.
The `.json` processor is applied automatically.

```javascript
// .eslintrc.js
module.exports = {
  extends: ['plugin:i18n-json/recommended'],
  rules: {
    // override or add rules here, see "Rules" below
  },
};
```

```json
{
  "scripts": {
    "lint": "eslint --fix --ext .json --format ./node_modules/eslint-plugin-i18n-json/formatter.js translations/"
  }
}
```

## Examples

Check out the [examples](examples/) folder for complete project setups:

- [Basic Setup](examples/simple)
- [Custom Message Syntax](examples/custom-message-syntax)
- [Custom Sorting Function For Keys](examples/custom-sort)
- [Identical Keys](examples/identical-keys-simple)
- [Identical Keys with Multiple Files Per Locale](examples/multiple-files-per-locale)
- [Ignoring Keys](examples/ignore-keys)

## Rules

The rule configurations below work in both the flat config (`rules` of the config object) and `.eslintrc` files.
Options which point to files expect absolute paths, e.g. `path.resolve(import.meta.dirname, 'path/to/file.js')`.

### i18n-json/valid-json

- validates that each translation file is valid JSON and contains a JSON object
- built-in linter uses [`parse-json`](https://github.com/sindresorhus/parse-json)
- enabled in the recommended config (severity: error)
- **options**
  - `linter`: String (optional). Absolute path to a module which exports a custom JSON linting function
    `Function(source: String)`. It is passed the source of the translation file and **should throw an error**
    on invalid input, just like `JSON.parse`.

```javascript
'i18n-json/valid-json': [2, {
  linter: path.resolve('path/to/custom-linter.js'),
}],
```

```javascript
// custom-linter.js
module.exports = (source) => {
  if (isBad(source)) {
    throw new SyntaxError('invalid syntax');
  }
};
```

*Example output for invalid JSON:*

![](assets/invalid-json-screenshot.png)

### i18n-json/valid-message-syntax

- validates the syntax of each translation message
- enabled in the recommended config with ICU message syntax validation (using [`@formatjs/icu-messageformat-parser`](https://formatjs.github.io/docs/intl-messageformat-parser/)) (severity: error)
- **options**
  - `syntax`: String (optional, default: `icu`)
    - a built-in validator: `icu` or `non-empty-string`
    - or an absolute path to a module which exports a custom validator function `Function(message: String, key: String)`.
      It is invoked with each message and its key and **should throw an error** on invalid syntax.

```javascript
'i18n-json/valid-message-syntax': [2, {
  syntax: 'non-empty-string',
}],
```

```javascript
'i18n-json/valid-message-syntax': [2, {
  syntax: path.resolve('path/to/custom-syntax-validator.js'),
}],
```

```javascript
// custom-syntax-validator.js
module.exports = (message, key) => {
  // each message should be in all caps.
  if (message !== message.toUpperCase()) {
    throw new SyntaxError('MESSAGE MUST BE IN ALL CAPS!');
  }
};
```

*Output of the [custom message syntax](examples/custom-message-syntax) example, where each message must start with the word 'PIZZA':*

![](assets/invalid-custom-syntax-screenshot.png)

### i18n-json/identical-keys

- compares the key structure of each translation file with a reference translation file
- off by default, enable it by specifying the `filePath` option
- **options**
  - `filePath`: String | Object (required)
    - the absolute path to the reference translation file
    - or an object which maps file name suffixes to absolute paths of reference translation files.
      The reference file is chosen by a **suffix** match on the path of the current file.
    - or the absolute path to a module which exports a function generating the reference key structure on the fly:
      `Function(translations: Object, currentFileAbsolutePath: String): Object`

```javascript
'i18n-json/identical-keys': [2, {
  filePath: path.resolve('translations/en-US/index.json'),
}],
```

```javascript
'i18n-json/identical-keys': [2, {
  filePath: {
    'login.json': path.resolve('translations/en-US/login.json'),
    'search-results.json': path.resolve('translations/en-US/search-results.json'),
    'todos.json': path.resolve('translations/en-US/todos.json'),
  },
}],
```

```javascript
'i18n-json/identical-keys': [2, {
  filePath: path.resolve('path/to/key-structure-generator.js'),
}],
```

```javascript
// key-structure-generator.js
module.exports = (translations, currentFileAbsolutePath) => {
  // identity key structure generator
  return translations;
};
```

*Output of the [multiple files per locale](examples/multiple-files-per-locale) example, where some keys of the reference translation file were not found:*

![](assets/identical-keys-error-screenshot-2018-04-30.png)

### i18n-json/sorted-keys

- sorts the keys of each translation file (case-sensitive, recursively for nested objects) through ESLint autofix (`--fix`).
  Without `--fix`, a lint error is reported for unsorted files.
- enabled in the recommended config with ascending order (severity: error)
- **options**
  - `order`: String (optional, default: `asc`). Case-sensitive sort order: `asc` or `desc`. Ignored if `sortFunctionPath` is set.
  - `sortFunctionPath`: String (optional). Absolute path to a module which exports a custom sort function
    `Function(translations: Object): Array`, returning the keys in the desired order. It is called for each level of the
    translations object.
    - **Note:** ESLint verifies the file again after a fix was applied. The sort function must return the same order for
      already sorted keys (e.g. `Object.keys(translations).reverse()` does not), otherwise ESLint cannot apply the fix.
  - `indentSpaces`: Number (optional, default: `2`). Indentation of the sorted output (passed to `JSON.stringify`).

```javascript
'i18n-json/sorted-keys': [2, {
  order: 'desc',
  indentSpaces: 4,
}],
```

```javascript
'i18n-json/sorted-keys': [2, {
  sortFunctionPath: path.resolve('path/to/custom-sort.js'),
}],
```

```javascript
// custom-sort.js
module.exports = (translations) => Object.keys(translations)
  .sort((keyA, keyB) => keyA.localeCompare(keyB));
```

![](assets/fixable-sorting-notice.png)

### i18n-json/identical-placeholders

- compares the placeholders of each translation message with the message of the same key in a reference translation file (ICU message syntax)
- off by default, enable it by specifying the `filePath` option
- **options**
  - `filePath`: String (required). Absolute path to the reference translation file.
  - `ignoreTags`: Boolean (optional, default: `false`). If `true`, differences in HTML-like tags (e.g. `<b>`) are ignored,
    placeholders inside tags are still compared.

```javascript
'i18n-json/identical-placeholders': [2, {
  filePath: path.resolve('translations/en-US/index.json'),
  ignoreTags: true,
}],
```

## Settings

### i18n-json/ignore-keys

- list of key paths (case-sensitive) which are ignored by the rules `i18n-json/valid-message-syntax`,
  `i18n-json/identical-keys` and `i18n-json/identical-placeholders`.
  Example use cases: metadata keys whose values don't match the message syntax, or translations in progress.
- if a key path points to an object, all nested keys are ignored as well,
  e.g. if `a` is ignored, `a.b` is ignored too.

```javascript
// eslint.config.mjs (in the config object for the translation files)
settings: {
  'i18n-json/ignore-keys': [
    'translationMetadata',
    'login.form.inProgressTranslationKey',
  ],
},
```

See the [ignore keys](examples/ignore-keys) example.

## Changelog

See the [GitHub releases](https://github.com/brdgm/eslint-plugin-i18n-json/releases). Changes up to version 4.0.1 are listed in the [CHANGELOG](CHANGELOG.md).

## Special Thanks 👏

- Jest platform packages
- @formatjs/icu-messageformat-parser
- report formatter UI heavily inspired by https://github.com/sindresorhus/eslint-formatter-pretty
- ["Translate" icon](https://thenounproject.com/term/translate/1007332) created by Björn Andersson, from [the Noun Project](https://thenounproject.com/). Used with attribution under Creative Commons.

## License 📋

MIT
