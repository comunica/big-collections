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
      // Lets tests read protected state through bracket access, which keeps its type unlike a cast to any.
      'ts/dot-notation': [ 'error', { allowProtectedClassPropertyAccess: true }],
    },
  },
  {
    ignores: [
      'dist',
    ],
  },
], { enableVitest: true });
