import { beforeEach, describe, expect, it } from 'vitest';
import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { MAX_NATIVE_COLLECTION_SIZE } from '../lib/ChunkedCollection.js';

type StringMap = BigMap<string, number | undefined> | BigRecord<number | undefined>;

describe.each(<{ name: string; createMap: (maxChunkSize?: number) => StringMap }[]> [
  { name: 'bigMap', createMap: maxChunkSize => new BigMap(maxChunkSize) },
  { name: 'bigRecord', createMap: maxChunkSize => new BigRecord(maxChunkSize) },
])('$name', ({ createMap }) => {
  it('sets and gets values', () => {
    const map = createMap();
    map.set('a', 1);
    map.set('b', 2);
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
  });
});

describe('bigMap', () => {
  it('holds more entries than a native Map', () => {
    const map = new BigMap<number, number>();
    // Fill the first chunk natively, as going through the instrumented set is slow.
    const first = (<{ first: Map<number, number> }> <unknown> map).first;
    for (let key = 0; key < MAX_NATIVE_COLLECTION_SIZE; key++) {
      first.set(key, key);
    }
    map.set(MAX_NATIVE_COLLECTION_SIZE, 0);
    expect(map.size).toBe(MAX_NATIVE_COLLECTION_SIZE + 1);
    expect(map.get(MAX_NATIVE_COLLECTION_SIZE)).toBe(0);
  }, 60_000);
});
