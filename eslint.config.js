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
    files: [ 'scripts/**/*.ts', 'test/**/*.ts' ],
    rules: {
      'import/no-nodejs-modules': 'off',
    },
  },
  {
    files: [ 'scripts/**/*.ts' ],
    rules: {
      // Scripts run on Node's type stripping, which rejects angle-bracket assertions.
      'ts/consistent-type-assertions': [ 'error', { assertionStyle: 'as' }],
    },
  },
  {
    files: [ 'test/**/*.ts' ],
    rules: {
      // Lets tests read protected state through bracket access, which keeps its type unlike a cast to any.
      'ts/dot-notation': [ 'error', { allowProtectedClassPropertyAccess: true }],
    },
  },
  {
    files: [ 'test/**/*.bench.ts' ],
    rules: {
      // The rule takes the bench fixture of Vitest 5 for a test function, and its fix would rename it to it.
      'vitest/consistent-test-it': 'off',
    },
  },
  {
    ignores: [
      'dist',
    ],
  },
], { enableVitest: true });
