import { describe, expect, it } from 'vitest';
import type { BigMap } from '../lib/BigMap.js';
import type { BigRecord } from '../lib/BigRecord.js';
import type { BigSet } from '../lib/BigSet.js';
import { LimitedBigMap, LimitedBigRecord, LimitedBigSet } from './chunkedCollections.js';

/**
 * Create a seeded random number generator (mulberry32), so failures are reproducible.
 * @param seed The seed.
 * @return A function that returns a random integer below its argument.
 */
function createRandom(seed: number): (below: number) => number {
  let state = seed;
  return (below) => {
    state = (state + 0x6D_2B_79_F5) >>> 0;
    let result = Math.imul(state ^ (state >>> 15), state | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) % below;
  };
}

/**
 * A collection of this package and its native counterpart, to which a random run applies the same operations.
 */
interface ISubject {
  collection: BigSet<string> | BigMap<string, number> | BigRecord<number>;
  native: Set<string> | Map<string, number>;
  insert: (key: string, value: number) => void;
  iterate: () => Iterator<unknown>;
  iterateNative: () => Iterator<unknown>;
}

function createSetSubject(collection: BigSet<string>): ISubject {
  const native = new Set<string>();
  return {
    collection,
    native,
    insert(key) {
      expect(collection.add(key)).toBe(collection);
      native.add(key);
    },
    iterate: () => collection.values(),
    iterateNative: () => native.values(),
  };
}

function createMapSubject(collection: BigMap<string, number> | BigRecord<number>): ISubject {
  const native = new Map<string, number>();
  return {
    collection,
    native,
    insert(key, value) {
      expect(collection.set(key, value)).toBe(collection);
      native.set(key, value);
      expect(collection.get(key)).toBe(value);
    },
    iterate: () => collection.entries(),
    iterateNative: () => native.entries(),
  };
}

/**
 * Options of a random run.
 */
interface IRunOptions {
  seed: number;
  maxChunkSize: number;
  // Whether keys may be inserted while iterations are ongoing.
  insertWhileIterating: boolean;
  // Whether iterations may be abandoned without closing them, which keeps their chunk pinned.
  abandonIterations: boolean;
}

/**
 * Check that no chunk can be removed, and that no neighbors can be merged unless an iteration is within one of them.
 * @param collection The collection to check the chunks of.
 * @param maxChunkSize Its maximum chunk size.
 */
function expectCompact(collection: ISubject['collection'], maxChunkSize: number): void {
  const chunks: { size: number }[] = collection['chunks'];
  // eslint-disable-next-line ts/dot-notation -- Bracket access reads the private pin counts.
  const pinCounts: Map<unknown, number> = collection['pinCounts'];
  const uncompact = chunks.slice(1).findIndex((next, i) => chunks[i].size === 0 ||
    (chunks[i].size + next.size <= Math.floor(maxChunkSize / 2) && !pinCounts.has(chunks[i]) && !pinCounts.has(next)));
  expect(uncompact, `chunk sizes ${chunks.map(chunk => chunk.size).join(',')}`).toBe(-1);
}

/**
 * Apply random operations to a collection and its native counterpart, and expect them to behave the same.
 * @param subject The collection and its native counterpart.
 * @param options The options of the run.
 */
function runRandomOperations(subject: ISubject, options: IRunOptions): void {
  const { collection, native, insert, iterate, iterateNative } = subject;
  const { seed, maxChunkSize, insertWhileIterating, abandonIterations } = options;
  const random = createRandom(seed);
  const iterations: { iterator: Iterator<unknown>; nativeIterator: Iterator<unknown> }[] = [];
  for (let step = 0; step < 600; step++) {
    const key = `key${random(maxChunkSize * 6)}`;
    const operation = random(100);
    if (operation < 38) {
      if (insertWhileIterating || iterations.length === 0 || native.has(key)) {
        insert(key, step);
      }
    } else if (operation < 70) {
      expect(collection.delete(key)).toBe(native.delete(key));
    } else if (operation < 71) {
      collection.clear();
      native.clear();
    } else if (operation < 76) {
      iterations.push({ iterator: iterate(), nativeIterator: iterateNative() });
    } else if (operation < 96 && iterations.length > 0) {
      const index = random(iterations.length);
      const { iterator, nativeIterator } = iterations[index];
      const item = iterator.next();
      expect(item, `step ${step}`).toEqual(nativeIterator.next());
      if (item.done) {
        iterations.splice(index, 1);
      }
    } else if (iterations.length > 0) {
      const [{ iterator }] = iterations.splice(random(iterations.length), 1);
      // An abandoned iteration keeps its chunk pinned.
      if (!abandonIterations || random(2) === 0) {
        iterator.return!();
      }
    }
    expect(collection.has(key)).toBe(native.has(key));
    expect(collection.size).toBe(native.size);
    expect(collection['firstChunk']).toBe(collection['chunks'][0]);
    expectCompact(collection, maxChunkSize);
    if (random(10) === 0) {
      expect([ ...{ [Symbol.iterator]: iterate } ], `step ${step}`).toEqual([ ...{ [Symbol.iterator]: iterateNative } ]);
    }
  }
}

describe.each(<{ name: string; createSubject: (maxChunkSize: number) => ISubject; insertWhileIterating: boolean }[]> [
  {
    name: 'BigSet',
    createSubject: maxChunkSize => createSetSubject(new LimitedBigSet(undefined, maxChunkSize)),
    insertWhileIterating: true,
  },
  {
    name: 'BigMap',
    createSubject: maxChunkSize => createMapSubject(new LimitedBigMap(undefined, maxChunkSize)),
    insertWhileIterating: true,
  },
  {
    name: 'BigRecord',
    createSubject: maxChunkSize => createMapSubject(new LimitedBigRecord(undefined, maxChunkSize)),
    // Like plain objects, records do not necessarily visit keys that are inserted while iterating.
    insertWhileIterating: false,
  },
])('random operations on a $name', ({ createSubject, insertWhileIterating }) => {
  describe.each([ false, true ])('with abandoned iterations: %s', (abandonIterations) => {
    describe.each([ 1, 2, 3, 4, 7, 16 ])('and chunks of %s', (maxChunkSize) => {
      it.for(Array.from({ length: 40 }, (_, seed) => seed))('behave as the native counterpart with seed %s', (seed) => {
        const options = { seed, maxChunkSize, insertWhileIterating, abandonIterations };
        runRandomOperations(createSubject(maxChunkSize), options);
      });
    });
  });
});
