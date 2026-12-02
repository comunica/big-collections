import { describe, expect, it } from 'vitest';
import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { BigSet } from '../lib/BigSet.js';

/**
 * Create a seeded random number generator (mulberry32), so failures are reproducible.
 * @param seed The seed.
 * @return A function that returns a random integer below its argument.
 */
function createRandom(seed: number): (below: number) => number {
  let state = seed;
  return (below) => {
    state = Math.trunc(state + 0x6D_2B_79_F5);
    let result = Math.imul(state ^ (state >>> 15), state | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) % below;
  };
}

// The number of insertions that each chunk below takes, as native chunks do at their maximum size:
// a deleted key keeps its room.
let insertionLimit = 0;

class LimitedSet<TValue> extends Set<TValue> {
  private insertions = 0;

  public override add(value: TValue): this {
    if (!this.has(value) && ++this.insertions > insertionLimit) {
      throw new RangeError('Set maximum size exceeded');
    }
    return super.add(value);
  }
}

class LimitedMap<TKey, TValue> extends Map<TKey, TValue> {
  private insertions = 0;

  public override set(key: TKey, value: TValue): this {
    if (!this.has(key) && ++this.insertions > insertionLimit) {
      throw new RangeError('Map maximum size exceeded');
    }
    return super.set(key, value);
  }
}

class LimitedBigSet<TValue> extends BigSet<TValue> {
  protected override createChunk(): Set<TValue> {
    return new LimitedSet();
  }
}

class LimitedBigMap<TKey, TValue> extends BigMap<TKey, TValue> {
  protected override createChunk(): Map<TKey, TValue> {
    return new LimitedMap();
  }
}

/**
 * The operations that a random run applies to both a collection of this package and its native counterpart.
 */
interface ISubject<TEntry> {
  collection: BigSet<string> | BigMap<string, number> | BigRecord<number>;
  native: Set<string> | Map<string, number>;
  insert: (key: string, value: number) => void;
  iterate: () => Iterator<TEntry>;
  iterateNative: () => Iterator<TEntry>;
}

interface IOngoingIteration<TEntry> {
  iterator: Iterator<TEntry>;
  nativeIterator: Iterator<TEntry>;
}

function getChunkSizes(collection: ISubject<unknown>['collection']): number[] {
  return collection['chunks'].map(chunk => chunk.size);
}

/**
 * Check that no chunk can be removed and no chunks can be merged, which holds when no chunk is being iterated.
 */
function expectCompact(collection: ISubject<unknown>['collection'], maxChunkSize: number): void {
  const sizes = getChunkSizes(collection);
  for (let i = 0; i < sizes.length - 1; i++) {
    expect(sizes[i], `chunk ${i} of sizes ${sizes.join(',')}`).toBeGreaterThan(0);
    expect(sizes[i] + sizes[i + 1], `chunks ${i} and ${i + 1} of sizes ${sizes.join(',')}`)
      .toBeGreaterThan(Math.floor(maxChunkSize / 2));
  }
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
 * Apply random operations to a collection and its native counterpart, and expect them to behave the same.
 */
function runRandomOperations<TEntry>(
  createSubject: (maxChunkSize: number) => ISubject<TEntry>,
  { seed, maxChunkSize, insertWhileIterating, abandonIterations }: IRunOptions,
): void {
  const random = createRandom(seed);
  insertionLimit = maxChunkSize;
  const { collection, native, insert, iterate, iterateNative } = createSubject(maxChunkSize);
  const iterations: IOngoingIteration<TEntry>[] = [];
  let abandoned = false;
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
      if (abandonIterations && random(2) === 0) {
        abandoned = true;
      } else {
        iterator.return!();
      }
    }
    expect(collection.has(key)).toBe(native.has(key));
    expect(collection.size).toBe(native.size);
    expect(collection['first']).toBe(collection['chunks'][0]);
    if (iterations.length === 0 && !abandoned) {
      expectCompact(collection, maxChunkSize);
    }
    if (random(10) === 0) {
      expect([ ...{ [Symbol.iterator]: iterate } ], `step ${step}`).toEqual([ ...{ [Symbol.iterator]: iterateNative } ]);
    }
  }
}

const maxChunkSizes = [ 1, 2, 3, 4, 7, 16 ];
const seeds = Array.from({ length: 40 }, (_, seed) => seed);

describe('random operations', () => {
  describe.each([
    { abandonIterations: false },
    { abandonIterations: true },
  ])('with abandoned iterations: $abandonIterations', ({ abandonIterations }) => {
    it.each(maxChunkSizes)('keep a BigSet with chunks of %s equal to a native Set', (maxChunkSize) => {
      for (const seed of seeds) {
        runRandomOperations((): ISubject<string> => {
          const collection = new LimitedBigSet<string>(maxChunkSize);
          const native = new Set<string>();
          return {
            collection,
            native,
            insert(key) {
              expect(collection.add(key)).toBe(!native.has(key));
              native.add(key);
            },
            iterate: () => collection.values(),
            iterateNative: () => native.values(),
          };
        }, { seed, maxChunkSize, insertWhileIterating: true, abandonIterations });
      }
    });

    it.each(maxChunkSizes)('keep a BigMap with chunks of %s equal to a native Map', (maxChunkSize) => {
      for (const seed of seeds) {
        runRandomOperations((): ISubject<[string, number]> => {
          const collection = new LimitedBigMap<string, number>(maxChunkSize);
          const native = new Map<string, number>();
          return {
            collection,
            native,
            insert(key, value) {
              collection.set(key, value);
              native.set(key, value);
              expect(collection.get(key)).toBe(value);
            },
            iterate: () => collection.entries(),
            iterateNative: () => native.entries(),
          };
        }, { seed, maxChunkSize, insertWhileIterating: true, abandonIterations });
      }
    });

    it.each(maxChunkSizes)('keep a BigRecord with chunks of %s equal to a native Map', (maxChunkSize) => {
      for (const seed of seeds) {
        runRandomOperations((): ISubject<[string, number]> => {
          const collection = new BigRecord<number>(maxChunkSize);
          const native = new Map<string, number>();
          return {
            collection,
            native,
            insert(key, value) {
              collection.set(key, value);
              native.set(key, value);
              expect(collection.get(key)).toBe(value);
            },
            iterate: () => collection.entries(),
            iterateNative: () => native.entries(),
          };
          // Like plain objects, records do not necessarily visit keys that are inserted while iterating.
        }, { seed, maxChunkSize, insertWhileIterating: false, abandonIterations });
      }
    });
  });
});
