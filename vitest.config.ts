import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: [
      'test/**/*.test.ts',
    ],
    benchmark: {
      include: [
        'test/**/*.bench.ts',
      ],
    },
    coverage: {
      enabled: true,
      provider: 'v8',
      reporter: [ 'text', 'lcov' ],
      include: [
        'lib/**/*.ts',
      ],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
});
