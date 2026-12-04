import type { BenchRunOptions } from 'vitest';
import { expect } from 'vitest';
import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { BigSet } from '../lib/BigSet.js';
import type { IBenchmarkOptions, WorkloadFactories } from './collectionBenchmarks.js';
import {
  createIris,
  describeComparisonWithNative,
  forceGarbageCollection,
  useAllCollectionTypes,
} from './collectionBenchmarks.js';

// Each lookup benchmark inserts all keys, then looks up all keys and as many absent keys, possibly for several rounds,
// asserting the number of keys found so the lookups cannot be optimized away.
// Each deletion benchmark inserts all keys, iterates over them, and then deletes all keys and as many absent keys.
// Keys are built anew before each iteration, as V8 caches the hash of a string in the string itself:
// reused keys would skip hashing on every lookup after the first, unlike the keys consumers build.
let insertKeys: string[] = [];
let lookupKeys: string[] = [];

function createKeys(keyCount: number, collectGarbage: boolean): () => void {
  return () => {
    insertKeys = createIris(keyCount, 'resource');
    lookupKeys = [ ...createIris(keyCount, 'resource'), ...createIris(keyCount, 'absent') ];
    if (collectGarbage) {
      forceGarbageCollection();
    }
  };
}

// Each collection type has its own loops, as a loop shared between types would skew the comparison.
function benchNativeSet({ rounds }: IBenchmarkOptions): () => void {
  return () => {
    const set = new Set<string>();
    for (const key of insertKeys) {
      set.add(key);
    }
    let found = 0;
    for (let round = 0; round < rounds; round++) {
      for (const key of lookupKeys) {
        if (set.has(key)) {
          found++;
        }
      }
    }
    expect(found).toBe(insertKeys.length * rounds);
  };
}

function benchBigSet({ rounds, maxChunkSize }: IBenchmarkOptions): () => void {
  return () => {
    const set = new BigSet<string>(undefined, maxChunkSize);
    for (const key of insertKeys) {
      set.add(key);
    }
    let found = 0;
    for (let round = 0; round < rounds; round++) {
      for (const key of lookupKeys) {
        if (set.has(key)) {
          found++;
        }
      }
    }
    expect(found).toBe(insertKeys.length * rounds);
  };
}

function benchNativeMap({ rounds }: IBenchmarkOptions): () => void {
  return () => {
    const map = new Map<string, number>();
    for (const [ index, key ] of insertKeys.entries()) {
      map.set(key, index);
    }
    let found = 0;
    for (let round = 0; round < rounds; round++) {
      for (const key of lookupKeys) {
        if (map.get(key) !== undefined) {
          found++;
        }
      }
    }
    expect(found).toBe(insertKeys.length * rounds);
  };
}

function benchBigMap({ rounds, maxChunkSize }: IBenchmarkOptions): () => void {
  return () => {
    const map = new BigMap<string, number>(undefined, maxChunkSize);
    for (const [ index, key ] of insertKeys.entries()) {
      map.set(key, index);
    }
    let found = 0;
    for (let round = 0; round < rounds; round++) {
      for (const key of lookupKeys) {
        if (map.get(key) !== undefined) {
          found++;
        }
      }
    }
    expect(found).toBe(insertKeys.length * rounds);
  };
}

function benchPlainObject({ rounds }: IBenchmarkOptions): () => void {
  return () => {
    const record: Record<string, number> = {};
    for (const [ index, key ] of insertKeys.entries()) {
      record[key] = index;
    }
    let found = 0;
    for (let round = 0; round < rounds; round++) {
      for (const key of lookupKeys) {
        if (record[key] !== undefined) {
          found++;
        }
      }
    }
    expect(found).toBe(insertKeys.length * rounds);
  };
}

function benchBigRecord({ rounds, maxChunkSize }: IBenchmarkOptions): () => void {
  return () => {
    const record = new BigRecord<number>(undefined, maxChunkSize);
    for (const [ index, key ] of insertKeys.entries()) {
      record.set(key, index);
    }
    let found = 0;
    for (let round = 0; round < rounds; round++) {
      for (const key of lookupKeys) {
        if (record.get(key) !== undefined) {
          found++;
        }
      }
    }
    expect(found).toBe(insertKeys.length * rounds);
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

useAllCollectionTypes();

const workloads = {
  lookups: {
    set: [ benchNativeSet, benchBigSet ],
    map: [ benchNativeMap, benchBigMap ],
    record: [ benchPlainObject, benchBigRecord ],
  },
  deletions: {
    set: [ benchNativeSetDeletions, benchBigSetDeletions ],
    map: [ benchNativeMapDeletions, benchBigMapDeletions ],
    record: [ benchPlainObjectDeletions, benchBigRecordDeletions ],
  },
} satisfies Record<string, WorkloadFactories>;

/**
 * Optional settings of a comparison.
 */
interface IComparisonWithFreshKeysOptions {
  // The number of rounds that look up all keys and as many absent keys.
  rounds?: number;
  // Whether the benchmarks look up the keys, or iterate over them and delete them.
  workload?: keyof typeof workloads;
  // Whether to force a garbage collection before each iteration. Native Sets and Maps are built into V8, and the
  // collections of useAllCollectionTypes stay alive, but plain objects lose their optimized code in one, which costs
  // a few milliseconds per iteration. So only suites whose iterations are long and leave much garbage should enable it.
  collectGarbage?: boolean;
  // The timeout of each comparison in milliseconds.
  timeout?: number;
}

/**
 * Compare each collection with its native counterpart on keys built anew before each iteration.
 * @param description The name of the comparison.
 * @param keyCount The number of keys to insert.
 * @param runOptions The number of samples and warmup iterations, which must be few as building keys is slow.
 * @param options Optional settings of the comparison.
 */
function describeComparisonWithFreshKeys(
  description: string,
  keyCount: number,
  runOptions: BenchRunOptions,
  options: IComparisonWithFreshKeysOptions = {},
): void {
  const { rounds = 1, workload = 'lookups', collectGarbage = true, timeout } = options;
  describeComparisonWithNative(description, workloads[workload], {
    keyCount,
    rounds,
    beforeEach: createKeys(keyCount, collectGarbage),
    runOptions,
    timeout,
  });
}

// Lookups after the first round skip hashing and 1k keys fit in the CPU cache, so the collections' methods dominate.
describeComparisonWithFreshKeys(
  '1k keys, looked up 100 times',
  1_000,
  { iterations: 64, time: 0, warmupIterations: 16, warmupTime: 0 },
  { rounds: 100, collectGarbage: false },
);

describeComparisonWithFreshKeys('100k keys', 100_000, { iterations: 16, time: 0, warmupIterations: 4, warmupTime: 0 });

// Tables of this size exceed CPU caches. As each iteration takes seconds, this takes even fewer samples.
describeComparisonWithFreshKeys(
  '1M keys',
  1_000_000,
  { iterations: 5, time: 0, warmupIterations: 1, warmupTime: 0 },
  { timeout: 120_000 },
);

// Runs last, so the benchmarks above run in the same state as before deletions were supported.
describeComparisonWithFreshKeys(
  '100k keys, iterated and deleted',
  100_000,
  { iterations: 16, time: 0, warmupIterations: 4, warmupTime: 0 },
  { workload: 'deletions' },
);
