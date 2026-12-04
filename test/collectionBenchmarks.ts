/* eslint-disable unicorn/no-array-for-each -- The rule takes forEach of the collections for that of arrays. */
import type { Bench, BenchRegistration, BenchRunOptions } from 'vitest';
import { describe, expect, it } from 'vitest';
import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { BigSet } from '../lib/BigSet.js';

/**
 * Create IRIs to use as keys.
 * @param count The number of IRIs.
 * @param path The path segment that distinguishes these IRIs from others.
 * @return The IRIs.
 */
export function createIris(count: number, path: string): string[] {
  return Array.from({ length: count }, (_, index) => `http://example.org/${path}/${index}`);
}

/**
 * Collect the garbage of earlier iterations outside the measurement, which needs node's --expose-gc.
 */
export function forceGarbageCollection(): void {
  globalThis.gc?.();
}

// Collections and iterators that stay alive, so their hidden classes do too: when those die in a forced collection,
// V8 discards the optimized code that refers to them, and the next iteration would run unoptimized code.
const objectsInUse: unknown[] = [];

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
    // Started iterators also keep the iterators of their chunks alive.
    const iterators = [ set, map, record ].flatMap(collection => [
      collection.keys(),
      collection.values(),
      collection.entries(),
    ]);
    for (const iterator of iterators) {
      iterator.next();
    }
    objectsInUse.push(set, map, record, ...iterators);
  }
}

// Runs on import, so every bench file measures after the same warmup.
useAllCollectionTypes();

/**
 * What a benchmark is created for.
 */
export interface IBenchmarkOptions {
  // The number of keys in the collection.
  keyCount: number;
  // The number of rounds over all keys.
  rounds: number;
  // The number of keys after which a collection of this package starts a next chunk.
  maxChunkSize?: number;
}

// Creates the measured function of a benchmark, after building what it measures, if anything.
export type BenchmarkFactory = (options: IBenchmarkOptions) => () => void;

// The names of each collection type and its native counterpart, in the order in which they are benchmarked.
const collectionTypes = <const> [
  { test: 'set', nativeName: 'native Set', bigName: 'BigSet' },
  { test: 'map', nativeName: 'native Map', bigName: 'BigMap' },
  { test: 'record', nativeName: 'plain object', bigName: 'BigRecord' },
];

/**
 * The benchmark factories of a workload on the native and the big collection, per collection type it applies to.
 */
export type WorkloadFactories = Partial<Record<
  typeof collectionTypes[number]['test'],
  [ native: BenchmarkFactory, big: BenchmarkFactory ]
>>;

/**
 * How the benchmarks of a comparison run.
 */
export interface IComparisonOptions extends Pick<IBenchmarkOptions, 'keyCount'> {
  // The number of rounds over all keys, 1 by default.
  rounds?: number;
  // Runs before each iteration of each benchmark, outside the measurement.
  beforeEach: () => void;
  // The number of samples and warmup iterations.
  runOptions: BenchRunOptions;
  // The timeout of each comparison in milliseconds.
  timeout?: number;
}

/**
 * Register a benchmark that is created before each phase (warmup and run) and released after it,
 * as Vitest keeps registered functions alive, and with them any collections they hold.
 * @param bench The bench fixture of the test.
 * @param name The name of the benchmark.
 * @param beforeEach Runs before each iteration, outside the measurement.
 * @param createBenchmark Creates the measured function.
 * @return The registered benchmark.
 */
function registerBenchmark(
  bench: Bench,
  name: string,
  beforeEach: () => void,
  createBenchmark: () => () => void,
): BenchRegistration<string> {
  const throwOutsidePhase = (): never => {
    throw new Error(`The benchmark ${name} ran outside a phase`);
  };
  let benchmark: () => void = throwOutsidePhase;
  return bench(name, {
    // Otherwise, tinybench calls the function once on registration to find out.
    async: false,
    beforeAll() {
      benchmark = createBenchmark();
    },
    beforeEach,
    afterAll() {
      benchmark = throwOutsidePhase;
    },
  }, () => benchmark());
}

/**
 * Compare each collection with its native counterpart, both in one chunk and spread over four chunks.
 * Each test names its native benchmark in its meta, which the CI comparison divides the other times by.
 * @param description The name of the comparison.
 * @param factoriesByType The benchmark factories per collection type.
 * @param options How the benchmarks run.
 */
export function describeComparisonWithNative(
  description: string,
  factoriesByType: WorkloadFactories,
  options: IComparisonOptions,
): void {
  const { keyCount, rounds = 1, beforeEach, runOptions, timeout } = options;
  const comparisons = collectionTypes.flatMap(({ test, nativeName, bigName }) => {
    const factories = factoriesByType[test];
    return factories ? [{ test, nativeName, bigName, factories }] : [];
  });
  describe(description, () => {
    const benchmarkOptions = { keyCount, rounds };
    // Spreads the keys over four chunks, to measure the cost of several chunks.
    const fourChunksOptions = { ...benchmarkOptions, maxChunkSize: Math.ceil(keyCount / 4) };

    it.for(comparisons)('$test', { timeout }, async(comparison, { bench, task }) => {
      const { nativeName, bigName, factories: [ benchNative, benchBig ] } = comparison;
      const native = registerBenchmark(bench, nativeName, beforeEach, () => benchNative(benchmarkOptions));
      task.meta.nativeBenchmark = native.name;
      await bench.compare(
        native,
        registerBenchmark(bench, bigName, beforeEach, () => benchBig(benchmarkOptions)),
        registerBenchmark(bench, `${bigName} over four chunks`, beforeEach, () => benchBig(fourChunksOptions)),
        runOptions,
      );
    });
  });
}
