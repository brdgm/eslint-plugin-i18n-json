# Project Use Examples

Each example is a small, self-contained project showing how the plugin can be configured
(ESLint flat config in `eslint.config.mjs`):

- [simple](simple): basic setup with the recommended rules
- [custom-message-syntax](custom-message-syntax): custom message syntax validator
- [custom-sort](custom-sort): custom sort function for the keys
- [identical-keys-simple](identical-keys-simple): compare the keys of all translation files with a reference file
- [multiple-files-per-locale](multiple-files-per-locale): compare the keys with a reference file chosen by file name
- [ignore-keys](ignore-keys): ignore certain keys

To run an example, install its dependencies and run the lint script in its folder:

```bash
npm install
npm run lint       # report problems
npm run lint:fix   # report problems and sort the keys
```

## Disclaimer

None of the translations in the examples are actual translations of a product.
They were created using machine translation for the examples' sake 😉.
