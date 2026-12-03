/* eslint-disable unicorn/no-array-for-each -- The rule takes forEach of the collections for that of arrays. */
import type { BenchRunOptions } from 'vitest';
import { describe, expect, it } from 'vitest';
import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { BigSet } from '../lib/BigSet.js';

// Each lookup benchmark inserts all keys, then looks up all keys and as many absent keys, possibly for several rounds,
// asserting the number of keys found so the lookups cannot be optimized away.
// Each deletion benchmark inserts all keys, iterates over them, and then deletes all keys and as many absent keys.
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

/**
 * What a benchmark is created for.
 */
interface IBenchmarkOptions {
  // The number of rounds that look up all keys and as many absent keys.
  lookupRounds: number;
  // The number of keys after which a collection of this package starts a next chunk.
  maxChunkSize?: number;
}

type BenchmarkFactory = (options: IBenchmarkOptions) => () => void;

// Each collection type has its own loops, as a loop shared between types would skew the comparison.
function benchNativeSet({ lookupRounds }: IBenchmarkOptions): () => void {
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

function benchBigSet({ lookupRounds, maxChunkSize }: IBenchmarkOptions): () => void {
  return () => {
    const set = new BigSet<string>(undefined, maxChunkSize);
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

function benchNativeMap({ lookupRounds }: IBenchmarkOptions): () => void {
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

function benchBigMap({ lookupRounds, maxChunkSize }: IBenchmarkOptions): () => void {
  return () => {
    const map = new BigMap<string, number>(undefined, maxChunkSize);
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

function benchPlainObject({ lookupRounds }: IBenchmarkOptions): () => void {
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

function benchBigRecord({ lookupRounds, maxChunkSize }: IBenchmarkOptions): () => void {
  return () => {
    const record = new BigRecord<number>(undefined, maxChunkSize);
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

function benchNativeSetDeletions(): () => void {
  return () => {
    const set = new Set<string>();
    for (const key of insertKeys) {
      set.add(key);
    }
    let count = 0;
    for (const key of set) {
      count += key.length > 0 ? 1 : 0;
    }
    for (const key of lookupKeys) {
      if (set.delete(key)) {
        count++;
      }
    }
    expect(count).toBe(insertKeys.length * 2);
  };
}

function benchBigSetDeletions({ maxChunkSize }: IBenchmarkOptions): () => void {
  return () => {
    const set = new BigSet<string>(undefined, maxChunkSize);
    for (const key of insertKeys) {
      set.add(key);
    }
    let count = 0;
    for (const key of set) {
      count += key.length > 0 ? 1 : 0;
    }
    for (const key of lookupKeys) {
      if (set.delete(key)) {
        count++;
      }
    }
    expect(count).toBe(insertKeys.length * 2);
  };
}

function benchNativeMapDeletions(): () => void {
  return () => {
    const map = new Map<string, number>();
    for (const [ index, key ] of insertKeys.entries()) {
      map.set(key, index);
    }
    let count = 0;
    for (const [ key, value ] of map) {
      count += key.length > 0 && value >= 0 ? 1 : 0;
    }
    for (const key of lookupKeys) {
      if (map.delete(key)) {
        count++;
      }
    }
    expect(count).toBe(insertKeys.length * 2);
  };
}

function benchBigMapDeletions({ maxChunkSize }: IBenchmarkOptions): () => void {
  return () => {
    const map = new BigMap<string, number>(undefined, maxChunkSize);
    for (const [ index, key ] of insertKeys.entries()) {
      map.set(key, index);
    }
    let count = 0;
    for (const [ key, value ] of map) {
      count += key.length > 0 && value >= 0 ? 1 : 0;
    }
    for (const key of lookupKeys) {
      if (map.delete(key)) {
        count++;
      }
    }
    expect(count).toBe(insertKeys.length * 2);
  };
}

function benchPlainObjectDeletions(): () => void {
  return () => {
    const record: Record<string, number> = {};
    for (const [ index, key ] of insertKeys.entries()) {
      record[key] = index;
    }
    let count = 0;
    for (const [ key, value ] of Object.entries(record)) {
      count += key.length > 0 && value >= 0 ? 1 : 0;
    }
    for (const key of lookupKeys) {
      if (key in record) {
        delete record[key];
        count++;
      }
    }
    expect(count).toBe(insertKeys.length * 2);
  };
}

function benchBigRecordDeletions({ maxChunkSize }: IBenchmarkOptions): () => void {
  return () => {
    const record = new BigRecord<number>(undefined, maxChunkSize);
    for (const [ index, key ] of insertKeys.entries()) {
      record.set(key, index);
    }
    let count = 0;
    for (const [ key, value ] of record) {
      count += key.length > 0 && value >= 0 ? 1 : 0;
    }
    for (const key of lookupKeys) {
      if (record.delete(key)) {
        count++;
      }
    }
    expect(count).toBe(insertKeys.length * 2);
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
    const set = new BigSet<string>(undefined, maxChunkSize);
    const map = new BigMap<string, number>(undefined, maxChunkSize);
    const record = new BigRecord<number>(undefined, maxChunkSize);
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
    for (const collection of [ set, map, record ]) {
      // Deletes half of the keys while iterating, which removes and merges chunks.
      for (const key of collection.keys()) {
        if (key < 'http://example.org/warmup/5') {
          collection.delete(key);
        }
      }
      let visitedCount = [ ...collection.values() ].length + [ ...collection.entries() ].length;
      collection.forEach(() => {
        visitedCount++;
      });
      expect(visitedCount).toBe(collection.size * 3);
    }
    collectionsInUse.push(set, map, record);
  }
}

useAllCollectionTypes();

/**
 * The benchmarks of a collection type and its native counterpart, as the native and the big one per workload.
 */
const collectionBenchmarks: {
  test: string;
  nativeName: string;
  bigName: string;
  lookups: [ BenchmarkFactory, BenchmarkFactory ];
  deletions: [ BenchmarkFactory, BenchmarkFactory ];
}[] = [
  {
    test: 'set',
    nativeName: 'native Set',
    bigName: 'BigSet',
    lookups: [ benchNativeSet, benchBigSet ],
    deletions: [ benchNativeSetDeletions, benchBigSetDeletions ],
  },
  {
    test: 'map',
    nativeName: 'native Map',
    bigName: 'BigMap',
    lookups: [ benchNativeMap, benchBigMap ],
    deletions: [ benchNativeMapDeletions, benchBigMapDeletions ],
  },
  {
    test: 'record',
    nativeName: 'plain object',
    bigName: 'BigRecord',
    lookups: [ benchPlainObject, benchBigRecord ],
    deletions: [ benchPlainObjectDeletions, benchBigRecordDeletions ],
  },
];

/**
 * Optional settings of a comparison.
 */
interface IComparisonOptions {
  // The number of rounds that look up all keys and as many absent keys.
  lookupRounds?: number;
  // Whether the benchmarks look up the keys, or iterate over them and delete them.
  workload?: 'lookups' | 'deletions';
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
  const { lookupRounds = 1, workload = 'lookups', collectGarbage = true, timeout } = options;
  describe(description, () => {
    const iterationOptions = { beforeEach: createKeys(keyCount, collectGarbage) };
    // Spreads the keys over four chunks, to measure the cost of looking up several chunks.
    const quarterChunkSize = keyCount / 4;

    it.for(collectionBenchmarks)('$test', { timeout }, async(collectionBenchmark, { bench, task }) => {
      const { nativeName, bigName } = collectionBenchmark;
      const [ benchNative, benchBig ] = collectionBenchmark[workload];
      const native = bench(nativeName, iterationOptions, benchNative({ lookupRounds }));
      task.meta.nativeBenchmark = native.name;
      await bench.compare(
        native,
        bench(bigName, iterationOptions, benchBig({ lookupRounds })),
        bench(`${bigName} over four chunks`, iterationOptions, benchBig({ lookupRounds, maxChunkSize: quarterChunkSize })),
        runOptions,
      );
    });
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

// Runs last, so the benchmarks above run in the same state as before deletions were supported.
describeComparisonWithNative(
  '100k keys, iterated and deleted',
  100_000,
  { iterations: 16, time: 0, warmupIterations: 4, warmupTime: 0 },
  { workload: 'deletions' },
);
