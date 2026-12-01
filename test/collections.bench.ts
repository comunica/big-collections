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

function createKeys(keyCount: number, collectGarbage: boolean): () => void {
  return () => {
    insertKeys = createIris(keyCount, 'resource');
    lookupKeys = [ ...createIris(keyCount, 'resource'), ...createIris(keyCount, 'absent') ];
    // Collect the garbage of earlier iterations outside the measurement, which needs node's --expose-gc.
    if (collectGarbage) {
      globalThis.gc?.();
    }
  };
}

// Each collection type has its own loops, as a loop shared between types would skew the comparison.
function benchNativeSet(lookupRounds: number): () => void {
  return () => {
    const set = new Set<string>();
    for (const key of insertKeys) {
      set.add(key);
    }
    let found = 0;
    for (let round = 0; round < lookupRounds; round++) {
      for (const key of lookupKeys) {
        if (set.has(key)) {
          found++;
        }
      }
    }
    expect(found).toBe(insertKeys.length * lookupRounds);
  };
}

function benchBigSet(lookupRounds: number, maxChunkSize?: number): () => void {
  return () => {
    const set = new BigSet<string>(maxChunkSize);
    for (const key of insertKeys) {
      set.add(key);
    }
    let found = 0;
    for (let round = 0; round < lookupRounds; round++) {
      for (const key of lookupKeys) {
        if (set.has(key)) {
          found++;
        }
      }
    }
    expect(found).toBe(insertKeys.length * lookupRounds);
  };
}

function benchNativeMap(lookupRounds: number): () => void {
  return () => {
    const map = new Map<string, number>();
    for (const [ index, key ] of insertKeys.entries()) {
      map.set(key, index);
    }
    let found = 0;
    for (let round = 0; round < lookupRounds; round++) {
      for (const key of lookupKeys) {
        if (map.get(key) !== undefined) {
          found++;
        }
      }
    }
    expect(found).toBe(insertKeys.length * lookupRounds);
  };
}

function benchBigMap(lookupRounds: number, maxChunkSize?: number): () => void {
  return () => {
    const map = new BigMap<string, number>(maxChunkSize);
    for (const [ index, key ] of insertKeys.entries()) {
      map.set(key, index);
    }
    let found = 0;
    for (let round = 0; round < lookupRounds; round++) {
      for (const key of lookupKeys) {
        if (map.get(key) !== undefined) {
          found++;
        }
      }
    }
    expect(found).toBe(insertKeys.length * lookupRounds);
  };
}

function benchPlainObject(lookupRounds: number): () => void {
  return () => {
    const record: Record<string, number> = {};
    for (const [ index, key ] of insertKeys.entries()) {
      record[key] = index;
    }
    let found = 0;
    for (let round = 0; round < lookupRounds; round++) {
      for (const key of lookupKeys) {
        if (record[key] !== undefined) {
          found++;
        }
      }
    }
    expect(found).toBe(insertKeys.length * lookupRounds);
  };
}

function benchBigRecord(lookupRounds: number, maxChunkSize?: number): () => void {
  return () => {
    const record = new BigRecord<number>(maxChunkSize);
    for (const [ index, key ] of insertKeys.entries()) {
      record.set(key, index);
    }
    let found = 0;
    for (let round = 0; round < lookupRounds; round++) {
      for (const key of lookupKeys) {
        if (record.get(key) !== undefined) {
          found++;
        }
      }
    }
    expect(found).toBe(insertKeys.length * lookupRounds);
  };
}

// Collections that stay alive, so their hidden classes do too: when those die in a forced collection,
// V8 discards the optimized code that refers to them, and the next iteration would run unoptimized code.
const collectionsInUse: unknown[] = [];

/**
 * Use every collection type with one and several chunks, so code shared between the types sees several kinds of
 * chunks, as in programs that use several types, which V8 optimizes worse than code that sees one.
 */
function useAllCollectionTypes(): void {
  const keys = createIris(1_000, 'warmup');
  // Spreads the keys over one and over four chunks, as the benchmarks do.
  for (const maxChunkSize of [ undefined, keys.length / 4 ]) {
    const set = new BigSet<string>(maxChunkSize);
    const map = new BigMap<string, number>(maxChunkSize);
    const record = new BigRecord<number>(maxChunkSize);
    for (const [ index, key ] of keys.entries()) {
      set.add(key);
      map.set(key, index);
      record.set(key, index);
    }
    for (const key of keys) {
      set.has(key);
      map.has(key);
      map.get(key);
      record.has(key);
      record.get(key);
    }
    collectionsInUse.push(set, map, record);
  }
}

useAllCollectionTypes();

/**
 * Optional settings of a comparison.
 */
interface IComparisonOptions {
  // The number of rounds that look up all keys and as many absent keys.
  lookupRounds?: number;
  // Whether to force a garbage collection before each iteration. Native Sets and Maps are built into V8, and the
  // collections above stay alive, but plain objects lose their optimized code in one, which costs a few milliseconds
  // per iteration. So only suites whose iterations are long and leave much garbage should enable it.
  collectGarbage?: boolean;
  // The timeout of each comparison in milliseconds.
  timeout?: number;
}

/**
 * Compare each collection with its native counterpart, both in one chunk and spread over four chunks.
 * Each test names its native benchmark in its meta, which the CI comparison divides the other times by.
 * @param description The name of the comparison.
 * @param keyCount The number of keys to insert.
 * @param runOptions The number of samples and warmup iterations, which must be few as building keys is slow.
 * @param options Optional settings of the comparison.
 */
function describeComparisonWithNative(
  description: string,
  keyCount: number,
  runOptions: BenchRunOptions,
  options: IComparisonOptions = {},
): void {
  const { lookupRounds = 1, collectGarbage = true, timeout } = options;
  describe(description, () => {
    const iterationOptions = { beforeEach: createKeys(keyCount, collectGarbage) };
    // Spreads the keys over four chunks, to measure the cost of looking up several chunks.
    const quarterChunkSize = keyCount / 4;

    it('set', async({ bench, task }) => {
      const native = bench('native Set', iterationOptions, benchNativeSet(lookupRounds));
      task.meta.nativeBenchmark = native.name;
      await bench.compare(
        native,
        bench('BigSet', iterationOptions, benchBigSet(lookupRounds)),
        bench('BigSet over four chunks', iterationOptions, benchBigSet(lookupRounds, quarterChunkSize)),
        runOptions,
      );
    }, timeout);

    it('map', async({ bench, task }) => {
      const native = bench('native Map', iterationOptions, benchNativeMap(lookupRounds));
      task.meta.nativeBenchmark = native.name;
      await bench.compare(
        native,
        bench('BigMap', iterationOptions, benchBigMap(lookupRounds)),
        bench('BigMap over four chunks', iterationOptions, benchBigMap(lookupRounds, quarterChunkSize)),
        runOptions,
      );
    }, timeout);

    it('record', async({ bench, task }) => {
      const native = bench('plain object', iterationOptions, benchPlainObject(lookupRounds));
      task.meta.nativeBenchmark = native.name;
      await bench.compare(
        native,
        bench('BigRecord', iterationOptions, benchBigRecord(lookupRounds)),
        bench('BigRecord over four chunks', iterationOptions, benchBigRecord(lookupRounds, quarterChunkSize)),
        runOptions,
      );
    }, timeout);
  });
}

// Lookups after the first round skip hashing and 1k keys fit in the CPU cache, so the collections' methods dominate.
describeComparisonWithNative(
  '1k keys, looked up 100 times',
  1_000,
  { iterations: 64, time: 0, warmupIterations: 16, warmupTime: 0 },
  { lookupRounds: 100, collectGarbage: false },
);

describeComparisonWithNative('100k keys', 100_000, { iterations: 16, time: 0, warmupIterations: 4, warmupTime: 0 });

// Tables of this size exceed CPU caches. As each iteration takes seconds, this takes even fewer samples.
describeComparisonWithNative(
  '1M keys',
  1_000_000,
  { iterations: 5, time: 0, warmupIterations: 1, warmupTime: 0 },
  { timeout: 120_000 },
);
