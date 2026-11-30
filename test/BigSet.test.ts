import { describe, expect, it } from 'vitest';
import { BigSet } from '../lib/BigSet.js';
import { MAX_NATIVE_COLLECTION_SIZE } from '../lib/ChunkedCollection.js';

describe('bigSet', () => {
  it('adds only absent values', () => {
    const set = new BigSet<string>();
    expect(set.add('a')).toBe(true);
    expect(set.add('a')).toBe(false);
    expect(set.add('b')).toBe(true);
  });

  it('adds only absent values over several chunks', () => {
    const set = new BigSet<number>(2);
    for (let value = 0; value < 6; value++) {
      expect(set.add(value)).toBe(true);
    }
    for (let value = 0; value < 6; value++) {
      expect(set.add(value)).toBe(false);
    }
  });

  it('holds more values than a native Set', () => {
    const set = new BigSet<number>();
    // Fill the first chunk natively, as going through the instrumented add is slow.
    const first = (<{ first: Set<number> }> <unknown> set).first;
    for (let value = 0; value < MAX_NATIVE_COLLECTION_SIZE; value++) {
      first.add(value);
    }
    expect(set.add(MAX_NATIVE_COLLECTION_SIZE)).toBe(true);
    expect(set.size).toBe(MAX_NATIVE_COLLECTION_SIZE + 1);
  }, 60_000);
});
