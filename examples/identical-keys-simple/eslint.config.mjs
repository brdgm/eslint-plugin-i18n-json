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
        // the key structure of each file is compared with this file
        filePath: path.resolve(import.meta.dirname, 'translations/en-US/index.json'),
      }],
    },
  },
];
