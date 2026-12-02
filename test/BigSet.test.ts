/* eslint-disable unicorn/no-array-for-each -- The rule takes forEach of the collections for that of arrays. */
import { beforeEach, describe, expect, it } from 'vitest';
import { BigSet } from '../lib/BigSet.js';
import { MAX_NATIVE_COLLECTION_SIZE } from '../lib/ChunkedCollection.js';
import { getChunkSizes } from './chunkedCollections.js';

function createSet<TValue>(values: TValue[], maxChunkSize = 2): BigSet<TValue> {
  const set = new BigSet<TValue>(maxChunkSize);
  for (const value of values) {
    set.add(value);
  }
  return set;
}

describe('BigSet', () => {
  it('returns itself from adding, as a native Set does', () => {
    const set = new BigSet<string>();
    expect(set.add('a').add('a').add('b')).toBe(set);
    expect([ ...set ]).toEqual([ 'a', 'b' ]);
  });

  it('holds more values than a native Set, also after deleting from one at its maximum size', () => {
    const set = new BigSet<number>();
    for (let value = 0; value < MAX_NATIVE_COLLECTION_SIZE - 1; value++) {
      set.add(value);
    }
    // A native Set of this size throws on adding two values after deleting one, as the deleted one keeps its room.
    expect(set.delete(0)).toBe(true);
    set.add(-1).add(-2).add(-3);
    expect(set.size).toBe(MAX_NATIVE_COLLECTION_SIZE + 1);
    expect(set.has(-3)).toBe(true);
  }, 60_000);

  describe('iterating', () => {
    let set: BigSet<string>;

    beforeEach(() => {
      set = createSet([ 'a', 'b', 'c', 'd', 'e' ]);
    });

    it('iterates over its values, keys, and entries in insertion order', () => {
      expect([ ...set ]).toEqual([ 'a', 'b', 'c', 'd', 'e' ]);
      expect([ ...set.values() ]).toEqual([ 'a', 'b', 'c', 'd', 'e' ]);
      expect([ ...set.keys() ]).toEqual([ 'a', 'b', 'c', 'd', 'e' ]);
      expect([ ...set.entries() ]).toEqual([[ 'a', 'a' ], [ 'b', 'b' ], [ 'c', 'c' ], [ 'd', 'd' ], [ 'e', 'e' ]]);
    });

    it('calls a function for each value', () => {
      const thisArg = {};
      const calls: unknown[][] = [];
      set.forEach(function(this: unknown, ...args) {
        calls.push([ this, ...args ]);
      }, thisArg);
      expect(calls).toEqual([ 'a', 'b', 'c', 'd', 'e' ].map(value => [ thisArg, value, value, set ]));
      expect(calls[0][0]).toBe(thisArg);
      expect(calls[0][3]).toBe(set);
    });
  });

  describe('combined with a set-like object', () => {
    let set: BigSet<number>;
    let small: Set<number>;
    let large: Set<number>;

    beforeEach(() => {
      set = createSet([ 1, 2, 3, 4, 5 ]);
      small = new Set([ 4, 9, 1 ]);
      large = new Set([ 9, 8, 5, 7, 6, 2, 0 ]);
    });

    it('returns sets with its own maximum chunk size', () => {
      // The union is copied from this set, and the intersection is built anew.
      expect(getChunkSizes(set.union(small))).toEqual([ 2, 2, 2 ]);
      expect(getChunkSizes(set.intersection(new Set([ 1, 2, 3, 4, 5, 6 ])))).toEqual([ 2, 2, 1 ]);
    });

    it('takes the union', () => {
      expect([ ...set.union(small) ]).toEqual([ 1, 2, 3, 4, 5, 9 ]);
      expect([ ...set.union(new Set([ 'a' ])) ]).toEqual([ 1, 2, 3, 4, 5, 'a' ]);
      expect(set.size).toBe(5);
    });

    it('takes the intersection in the order of the smaller one', () => {
      expect([ ...set.intersection(small) ]).toEqual([ 4, 1 ]);
      expect([ ...set.intersection(large) ]).toEqual([ 2, 5 ]);
      expect([ ...set.intersection(new Set([ 5, 4, 3, 2, 1 ])) ]).toEqual([ 1, 2, 3, 4, 5 ]);
      expect([ ...set.intersection(new Set<number>()) ]).toEqual([]);
    });

    it('takes the difference', () => {
      expect([ ...set.difference(small) ]).toEqual([ 2, 3, 5 ]);
      expect([ ...set.difference(large) ]).toEqual([ 1, 3, 4 ]);
      expect(set.size).toBe(5);
    });

    it('takes the symmetric difference', () => {
      expect([ ...set.symmetricDifference(small) ]).toEqual([ 2, 3, 5, 9 ]);
      expect([ ...set.symmetricDifference(large) ]).toEqual([ 1, 3, 4, 9, 8, 7, 6, 0 ]);
    });

    it('checks whether it is a subset', () => {
      expect(set.isSubsetOf(small)).toBe(false);
      expect(set.isSubsetOf(large)).toBe(false);
      expect(set.isSubsetOf(new Set([ 5, 4, 3, 2, 1 ]))).toBe(true);
      expect(set.isSubsetOf(new Set([ 0, 5, 4, 3, 2, 1 ]))).toBe(true);
    });

    it('checks whether it is a superset', () => {
      expect(set.isSupersetOf(small)).toBe(false);
      expect(set.isSupersetOf(large)).toBe(false);
      expect(set.isSupersetOf(new Set([ 5, 1 ]))).toBe(true);
      expect(set.isSupersetOf(new Set())).toBe(true);
    });

    it('checks whether it is disjoint', () => {
      expect(set.isDisjointFrom(small)).toBe(false);
      expect(set.isDisjointFrom(large)).toBe(false);
      expect(set.isDisjointFrom(new Set([ 9, 8 ]))).toBe(true);
      expect(set.isDisjointFrom(new Set([ 9, 8, 7, 6, 0, -1 ]))).toBe(true);
    });

    it('takes the keys of a map', () => {
      expect([ ...set.intersection(new Map([[ 5, 'a' ], [ 6, 'b' ]])) ]).toEqual([ 5 ]);
    });

    it('closes the iterator of the keys when it does not consume all of them', () => {
      const other = createSet([ 9, 1, 2, 3, 4, 5 ], 4);
      expect(createSet([ 0, 1, 2, 3, 4, 5, 6 ]).isSupersetOf(other)).toBe(false);
      for (const value of [ 2, 3, 4, 1 ]) {
        other.delete(value);
      }
      // An iterator that is left open would keep the first chunk from being merged.
      expect(getChunkSizes(other)).toEqual([ 2 ]);
    });

    it('closes its own iteration when it finds a common value', () => {
      const first = createSet([ 1, 2, 3, 4, 5, 6 ], 4);
      expect(first.isDisjointFrom(new Set([ 9, 8, 7, 6, 5, 4, 1 ]))).toBe(false);
      for (const value of [ 2, 3, 4, 6 ]) {
        first.delete(value);
      }
      expect(getChunkSizes(first)).toEqual([ 2 ]);
    });

    it('copies itself chunk by chunk, without the room of deleted values', () => {
      const sparse = createSet([ 1, 2, 3, 4, 5, 6 ], 4);
      sparse.delete(6);
      sparse.delete(2);
      const union = sparse.union(new Set([ 7, 8, 9, 2 ]));
      expect([ ...union ]).toEqual([ 1, 3, 4, 5, 7, 8, 9, 2 ]);
      expect(getChunkSizes(union)).toEqual([ 3, 4, 1 ]);
      expect([ ...sparse ]).toEqual([ 1, 3, 4, 5 ]);
    });
  });
});
