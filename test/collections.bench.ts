import { describe, expect, it } from 'vitest';
import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { BigSet } from '../lib/BigSet.js';

// Each benchmark inserts all keys, then looks up all keys and as many absent keys,
// asserting the number of keys found so the lookups cannot be optimized away.
// Each has its own loops, as a shared loop would see several collection types and skew the comparison.
const keyCount = 100_000;
const keys = Array.from({ length: keyCount }, (_, index) => `http://example.org/resource/${index}`);
const lookupKeys = [ ...keys, ...keys.map(key => `${key}/absent`) ];
// Spreads the keys over four chunks, to measure the cost of looking up several chunks.
const quarterChunkSize = keyCount / 4;

describe('collections', () => {
  it('set', async({ bench }) => {
    await bench.compare(
      bench('native Set', () => {
        const set = new Set<string>();
        for (const key of keys) {
          set.add(key);
        }
        let found = 0;
        for (const key of lookupKeys) {
          if (set.has(key)) {
            found++;
          }
        }
        expect(found).toBe(keyCount);
      }),
      bench('BigSet', () => {
        const set = new BigSet<string>();
        for (const key of keys) {
          set.add(key);
        }
        let found = 0;
        for (const key of lookupKeys) {
          if (set.has(key)) {
            found++;
          }
        }
        expect(found).toBe(keyCount);
      }),
      bench('BigSet over four chunks', () => {
        const set = new BigSet<string>(quarterChunkSize);
        for (const key of keys) {
          set.add(key);
        }
        let found = 0;
        for (const key of lookupKeys) {
          if (set.has(key)) {
            found++;
          }
        }
        expect(found).toBe(keyCount);
      }),
    );
  });

  it('map', async({ bench }) => {
    await bench.compare(
      bench('native Map', () => {
        const map = new Map<string, number>();
        for (const [ index, key ] of keys.entries()) {
          map.set(key, index);
        }
        let found = 0;
        for (const key of lookupKeys) {
          if (map.get(key) !== undefined) {
            found++;
          }
        }
        expect(found).toBe(keyCount);
      }),
      bench('BigMap', () => {
        const map = new BigMap<string, number>();
        for (const [ index, key ] of keys.entries()) {
          map.set(key, index);
        }
        let found = 0;
        for (const key of lookupKeys) {
          if (map.get(key) !== undefined) {
            found++;
          }
        }
        expect(found).toBe(keyCount);
      }),
      bench('BigMap over four chunks', () => {
        const map = new BigMap<string, number>(quarterChunkSize);
        for (const [ index, key ] of keys.entries()) {
          map.set(key, index);
        }
        let found = 0;
        for (const key of lookupKeys) {
          if (map.get(key) !== undefined) {
            found++;
          }
        }
        expect(found).toBe(keyCount);
      }),
    );
  });

  it('record', async({ bench }) => {
    await bench.compare(
      bench('plain object', () => {
        const record: Record<string, number> = {};
        for (const [ index, key ] of keys.entries()) {
          record[key] = index;
        }
        let found = 0;
        for (const key of lookupKeys) {
          if (record[key] !== undefined) {
            found++;
          }
        }
        expect(found).toBe(keyCount);
      }),
      bench('BigRecord', () => {
        const record = new BigRecord<number>();
        for (const [ index, key ] of keys.entries()) {
          record.set(key, index);
        }
        let found = 0;
        for (const key of lookupKeys) {
          if (record.get(key) !== undefined) {
            found++;
          }
        }
        expect(found).toBe(keyCount);
      }),
      bench('BigRecord over four chunks', () => {
        const record = new BigRecord<number>(quarterChunkSize);
        for (const [ index, key ] of keys.entries()) {
          record.set(key, index);
        }
        let found = 0;
        for (const key of lookupKeys) {
          if (record.get(key) !== undefined) {
            found++;
          }
        }
        expect(found).toBe(keyCount);
      }),
    );
  });
});
