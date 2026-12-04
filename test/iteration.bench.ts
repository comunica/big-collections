/* eslint-disable unicorn/no-array-for-each -- The rule takes forEach of the collections for that of arrays. */
import type { BenchRunOptions } from 'vitest';
import { expect } from 'vitest';
import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { BigSet } from '../lib/BigSet.js';
import type { IBenchmarkOptions, WorkloadFactories } from './collectionBenchmarks.js';
import { createIris, describeComparisonWithNative, forceGarbageCollection } from './collectionBenchmarks.js';

// Each benchmark factory builds its collection, so each iteration only iterates over it, for one or more rounds,
// asserting the number of entries visited so the iteration cannot be optimized away.
// This file runs in its own process, so CI can run it more often than the slower collections.bench.ts.

/**
 * Create the values of a set.
 * @param keyCount The number of values.
 * @return The values.
 */
function createValues(keyCount: number): string[] {
  return createIris(keyCount, 'resource');
}

/**
 * Create the entries of a map or record, each key paired with its index.
 * @param keyCount The number of entries.
 * @return The entries.
 */
function createEntries(keyCount: number): [ string, number ][] {
  return createValues(keyCount).map((key, index) => [ key, index ]);
}

// Each collection type has its own loops, as a loop shared between types would skew the comparison.
function benchNativeSetValues({ keyCount, rounds }: IBenchmarkOptions): () => void {
  const set = new Set(createValues(keyCount));
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      for (const value of set) {
        visited += value.length > 0 ? 1 : 0;
      }
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchBigSetValues({ keyCount, rounds, maxChunkSize }: IBenchmarkOptions): () => void {
  const set = new BigSet(createValues(keyCount), maxChunkSize);
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      for (const value of set) {
        visited += value.length > 0 ? 1 : 0;
      }
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchNativeMapValues({ keyCount, rounds }: IBenchmarkOptions): () => void {
  const map = new Map(createEntries(keyCount));
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      for (const value of map.values()) {
        visited += value >= 0 ? 1 : 0;
      }
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchBigMapValues({ keyCount, rounds, maxChunkSize }: IBenchmarkOptions): () => void {
  const map = new BigMap(createEntries(keyCount), maxChunkSize);
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      for (const value of map.values()) {
        visited += value >= 0 ? 1 : 0;
      }
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchPlainObjectValues({ keyCount, rounds }: IBenchmarkOptions): () => void {
  const record = Object.fromEntries(createEntries(keyCount));
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      for (const value of Object.values(record)) {
        visited += value >= 0 ? 1 : 0;
      }
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchBigRecordValues({ keyCount, rounds, maxChunkSize }: IBenchmarkOptions): () => void {
  const record = new BigRecord(createEntries(keyCount), maxChunkSize);
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      for (const value of record.values()) {
        visited += value >= 0 ? 1 : 0;
      }
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchNativeSetEntries({ keyCount, rounds }: IBenchmarkOptions): () => void {
  const set = new Set(createValues(keyCount));
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      for (const [ value, sameValue ] of set.entries()) {
        visited += value.length > 0 && sameValue.length > 0 ? 1 : 0;
      }
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchBigSetEntries({ keyCount, rounds, maxChunkSize }: IBenchmarkOptions): () => void {
  const set = new BigSet(createValues(keyCount), maxChunkSize);
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      for (const [ value, sameValue ] of set.entries()) {
        visited += value.length > 0 && sameValue.length > 0 ? 1 : 0;
      }
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchNativeMapEntries({ keyCount, rounds }: IBenchmarkOptions): () => void {
  const map = new Map(createEntries(keyCount));
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      for (const [ key, value ] of map) {
        visited += key.length > 0 && value >= 0 ? 1 : 0;
      }
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchBigMapEntries({ keyCount, rounds, maxChunkSize }: IBenchmarkOptions): () => void {
  const map = new BigMap(createEntries(keyCount), maxChunkSize);
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      for (const [ key, value ] of map) {
        visited += key.length > 0 && value >= 0 ? 1 : 0;
      }
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchPlainObjectEntries({ keyCount, rounds }: IBenchmarkOptions): () => void {
  const record = Object.fromEntries(createEntries(keyCount));
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      for (const [ key, value ] of Object.entries(record)) {
        visited += key.length > 0 && value >= 0 ? 1 : 0;
      }
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchBigRecordEntries({ keyCount, rounds, maxChunkSize }: IBenchmarkOptions): () => void {
  const record = new BigRecord(createEntries(keyCount), maxChunkSize);
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      for (const [ key, value ] of record) {
        visited += key.length > 0 && value >= 0 ? 1 : 0;
      }
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchNativeSetForEach({ keyCount, rounds }: IBenchmarkOptions): () => void {
  const set = new Set(createValues(keyCount));
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      set.forEach((value) => {
        visited += value.length > 0 ? 1 : 0;
      });
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchBigSetForEach({ keyCount, rounds, maxChunkSize }: IBenchmarkOptions): () => void {
  const set = new BigSet(createValues(keyCount), maxChunkSize);
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      set.forEach((value) => {
        visited += value.length > 0 ? 1 : 0;
      });
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchNativeMapForEach({ keyCount, rounds }: IBenchmarkOptions): () => void {
  const map = new Map(createEntries(keyCount));
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      map.forEach((value, key) => {
        visited += key.length > 0 && value >= 0 ? 1 : 0;
      });
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

function benchBigMapForEach({ keyCount, rounds, maxChunkSize }: IBenchmarkOptions): () => void {
  const map = new BigMap(createEntries(keyCount), maxChunkSize);
  return () => {
    let visited = 0;
    for (let round = 0; round < rounds; round++) {
      map.forEach((value, key) => {
        visited += key.length > 0 && value >= 0 ? 1 : 0;
      });
    }
    expect(visited).toBe(keyCount * rounds);
  };
}

const valuesFactories: WorkloadFactories = {
  set: [ benchNativeSetValues, benchBigSetValues ],
  map: [ benchNativeMapValues, benchBigMapValues ],
  record: [ benchPlainObjectValues, benchBigRecordValues ],
};

// Iterations take milliseconds, so the forced garbage collection before each dominates the run time.
const runOptions: BenchRunOptions = { iterations: 32, time: 0, warmupIterations: 8, warmupTime: 0 };

/**
 * Compare iterating over each collection with iterating over its native counterpart.
 * @param description The name of the comparison.
 * @param factoriesByType The benchmark factories per collection type.
 * @param keyCount The number of keys in each collection.
 * @param rounds The number of rounds over all keys.
 */
function describeIterationComparison(
  description: string,
  factoriesByType: WorkloadFactories,
  keyCount: number,
  rounds?: number,
): void {
  describeComparisonWithNative(description, factoriesByType, {
    keyCount,
    rounds,
    beforeEach: forceGarbageCollection,
    runOptions,
    // Allows for runs that hit a slow mode.
    timeout: 120_000,
  });
}

describeIterationComparison('100k keys, for...of over values', valuesFactories, 100_000);

describeIterationComparison('100k keys, for...of over destructured entries', {
  set: [ benchNativeSetEntries, benchBigSetEntries ],
  map: [ benchNativeMapEntries, benchBigMapEntries ],
  record: [ benchPlainObjectEntries, benchBigRecordEntries ],
}, 100_000);

// Plain objects have no forEach.
describeIterationComparison('100k keys, forEach', {
  set: [ benchNativeSetForEach, benchBigSetForEach ],
  map: [ benchNativeMapForEach, benchBigMapForEach ],
}, 100_000);

// Iterating over few keys many times measures the fixed cost of each iteration, such as creating the iterator.
describeIterationComparison('8 keys, for...of over values 100k times', valuesFactories, 8, 100_000);
