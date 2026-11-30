import { beforeEach, describe, expect, it } from 'vitest';
import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { BigSet } from '../lib/BigSet.js';
import type { ChunkedCollection, IChunk } from '../lib/ChunkedCollection.js';

type Collection = ChunkedCollection<string, IChunk<string>>;
type CollectionFactory = (maxChunkSize?: number) => [ Collection, (key: string) => void ];

function getChunkSizes(collection: Collection): number[] {
  // Bracket access reads the protected chunks while keeping their type.
  return collection['chunks'].map(chunk => chunk.size);
}

describe.each(<{ name: string; createCollection: CollectionFactory }[]> [
  { name: 'BigSet', createCollection: (maxChunkSize) => {
    const set = new BigSet<string>(maxChunkSize);
    return [ set, key => set.add(key) ];
  } },
  { name: 'BigMap', createCollection: (maxChunkSize) => {
    const map = new BigMap<string, number>(maxChunkSize);
    return [ map, key => map.set(key, 0) ];
  } },
  { name: 'BigRecord', createCollection: (maxChunkSize) => {
    const record = new BigRecord<number>(maxChunkSize);
    return [ record, key => record.set(key, 0) ];
  } },
])('$name', ({ createCollection }) => {
  it.each([ 0, -1, 1.5, Number.NaN ])('rejects a maximum chunk size of %s', (maxChunkSize) => {
    expect(() => createCollection(maxChunkSize)).toThrow(RangeError);
  });

  it('is empty', () => {
    const [ collection ] = createCollection();
    expect(collection.size).toBe(0);
    expect(collection.has('a')).toBe(false);
  });

  describe('over several chunks', () => {
    const keys = [ 'a', 'b', 'c', 'd', 'e' ];
    let collection: Collection;
    let insert: (key: string) => void;

    beforeEach(() => {
      [ collection, insert ] = createCollection(2);
      for (const key of keys) {
        insert(key);
      }
    });

    it('spreads keys over chunks', () => {
      expect(getChunkSizes(collection)).toEqual([ 2, 2, 1 ]);
      expect(collection.size).toBe(5);
    });

    it('finds keys in every chunk', () => {
      for (const key of keys) {
        expect(collection.has(key)).toBe(true);
      }
      expect(collection.has('f')).toBe(false);
    });

    it('does not duplicate keys present in any chunk', () => {
      for (const key of keys) {
        insert(key);
      }
      expect(getChunkSizes(collection)).toEqual([ 2, 2, 1 ]);
    });

    it('does not duplicate keys present in a full last chunk', () => {
      insert('f');
      insert('f');
      expect(getChunkSizes(collection)).toEqual([ 2, 2, 2 ]);
    });

    it('starts a next chunk when the last one is full', () => {
      insert('f');
      insert('g');
      expect(getChunkSizes(collection)).toEqual([ 2, 2, 2, 1 ]);
      expect(collection.has('g')).toBe(true);
    });
  });
});
