import { describe, expect, it } from 'vitest';
import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { BigSet } from '../lib/BigSet.js';

// Each benchmark inserts all keys, then looks up all keys and as many absent keys,
// asserting the number of keys found so the lookups cannot be optimized away.
// Keys are built anew before each iteration, as V8 caches the hash of a string in the string itself:
// reused keys would skip hashing on every lookup after the first, unlike the keys consumers build.
let insertKeys: string[] = [];
let lookupKeys: string[] = [];

function createIris(count: number, path: string): string[] {
  return Array.from({ length: count }, (_, index) => `http://example.org/${path}/${index}`);
}

function createKeys(keyCount: number): () => void {
  return () => {
    insertKeys = createIris(keyCount, 'resource');
    lookupKeys = [ ...createIris(keyCount, 'resource'), ...createIris(keyCount, 'absent') ];
    // Collect the garbage of earlier iterations now, so it is not collected during a measurement.
    // This needs node's --expose-gc, which the bench script passes.
    globalThis.gc?.();
  };
}

// Each collection type has its own loops, as a loop shared between types would skew the comparison.
function benchNativeSet(): void {
  const set = new Set<string>();
  for (const key of insertKeys) {
    set.add(key);
  }
  let found = 0;
  for (const key of lookupKeys) {
    if (set.has(key)) {
      found++;
    }
  }
  expect(found).toBe(insertKeys.length);
}

function benchBigSet(maxChunkSize?: number): () => void {
  return () => {
    const set = new BigSet<string>(maxChunkSize);
    for (const key of insertKeys) {
      set.add(key);
    }
    let found = 0;
    for (const key of lookupKeys) {
      if (set.has(key)) {
        found++;
      }
    }
    expect(found).toBe(insertKeys.length);
  };
}

function benchNativeMap(): void {
  const map = new Map<string, number>();
  for (const [ index, key ] of insertKeys.entries()) {
    map.set(key, index);
  }
  let found = 0;
  for (const key of lookupKeys) {
    if (map.get(key) !== undefined) {
      found++;
    }
  }
  expect(found).toBe(insertKeys.length);
}

function benchBigMap(maxChunkSize?: number): () => void {
  return () => {
    const map = new BigMap<string, number>(maxChunkSize);
    for (const [ index, key ] of insertKeys.entries()) {
      map.set(key, index);
    }
    let found = 0;
    for (const key of lookupKeys) {
      if (map.get(key) !== undefined) {
        found++;
      }
    }
    expect(found).toBe(insertKeys.length);
  };
}

function benchPlainObject(): void {
  const record: Record<string, number> = {};
  for (const [ index, key ] of insertKeys.entries()) {
    record[key] = index;
  }
  let found = 0;
  for (const key of lookupKeys) {
    if (record[key] !== undefined) {
      found++;
    }
  }
  expect(found).toBe(insertKeys.length);
}

function benchBigRecord(maxChunkSize?: number): () => void {
  return () => {
    const record = new BigRecord<number>(maxChunkSize);
    for (const [ index, key ] of insertKeys.entries()) {
      record.set(key, index);
    }
    let found = 0;
    for (const key of lookupKeys) {
      if (record.get(key) !== undefined) {
        found++;
      }
    }
    expect(found).toBe(insertKeys.length);
  };
}

describe('100k keys', () => {
  const iterationOptions = { beforeEach: createKeys(100_000) };
  // Building keys before each iteration is slow, so take fewer samples than the default of 64.
  const runOptions = { iterations: 16, time: 0, warmupIterations: 4, warmupTime: 0 };
  // Spreads the keys over four chunks, to measure the cost of looking up several chunks.
  const quarterChunkSize = 25_000;

  it('set', async({ bench }) => {
    await bench.compare(
      bench('native Set', iterationOptions, benchNativeSet),
      bench('BigSet', iterationOptions, benchBigSet()),
      bench('BigSet over four chunks', iterationOptions, benchBigSet(quarterChunkSize)),
      runOptions,
    );
  });

  it('map', async({ bench }) => {
    await bench.compare(
      bench('native Map', iterationOptions, benchNativeMap),
      bench('BigMap', iterationOptions, benchBigMap()),
      bench('BigMap over four chunks', iterationOptions, benchBigMap(quarterChunkSize)),
      runOptions,
    );
  });

  it('record', async({ bench }) => {
    await bench.compare(
      bench('plain object', iterationOptions, benchPlainObject),
      bench('BigRecord', iterationOptions, benchBigRecord()),
      bench('BigRecord over four chunks', iterationOptions, benchBigRecord(quarterChunkSize)),
      runOptions,
    );
  });
});

// Tables of this size exceed CPU caches. As each iteration takes seconds, this only covers sets, with few samples.
describe('1M keys', () => {
  const iterationOptions = { beforeEach: createKeys(1_000_000) };
  const runOptions = { iterations: 5, time: 0, warmupIterations: 1, warmupTime: 0 };
  const quarterChunkSize = 250_000;

  it('set', async({ bench }) => {
    await bench.compare(
      bench('native Set', iterationOptions, benchNativeSet),
      bench('BigSet', iterationOptions, benchBigSet()),
      bench('BigSet over four chunks', iterationOptions, benchBigSet(quarterChunkSize)),
      runOptions,
    );
  }, 120_000);
});
