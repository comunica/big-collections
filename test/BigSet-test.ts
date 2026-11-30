import { BigSet } from '../lib/BigSet';

describe('BigSet', () => {
  describe('within one chunk', () => {
    let set: BigSet<string>;

    beforeEach(() => {
      set = new BigSet();
    });

    it('is empty', () => {
      expect(set.size).toBe(0);
      expect(set.has('a')).toBe(false);
    });

    it('adds only absent values', () => {
      expect(set.add('a')).toBe(true);
      expect(set.add('a')).toBe(false);
      expect(set.add('b')).toBe(true);
      expect(set.has('a')).toBe(true);
      expect(set.has('b')).toBe(true);
      expect(set.has('c')).toBe(false);
      expect(set.size).toBe(2);
    });
  });

  describe('over several chunks', () => {
    let set: BigSet<number>;

    beforeEach(() => {
      set = new BigSet(2);
      for (let value = 0; value < 5; value++) {
        set.add(value);
      }
    });

    it('spreads values over chunks', () => {
      expect((<any> set).chunks.map((chunk: Set<number>) => chunk.size)).toEqual([ 2, 2, 1 ]);
      expect(set.size).toBe(5);
    });

    it('finds values in every chunk', () => {
      for (let value = 0; value < 5; value++) {
        expect(set.has(value)).toBe(true);
      }
      expect(set.has(5)).toBe(false);
    });

    it('does not add values present in any chunk', () => {
      for (let value = 0; value < 5; value++) {
        expect(set.add(value)).toBe(false);
      }
      expect(set.size).toBe(5);
    });

    it('does not add values present in a full last chunk', () => {
      set.add(5);
      expect(set.add(5)).toBe(false);
      expect((<any> set).chunks.map((chunk: Set<number>) => chunk.size)).toEqual([ 2, 2, 2 ]);
    });

    it('starts a next chunk when the last one is full', () => {
      set.add(5);
      expect(set.add(6)).toBe(true);
      expect((<any> set).chunks.map((chunk: Set<number>) => chunk.size)).toEqual([ 2, 2, 2, 1 ]);
    });
  });

  it('holds more values than a native Set', () => {
    const set = new BigSet<number>();
    const size = 2 ** 24 + 1;
    for (let value = 0; value < size; value++) {
      set.add(value);
    }
    expect(set.size).toBe(size);
    expect(set.has(size - 1)).toBe(true);
  });
});
