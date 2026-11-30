import { BigRecord } from '../lib/BigRecord';

describe('BigRecord', () => {
  describe('within one chunk', () => {
    let record: BigRecord<number>;

    beforeEach(() => {
      record = new BigRecord();
    });

    it('is empty', () => {
      expect(record.size).toBe(0);
      expect(record.has('a')).toBe(false);
      expect(record.get('a')).toBeUndefined();
    });

    it('sets and gets values', () => {
      record.set('a', 1);
      record.set('b', 2);
      expect(record.get('a')).toBe(1);
      expect(record.get('b')).toBe(2);
      expect(record.get('c')).toBeUndefined();
      expect(record.has('a')).toBe(true);
      expect(record.has('c')).toBe(false);
      expect(record.size).toBe(2);
    });

    it('replaces values', () => {
      record.set('a', 1);
      record.set('a', 2);
      expect(record.get('a')).toBe(2);
      expect(record.size).toBe(1);
    });

    it('does not inherit keys from the object prototype', () => {
      expect(record.has('constructor')).toBe(false);
      expect(record.get('toString')).toBeUndefined();
      record.set('__proto__', 1);
      expect(record.get('__proto__')).toBe(1);
      expect(record.size).toBe(1);
    });
  });

  describe('over several chunks', () => {
    const keys = [ 'a', 'b', 'c', 'd', 'e' ];
    let record: BigRecord<number>;

    beforeEach(() => {
      record = new BigRecord(2);
      for (const [ index, key ] of keys.entries()) {
        record.set(key, index);
      }
    });

    it('spreads entries over chunks', () => {
      expect((<any> record).chunks.map((chunk: { size: number }) => chunk.size)).toEqual([ 2, 2, 1 ]);
      expect(record.size).toBe(5);
    });

    it('gets values from every chunk', () => {
      expect(keys.map(key => record.get(key))).toEqual([ 0, 1, 2, 3, 4 ]);
      expect(record.get('f')).toBeUndefined();
    });

    it('replaces values in the chunk that holds them', () => {
      record.set('a', 10);
      record.set('e', 14);
      expect(keys.map(key => record.get(key))).toEqual([ 10, 1, 2, 3, 14 ]);
      expect(record.size).toBe(5);
    });
  });
});
