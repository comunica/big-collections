import type { BenchRunOptions } from 'vitest';
import { describe, expect, it } from 'vitest';
import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { BigSet } from '../lib/BigSet.js';

// Each benchmark inserts all keys, then looks up all keys and as many absent keys, possibly for several rounds,
// asserting the number of keys found so the lookups cannot be optimized away.
// Keys are built anew before each iteration, as V8 caches the hash of a string in the string itself:
// reused keys would skip hashing on every lookup after the first, unlike the keys consumers build.
let insertKeys: string[] = [];
let lookupKeys: string[] = [];

function createIris(count: number, path: string): string[] {
  return Array.from({ length: count }, (_, index) => `http://example.org/${path}/${index}`);
}

function createKeys(keyCount: number, lookupRounds: number): () => void {
  return () => {
    insertKeys = createIris(keyCount, 'resource');
    const roundKeys = [ ...createIris(keyCount, 'resource'), ...createIris(keyCount, 'absent') ];
    lookupKeys = Array.from({ length: lookupRounds }, () => roundKeys).flat();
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
  expect(found).toBe(lookupKeys.length / 2);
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
    expect(found).toBe(lookupKeys.length / 2);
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
  expect(found).toBe(lookupKeys.length / 2);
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
    expect(found).toBe(lookupKeys.length / 2);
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
  expect(found).toBe(lookupKeys.length / 2);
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
    expect(found).toBe(lookupKeys.length / 2);
  };
}

/**
 * Compare each collection with its native counterpart, both in one chunk and spread over four chunks.
 * The native counterpart is the reference benchmark of each test, which the CI comparison normalizes to.
 * @param description The name of the comparison.
 * @param keyCount The number of keys to insert.
 * @param runOptions The number of samples and warmup iterations, which must be few as building keys is slow.
 * @param options Optional settings of the comparison.
 * @param options.lookupRounds The number of rounds that look up all keys and as many absent keys.
 * @param options.timeout The timeout of each comparison in milliseconds.
 */
function describeComparisonWithNative(
  description: string,
  keyCount: number,
  runOptions: BenchRunOptions,
  { lookupRounds = 1, timeout }: { lookupRounds?: number; timeout?: number } = {},
): void {
  describe(description, () => {
    const iterationOptions = { beforeEach: createKeys(keyCount, lookupRounds) };
    // Spreads the keys over four chunks, to measure the cost of looking up several chunks.
    const quarterChunkSize = keyCount / 4;

    it('set', async({ bench, task }) => {
      const native = bench('native Set', iterationOptions, benchNativeSet);
      task.meta.referenceBenchmark = native.name;
      await bench.compare(
        native,
        bench('BigSet', iterationOptions, benchBigSet()),
        bench('BigSet over four chunks', iterationOptions, benchBigSet(quarterChunkSize)),
        runOptions,
      );
    }, timeout);

    it('map', async({ bench, task }) => {
      const native = bench('native Map', iterationOptions, benchNativeMap);
      task.meta.referenceBenchmark = native.name;
      await bench.compare(
        native,
        bench('BigMap', iterationOptions, benchBigMap()),
        bench('BigMap over four chunks', iterationOptions, benchBigMap(quarterChunkSize)),
        runOptions,
      );
    }, timeout);

    it('record', async({ bench, task }) => {
      const native = bench('plain object', iterationOptions, benchPlainObject);
      task.meta.referenceBenchmark = native.name;
      await bench.compare(
        native,
        bench('BigRecord', iterationOptions, benchBigRecord()),
        bench('BigRecord over four chunks', iterationOptions, benchBigRecord(quarterChunkSize)),
        runOptions,
      );
    }, timeout);
  });
}

// Lookups of the same keys after the first round skip hashing, so the methods of the collections dominate the time.
describeComparisonWithNative(
  '1k keys, looked up 100 times',
  1_000,
  { iterations: 64, time: 0, warmupIterations: 16, warmupTime: 0 },
  { lookupRounds: 100 },
);

describeComparisonWithNative('100k keys', 100_000, { iterations: 16, time: 0, warmupIterations: 4, warmupTime: 0 });

// Tables of this size exceed CPU caches. As each iteration takes seconds, this takes even fewer samples.
describeComparisonWithNative(
  '1M keys',
  1_000_000,
  { iterations: 5, time: 0, warmupIterations: 1, warmupTime: 0 },
  { timeout: 120_000 },
);
