import path from 'node:path';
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
      ...i18nJsonPlugin.configs.recommended.rules,
      'i18n-json/identical-keys': [2, {
        // the reference file is chosen by a suffix match on the file path
        filePath: {
          'login.json': path.resolve(import.meta.dirname, 'translations/en-US/login.json'),
          'search-results.json': path.resolve(import.meta.dirname, 'translations/en-US/search-results.json'),
          'todos.json': path.resolve(import.meta.dirname, 'translations/en-US/todos.json'),
        },
      }],
    },
  },
];
