// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', 'coverage/*', '.expo/*', 'web/*'] },
  // TypeScript already checks imports; this rule misreads `export *` in some packages' .d.ts files.
  { files: ['**/*.ts', '**/*.tsx'], rules: { 'import/namespace': 'off' } },
]);
