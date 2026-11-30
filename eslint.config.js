import config from '@rubensworks/eslint-config';

export default config([
  {
    files: [ '**/*.ts' ],
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
        project: [ './tsconfig.eslint.json' ],
      },
    },
  },
  {
    rules: {
      // Node's ESM resolution requires file extensions in relative imports.
      'import/extensions': 'off',
    },
  },
  {
    files: [ 'test/**/*.ts' ],
    rules: {
      'import/no-nodejs-modules': 'off',
    },
  },
  {
    ignores: [
      'dist',
    ],
  },
], { enableVitest: true });
