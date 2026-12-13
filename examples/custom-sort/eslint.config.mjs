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
      'i18n-json/sorted-keys': [2, {
        // absolute path to a custom sort function
        sortFunctionPath: path.resolve(import.meta.dirname, 'custom-sort.js'),
      }],
    },
  },
];
