/* eslint-disable unicorn/no-array-for-each -- The rule takes forEach of the collections for that of arrays. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { MAX_NATIVE_COLLECTION_SIZE } from '../lib/ChunkedCollection.js';

type StringMap = BigMap<string, number | undefined> | BigRecord<number | undefined>;

// Annotated rather than cast, so the compiler checks the constructors, which `implements Map` leaves out.
const mapClasses: {
  name: string;
  createMap: (maxChunkSize?: number) => StringMap;
  NativeLikeMap: new (entries?: Iterable<readonly [string, number]> | null) => Map<string, number>;
}[] = [
  { name: 'BigMap', createMap: maxChunkSize => new BigMap(undefined, maxChunkSize), NativeLikeMap: BigMap },
  { name: 'BigRecord', createMap: maxChunkSize => new BigRecord(undefined, maxChunkSize), NativeLikeMap: BigRecord },
];

describe.each(mapClasses)('$name', ({ name, createMap, NativeLikeMap }) => {
  it('returns itself from setting, as a native Map does', () => {
    const map = createMap();
    expect(map.set('a', 1).set('b', 2)).toBe(map);
    expect(map.get('a')).toBe(1);
    expect(map.get('b')).toBe(2);
    expect(map.get('c')).toBeUndefined();
  });

  it(`is tagged as a ${name}`, () => {
    expect(Object.prototype.toString.call(createMap())).toBe(`[object ${name}]`);
  });

  it('is constructed from entries, as a native Map is', () => {
    expect([ ...new NativeLikeMap([[ 'a', 1 ], [ 'b', 2 ], [ 'a', 3 ]]) ]).toEqual([[ 'a', 3 ], [ 'b', 2 ]]);
    expect(new NativeLikeMap(null).size).toBe(0);
  });

  describe('over several chunks', () => {
    const keys = [ 'a', 'b', 'c', 'd', 'e' ];
    let map: StringMap;

    beforeEach(() => {
      map = createMap(2);
      for (const [ index, key ] of keys.entries()) {
        map.set(key, index);
      }
    });

    it('gets values from every chunk', () => {
      expect(keys.map(key => map.get(key))).toEqual([ 0, 1, 2, 3, 4 ]);
      expect(map.get('f')).toBeUndefined();
    });

    it('replaces values in the chunk that holds them', () => {
      map.set('a', 10);
      map.set('c', 12);
      map.set('e', 14);
      expect(keys.map(key => map.get(key))).toEqual([ 10, 1, 12, 3, 14 ]);
    });

    it('iterates over its entries, keys, and values in insertion order', () => {
      const entries = [[ 'a', 0 ], [ 'b', 1 ], [ 'c', 2 ], [ 'd', 3 ], [ 'e', 4 ]];
      expect([ ...map ]).toEqual(entries);
      expect([ ...map.entries() ]).toEqual(entries);
      expect([ ...map.keys() ]).toEqual(keys);
      expect([ ...map.values() ]).toEqual([ 0, 1, 2, 3, 4 ]);
    });

    it('iterates over the values that keys have when they are reached', () => {
      const values: (number | undefined)[] = [];
      for (const value of map.values()) {
        values.push(value);
        map.set('d', 13);
        map.delete('b');
      }
      expect(values).toEqual([ 0, 2, 13, 4 ]);
    });

    it('calls a function for each entry', () => {
      const thisArg = {};
      const calls: unknown[][] = [];
      map.forEach(function(this: unknown, ...args) {
        calls.push([ this, ...args ]);
      }, thisArg);
      expect(calls).toEqual(keys.map((key, index) => [ thisArg, index, key, map ]));
      expect(calls[0][0]).toBe(thisArg);
      expect(calls[0][3]).toBe(map);
    });

    it('does not call a function for entries that are deleted before they are reached', () => {
      const visited: string[] = [];
      map.forEach((value, key) => {
        visited.push(key);
        map.delete('a');
        map.delete('b');
        map.delete('d');
      });
      expect(visited).toEqual([ 'a', 'c', 'e' ]);
    });

    it('gets present values instead of inserting', () => {
      expect(map.getOrInsert('a', 10)).toBe(0);
      expect(map.getOrInsert('e', 14)).toBe(4);
      const compute = vi.fn(() => 12);
      expect(map.getOrInsertComputed('c', compute)).toBe(2);
      expect(compute).not.toHaveBeenCalled();
      expect(map.size).toBe(5);
    });

    it('inserts absent values', () => {
      expect(map.getOrInsert('f', 5)).toBe(5);
      expect(map.getOrInsert('g', 6)).toBe(6);
      expect(map.getOrInsertComputed('h', key => key.length + 6)).toBe(7);
      expect([ ...map.values() ]).toEqual([ 0, 1, 2, 3, 4, 5, 6, 7 ]);
    });

    it('gets present undefined values instead of inserting', () => {
      map.set('a', undefined);
      map.set('f', undefined);
      expect(map.getOrInsert('a', 10)).toBeUndefined();
      expect(map.getOrInsert('f', 15)).toBeUndefined();
      const compute = vi.fn(() => 10);
      expect(map.getOrInsertComputed('a', compute)).toBeUndefined();
      expect(compute).not.toHaveBeenCalled();
      expect(map.size).toBe(6);
    });

    it('inserts a computed value after the function changed the map', () => {
      expect(map.getOrInsertComputed('f', () => {
        map.set('g', 6);
        map.set('f', 15);
        map.delete('e');
        return 5;
      })).toBe(5);
      expect([ ...map ]).toEqual([[ 'a', 0 ], [ 'b', 1 ], [ 'c', 2 ], [ 'd', 3 ], [ 'g', 6 ], [ 'f', 5 ]]);
    });
  });
});

describe('BigMap', () => {
  it('holds more entries than a native Map, also after deleting from one at its maximum size', () => {
    const map = new BigMap<number, number>();
    for (let key = 0; key < MAX_NATIVE_COLLECTION_SIZE - 1; key++) {
      map.set(key, key);
    }
    // A native Map of this size throws on setting two keys after deleting one, as the deleted one keeps its room.
    expect(map.delete(0)).toBe(true);
    map.set(-1, 1).set(-2, 2).set(-3, 3);
    expect(map.size).toBe(MAX_NATIVE_COLLECTION_SIZE + 1);
    expect(map.get(-3)).toBe(3);
  }, 60_000);
});
