import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

describe('the CommonJS build', () => {
  it('is loaded through the package exports', () => {
    // Requires a prior build, as it loads dist/cjs.
    const cjs = <typeof import('../lib/index.js')> createRequire(import.meta.url)('large-datastructures');
    expect(new cjs.BigSet().add('a')).toBe(true);
    expect(new cjs.BigMap().has('a')).toBe(false);
    expect(new cjs.BigRecord().size).toBe(0);
  });
});
