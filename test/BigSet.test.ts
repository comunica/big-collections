/* eslint-disable unicorn/no-array-for-each -- The rule takes forEach of the collections for that of arrays. */
import { beforeEach, describe, expect, it } from 'vitest';
import type { ISetLike } from '../lib/BigSet.js';
import { BigSet } from '../lib/BigSet.js';
import { MAX_NATIVE_COLLECTION_SIZE } from '../lib/ChunkedCollection.js';
import { getChunkKeys } from './chunkedCollections.js';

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

  it('is tagged as a BigSet', () => {
    expect(Object.prototype.toString.call(new BigSet())).toBe('[object BigSet]');
  });

  it('is constructed from values, as a native Set is', () => {
    // Annotated rather than cast, so the compiler checks the constructor, which `implements Set` leaves out.
    const NativeLikeSet: new (values?: Iterable<string> | null) => Set<string> = BigSet;
    expect([ ...new NativeLikeSet([ 'a', 'b', 'a' ]) ]).toEqual([ 'a', 'b' ]);
    expect(new NativeLikeSet(null).size).toBe(0);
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
    const small = new Set([ 4, 9, 1 ]);
    const large = new Set([ 9, 8, 5, 7, 6, 2, 0 ]);
    let set: BigSet<number>;

    beforeEach(() => {
      set = createSet([ 1, 2, 3, 4, 5 ]);
    });

    // An intersection is in the order of the smaller set, or of this set if both are as large.
    it.each(<[ string, ISetLike<unknown>, unknown ][]> [
      [ 'union', small, [ 1, 2, 3, 4, 5, 9 ]],
      [ 'union', new Set([ 'a' ]), [ 1, 2, 3, 4, 5, 'a' ]],
      [ 'intersection', small, [ 4, 1 ]],
      [ 'intersection', large, [ 2, 5 ]],
      [ 'intersection', new Set([ 5, 4, 3, 2, 1 ]), [ 1, 2, 3, 4, 5 ]],
      [ 'intersection', new Set(), []],
      [ 'intersection', new Map([[ 5, 'a' ], [ 6, 'b' ]]), [ 5 ]],
      [ 'difference', small, [ 2, 3, 5 ]],
      [ 'difference', large, [ 1, 3, 4 ]],
      [ 'symmetricDifference', small, [ 2, 3, 5, 9 ]],
      [ 'symmetricDifference', large, [ 1, 3, 4, 9, 8, 7, 6, 0 ]],
      [ 'isSubsetOf', small, false ],
      [ 'isSubsetOf', large, false ],
      [ 'isSubsetOf', new Set([ 5, 4, 3, 2, 1 ]), true ],
      [ 'isSubsetOf', new Set([ 0, 5, 4, 3, 2, 1 ]), true ],
      [ 'isSupersetOf', small, false ],
      [ 'isSupersetOf', large, false ],
      [ 'isSupersetOf', new Set([ 5, 1 ]), true ],
      [ 'isSupersetOf', new Set(), true ],
      [ 'isDisjointFrom', small, false ],
      [ 'isDisjointFrom', large, false ],
      [ 'isDisjointFrom', new Set([ 9, 8 ]), true ],
      [ 'isDisjointFrom', new Set([ 9, 8, 7, 6, 0, -1 ]), true ],
    ])('%s(%o)', (method, other, expected) => {
      const result = (<(other: ISetLike<unknown>) => unknown> set[<keyof BigSet<number>> method]).call(set, other);
      expect(result instanceof BigSet ? [ ...result ] : result).toEqual(expected);
      expect([ ...set ]).toEqual([ 1, 2, 3, 4, 5 ]);
    });

    it('returns sets with its own maximum chunk size', () => {
      // The union is copied from this set, and the intersection is built anew.
      expect(getChunkKeys(set.union(small))).toEqual([[ 1, 2 ], [ 3, 4 ], [ 5, 9 ]]);
      expect(getChunkKeys(set.intersection(new Set([ 1, 2, 3, 4, 5, 6 ])))).toEqual([[ 1, 2 ], [ 3, 4 ], [ 5 ]]);
    });

    it('closes the iterations that it stops early', () => {
      const other = createSet([ 9, 1, 2 ]);
      expect(set.isSupersetOf(other)).toBe(false);
      expect(set.isDisjointFrom(other)).toBe(false);
      expect(set.isDisjointFrom(new Set([ 0, 6, 7, 8, 9, 1 ]))).toBe(false);
      expect(set.isSubsetOf(new Set([ 0, 6, 7, 8, 9, 2 ]))).toBe(false);
      // eslint-disable-next-line ts/dot-notation -- Bracket access reads the private pin counts.
      expect([ set['pinCounts'].size, other['pinCounts'].size ]).toEqual([ 0, 0 ]);
    });

    it('copies itself chunk by chunk, without the room of deleted values', () => {
      const sparse = createSet([ 1, 2, 3, 4, 5, 6 ], 4);
      sparse.delete(6);
      sparse.delete(2);
      const union = sparse.union(new Set([ 7, 8, 9, 2 ]));
      expect(getChunkKeys(union)).toEqual([[ 1, 3, 4 ], [ 5, 7, 8, 9 ], [ 2 ]]);
      expect([ ...sparse ]).toEqual([ 1, 3, 4, 5 ]);
    });
  });
});
