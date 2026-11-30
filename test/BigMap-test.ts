import { BigMap } from '../lib/BigMap';

describe('BigMap', () => {
  describe('within one chunk', () => {
    let map: BigMap<string, number>;

    beforeEach(() => {
      map = new BigMap();
    });

    it('is empty', () => {
      expect(map.size).toBe(0);
      expect(map.has('a')).toBe(false);
      expect(map.get('a')).toBeUndefined();
    });

    it('sets and gets values', () => {
      map.set('a', 1);
      map.set('b', 2);
      expect(map.get('a')).toBe(1);
      expect(map.get('b')).toBe(2);
      expect(map.get('c')).toBeUndefined();
      expect(map.has('a')).toBe(true);
      expect(map.has('c')).toBe(false);
      expect(map.size).toBe(2);
    });

    it('replaces values', () => {
      map.set('a', 1);
      map.set('a', 2);
      expect(map.get('a')).toBe(2);
      expect(map.size).toBe(1);
    });
  });

  describe('over several chunks', () => {
    const keys = [ 'a', 'b', 'c', 'd', 'e' ];
    let map: BigMap<string, number>;

    beforeEach(() => {
      map = new BigMap(2);
      for (const [ index, key ] of keys.entries()) {
        map.set(key, index);
      }
    });

    it('spreads entries over chunks', () => {
      expect((<any> map).chunks.map((chunk: Map<string, number>) => chunk.size)).toEqual([ 2, 2, 1 ]);
      expect(map.size).toBe(5);
    });

    it('gets values from every chunk', () => {
      expect(keys.map(key => map.get(key))).toEqual([ 0, 1, 2, 3, 4 ]);
      expect(map.get('f')).toBeUndefined();
      expect(map.has('e')).toBe(true);
      expect(map.has('f')).toBe(false);
    });

    it('replaces values in the chunk that holds them', () => {
      map.set('a', 10);
      map.set('c', 12);
      map.set('e', 14);
      expect(keys.map(key => map.get(key))).toEqual([ 10, 1, 12, 3, 14 ]);
      expect(map.size).toBe(5);
    });

    it('replaces values in a full last chunk', () => {
      map.set('f', 5);
      map.set('f', 15);
      expect(map.get('f')).toBe(15);
      expect((<any> map).chunks.map((chunk: Map<string, number>) => chunk.size)).toEqual([ 2, 2, 2 ]);
    });

    it('starts a next chunk when the last one is full', () => {
      map.set('f', 5);
      map.set('g', 6);
      expect((<any> map).chunks.map((chunk: Map<string, number>) => chunk.size)).toEqual([ 2, 2, 2, 1 ]);
      expect(map.get('g')).toBe(6);
    });
  });

  it('holds more entries than a native Map', () => {
    const map = new BigMap<number, number>();
    const size = 2 ** 24 + 1;
    for (let key = 0; key < size; key++) {
      map.set(key, key);
    }
    expect(map.size).toBe(size);
    expect(map.get(size - 1)).toBe(size - 1);
  });
});
