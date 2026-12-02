/* eslint-disable unicorn/no-array-for-each -- The rule takes forEach of the collections for that of arrays. */
import { beforeEach, describe, expect, it } from 'vitest';
import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { MAX_NATIVE_COLLECTION_SIZE } from '../lib/ChunkedCollection.js';

type StringMap = BigMap<string, number | undefined> | BigRecord<number | undefined>;

describe.each(<{ name: string; createMap: (maxChunkSize?: number) => StringMap }[]> [
  { name: 'BigMap', createMap: maxChunkSize => new BigMap(maxChunkSize) },
  { name: 'BigRecord', createMap: maxChunkSize => new BigRecord(maxChunkSize) },
])('$name', ({ createMap }) => {
  it('sets and gets values', () => {
    const map = createMap();
    expect(map.set('a', 1).set('b', 2)).toBe(map);
    expect(map.get('a')).toBe(1);
    expect(map.get('b')).toBe(2);
    expect(map.get('c')).toBeUndefined();
  });

  it('replaces values', () => {
    const map = createMap();
    map.set('a', 1);
    map.set('a', 2);
    expect(map.get('a')).toBe(2);
    expect(map.size).toBe(1);
  });

  it('holds undefined values', () => {
    const map = createMap(1);
    map.set('a', undefined);
    map.set('a', 1);
    expect(map.has('a')).toBe(true);
    expect(map.size).toBe(1);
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

    it('deletes entries', () => {
      expect(map.delete('c')).toBe(true);
      expect(map.delete('c')).toBe(false);
      expect(map.get('c')).toBeUndefined();
      expect(map.get('d')).toBe(3);
      expect(map.size).toBe(4);
    });

    it('replaces values in chunks with deleted entries', () => {
      map.delete('a');
      map.set('b', 11);
      map.set('a', 10);
      expect([ ...map ]).toEqual([[ 'b', 11 ], [ 'c', 2 ], [ 'd', 3 ], [ 'e', 4 ], [ 'a', 10 ]]);
    });

    it('iterates over its entries in insertion order', () => {
      const entries = [[ 'a', 0 ], [ 'b', 1 ], [ 'c', 2 ], [ 'd', 3 ], [ 'e', 4 ]];
      expect([ ...map ]).toEqual(entries);
      expect([ ...map.entries() ]).toEqual(entries);
    });

    it('iterates over its keys and values in insertion order', () => {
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

    it('stops calling a function when cleared', () => {
      const visited: string[] = [];
      map.forEach((value, key) => {
        visited.push(key);
        map.clear();
      });
      expect(visited).toEqual([ 'a' ]);
    });

    it('gets present values instead of inserting', () => {
      expect(map.getOrInsert('a', 10)).toBe(0);
      expect(map.getOrInsert('e', 14)).toBe(4);
      expect(map.getOrInsertComputed('c', () => 12)).toBe(2);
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
      expect(map.getOrInsertComputed('a', () => 10)).toBeUndefined();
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
  it('holds more entries than a native Map', () => {
    const map = new BigMap<number, number>();
    for (let key = 0; key <= MAX_NATIVE_COLLECTION_SIZE; key++) {
      map.set(key, key);
    }
    expect(map.size).toBe(MAX_NATIVE_COLLECTION_SIZE + 1);
    expect(map.get(MAX_NATIVE_COLLECTION_SIZE)).toBe(MAX_NATIVE_COLLECTION_SIZE);
  }, 60_000);

  it('sets entries after deleting from a native Map at its maximum size', () => {
    const map = new BigMap<number, number>();
    for (let key = 0; key < MAX_NATIVE_COLLECTION_SIZE - 1; key++) {
      map.set(key, key);
    }
    // A native Map of this size throws on setting two keys after deleting one, as the deleted one keeps its room.
    expect(map.delete(0)).toBe(true);
    map.set(-1, 1);
    map.set(-2, 2);
    expect(map.size).toBe(MAX_NATIVE_COLLECTION_SIZE);
    expect(map.get(-2)).toBe(2);
  }, 60_000);

  it('visits entries that are added while iterating', () => {
    const map = new BigMap<number, number>(2);
    map.set(1, 1);
    const visited: number[] = [];
    for (const [ key ] of map) {
      visited.push(key);
      if (key < 7) {
        map.set(key + 1, key);
      }
    }
    expect(visited).toEqual([ 1, 2, 3, 4, 5, 6, 7 ]);
  });
});
