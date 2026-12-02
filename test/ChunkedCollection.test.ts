import { beforeEach, describe, expect, it } from 'vitest';
import type { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import type { BigSet } from '../lib/BigSet.js';
import { getChunkSizes, LimitedBigMap, LimitedBigSet } from './chunkedCollections.js';

type Collection = BigSet<string> | BigMap<string, number> | BigRecord<number>;
type CollectionFactory = (maxChunkSize?: number) => [ Collection, (key: string) => void ];

describe.each(<{ name: string; createCollection: CollectionFactory }[]> [
  { name: 'BigSet', createCollection: (maxChunkSize) => {
    const set = new LimitedBigSet<string>(maxChunkSize);
    return [ set, key => set.add(key) ];
  } },
  { name: 'BigMap', createCollection: (maxChunkSize) => {
    const map = new LimitedBigMap<string, number>(maxChunkSize);
    return [ map, key => map.set(key, 0) ];
  } },
  { name: 'BigRecord', createCollection: (maxChunkSize) => {
    const record = new BigRecord<number>(maxChunkSize);
    return [ record, key => record.set(key, 0) ];
  } },
])('$name', ({ createCollection }) => {
  /**
   * Create a collection with the given keys, of which each character is a key.
   */
  function createCollectionOf(keys: string, maxChunkSize: number): [ Collection, (keys: string) => void ] {
    const [ collection, insert ] = createCollection(maxChunkSize);
    const insertAll = (inserted: string): void => {
      for (const key of inserted) {
        insert(key);
      }
    };
    insertAll(keys);
    return [ collection, insertAll ];
  }

  function deleteAll(collection: Collection, keys: string): void {
    for (const key of keys) {
      expect(collection.delete(key)).toBe(true);
    }
  }

  it.each([ 0, -1, 1.5, Number.NaN ])('rejects a maximum chunk size of %s', (maxChunkSize) => {
    expect(() => createCollection(maxChunkSize)).toThrow(RangeError);
  });

  it('is empty', () => {
    const [ collection ] = createCollection();
    expect(collection.size).toBe(0);
    expect(collection.has('a')).toBe(false);
    expect(collection.delete('a')).toBe(false);
    expect([ ...collection.keys() ]).toEqual([]);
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

    it('iterates over the keys of every chunk in insertion order', () => {
      expect([ ...collection.keys() ]).toEqual(keys);
    });

    it('deletes keys from every chunk', () => {
      for (const key of [ 'a', 'c', 'e' ]) {
        expect(collection.delete(key)).toBe(true);
        expect(collection.has(key)).toBe(false);
        expect(collection.delete(key)).toBe(false);
      }
      expect(collection.delete('f')).toBe(false);
      expect(collection.size).toBe(2);
      expect([ ...collection.keys() ]).toEqual([ 'b', 'd' ]);
    });

    it('is empty after clearing', () => {
      collection.clear();
      expect(collection.size).toBe(0);
      expect(collection.has('a')).toBe(false);
      expect(getChunkSizes(collection)).toEqual([ 0 ]);
      insert('a');
      insert('f');
      insert('g');
      expect(getChunkSizes(collection)).toEqual([ 2, 1 ]);
      expect([ ...collection.keys() ]).toEqual([ 'a', 'f', 'g' ]);
    });
  });

  describe('after deleting keys', () => {
    it('does not reuse the room of a key deleted from the last chunk', () => {
      const [ collection, insert ] = createCollectionOf('abc', 4);
      deleteAll(collection, 'b');
      insert('d');
      expect(getChunkSizes(collection)).toEqual([ 3 ]);
      insert('e');
      expect(getChunkSizes(collection)).toEqual([ 3, 1 ]);
      expect([ ...collection.keys() ]).toEqual([ 'a', 'c', 'd', 'e' ]);
    });

    it('adds a deleted key again at the end', () => {
      const [ collection, insert ] = createCollectionOf('abcde', 2);
      deleteAll(collection, 'a');
      insert('a');
      expect(getChunkSizes(collection)).toEqual([ 1, 2, 2 ]);
      expect([ ...collection.keys() ]).toEqual([ 'b', 'c', 'd', 'e', 'a' ]);
    });

    it('removes chunks that became empty', () => {
      const [ collection ] = createCollectionOf('abcde', 2);
      deleteAll(collection, 'cd');
      expect(getChunkSizes(collection)).toEqual([ 2, 1 ]);
      deleteAll(collection, 'ab');
      expect(getChunkSizes(collection)).toEqual([ 1 ]);
      expect(collection['firstChunk']).toBe(collection['chunks'][0]);
      expect(collection.has('e')).toBe(true);
      expect(collection.has('a')).toBe(false);
    });

    it('keeps an empty last chunk for the next keys', () => {
      const [ collection, insert ] = createCollectionOf('abc', 2);
      deleteAll(collection, 'c');
      expect(getChunkSizes(collection)).toEqual([ 2, 0 ]);
      insert('d');
      expect(getChunkSizes(collection)).toEqual([ 2, 1 ]);
    });

    it('reclaims the room of deleted keys once the last chunk is full', () => {
      const [ collection, insert ] = createCollectionOf('abc', 2);
      deleteAll(collection, 'c');
      // The last chunk had its two insertions, so its remaining key moves to a new chunk that has room.
      insert('de');
      expect(getChunkSizes(collection)).toEqual([ 2, 2 ]);
      expect([ ...collection.keys() ]).toEqual([ 'a', 'b', 'd', 'e' ]);
    });

    it('replaces a single chunk that had all of its insertions', () => {
      const [ collection, insert ] = createCollectionOf('', 2);
      for (const key of 'abcdefg') {
        insert(key);
        deleteAll(collection, key);
        expect(getChunkSizes(collection)).toEqual([ 0 ]);
      }
    });

    it('merges neighboring chunks that became sparse', () => {
      const [ collection ] = createCollectionOf('abcdefghi', 4);
      deleteAll(collection, 'abcef');
      // No two neighbors fit in half a chunk.
      expect(getChunkSizes(collection)).toEqual([ 1, 2, 1 ]);
      deleteAll(collection, 'g');
      expect(getChunkSizes(collection)).toEqual([ 2, 1 ]);
      expect([ ...collection.keys() ]).toEqual([ 'd', 'h', 'i' ]);
      expect(collection.has('h')).toBe(true);
      expect(collection.has('g')).toBe(false);
    });

    it('merges a sparse chunk with the next one', () => {
      const [ collection ] = createCollectionOf('abcdefghi', 4);
      deleteAll(collection, 'efg');
      expect(getChunkSizes(collection)).toEqual([ 4, 2 ]);
      expect([ ...collection.keys() ]).toEqual([ 'a', 'b', 'c', 'd', 'h', 'i' ]);
    });

    it('keeps merging chunks as they become sparse', () => {
      const [ collection ] = createCollectionOf('abcdefghijklm', 4);
      deleteAll(collection, 'bcdjkl');
      expect(getChunkSizes(collection)).toEqual([ 1, 4, 2 ]);
      deleteAll(collection, 'efg');
      expect(getChunkSizes(collection)).toEqual([ 2, 2 ]);
      deleteAll(collection, 'h');
      expect(getChunkSizes(collection)).toEqual([ 1, 2 ]);
      deleteAll(collection, 'i');
      expect(getChunkSizes(collection)).toEqual([ 2 ]);
      expect([ ...collection.keys() ]).toEqual([ 'a', 'm' ]);
    });

    it('gives a chunk that is merged into the last one all of its room', () => {
      const [ collection, insert ] = createCollectionOf('abcdef', 4);
      deleteAll(collection, 'fabc');
      expect(getChunkSizes(collection)).toEqual([ 2 ]);
      insert('gh');
      expect(getChunkSizes(collection)).toEqual([ 4 ]);
      expect([ ...collection.keys() ]).toEqual([ 'd', 'e', 'g', 'h' ]);
    });
  });

  describe('when changed while iterating', () => {
    it('does not visit keys that are deleted before they are reached', () => {
      const [ collection ] = createCollectionOf('abcdefg', 2);
      const visited: string[] = [];
      for (const key of collection.keys()) {
        visited.push(key);
        if (key === 'a') {
          deleteAll(collection, 'bcf');
        }
      }
      expect(visited).toEqual([ 'a', 'd', 'e', 'g' ]);
    });

    it('visits every key when deleting each visited key', () => {
      const [ collection ] = createCollectionOf('abcdefghi', 4);
      const visited: string[] = [];
      for (const key of collection.keys()) {
        visited.push(key);
        deleteAll(collection, key);
      }
      expect(visited.join('')).toBe('abcdefghi');
      expect(getChunkSizes(collection)).toEqual([ 0 ]);
    });

    it('visits every remaining key when deleting keys of chunks before and after', () => {
      const [ collection ] = createCollectionOf('abcdefghijklmnopq', 4);
      const visited: string[] = [];
      let chunkSizes: number[] = [];
      for (const key of collection.keys()) {
        visited.push(key);
        if (key === 'i') {
          // Merges the chunks before the iterated one, and those after it.
          deleteAll(collection, 'abcefgmnop');
          chunkSizes = getChunkSizes(collection);
        }
      }
      expect(chunkSizes).toEqual([ 2, 4, 1 ]);
      expect(visited.join('')).toBe('abcdefghijklq');
    });

    it('does not merge a chunk while it is iterated', () => {
      const [ collection ] = createCollectionOf('abcdefghijkl', 4);
      const iterator = collection.keys();
      expect(iterator.next().value).toBe('a');
      deleteAll(collection, 'bcdefg');
      expect(getChunkSizes(collection)).toEqual([ 1, 1, 4 ]);
      const second = collection.keys();
      expect(second.next().value).toBe('a');
      // Each of the sparse chunks is within an iteration, until the last of the iterations has left one of them.
      expect(iterator.next().value).toBe('h');
      expect(second.next().value).toBe('h');
      expect(iterator.next().value).toBe('i');
      expect(getChunkSizes(collection)).toEqual([ 1, 1, 4 ]);
      expect(second.next().value).toBe('i');
      expect(getChunkSizes(collection)).toEqual([ 2, 4 ]);
      expect([ ...iterator ]).toEqual([ 'j', 'k', 'l' ]);
      expect([ ...second ]).toEqual([ 'j', 'k', 'l' ]);
      expect([ ...collection.keys() ]).toEqual([ 'a', 'h', 'i', 'j', 'k', 'l' ]);
    });

    it('merges chunks after an iteration is stopped early', () => {
      const [ collection ] = createCollectionOf('abcde', 4);
      let chunkSizes: number[] = [];
      for (const key of collection.keys()) {
        if (key === 'a') {
          deleteAll(collection, 'bcd');
          chunkSizes = getChunkSizes(collection);
          break;
        }
      }
      expect(chunkSizes).toEqual([ 1, 1 ]);
      expect(getChunkSizes(collection)).toEqual([ 2 ]);
    });

    it('keeps working when an iteration is abandoned', () => {
      const [ collection, insert ] = createCollectionOf('abcde', 4);
      expect(collection.keys().next().value).toBe('a');
      expect(collection.keys().next().value).toBe('a');
      deleteAll(collection, 'bcd');
      // The first chunk stays as it is, since the abandoned iterations may continue.
      expect(getChunkSizes(collection)).toEqual([ 1, 1 ]);
      deleteAll(collection, 'a');
      expect(getChunkSizes(collection)).toEqual([ 1 ]);
      insert('fghi');
      expect([ ...collection.keys() ]).toEqual([ 'e', 'f', 'g', 'h', 'i' ]);
      deleteAll(collection, 'efg');
      // The chunk that followed the removed chunk is where the abandoned iterations would continue.
      expect(getChunkSizes(collection)).toEqual([ 1, 1 ]);
    });

    it('continues in the chunks that follow removed chunks', () => {
      const [ collection ] = createCollectionOf('abcdefg', 2);
      const iterator = collection.keys();
      const other = collection.keys();
      expect(iterator.next().value).toBe('a');
      expect(other.next().value).toBe('a');
      expect(other.next().value).toBe('b');
      expect(other.next().value).toBe('c');
      deleteAll(collection, 'ab');
      expect(getChunkSizes(collection)).toEqual([ 2, 2, 1 ]);
      deleteAll(collection, 'cd');
      expect(getChunkSizes(collection)).toEqual([ 2, 1 ]);
      expect(iterator.next().value).toBe('e');
      expect(other.next().value).toBe('e');
      expect([ ...iterator ]).toEqual([ 'f', 'g' ]);
      expect([ ...other ]).toEqual([ 'f', 'g' ]);
    });

    it('continues at keys that are added after clearing', () => {
      const [ collection, insert ] = createCollectionOf('abcde', 2);
      const iterator = collection.keys();
      expect(iterator.next().value).toBe('a');
      collection.clear();
      insert('fgh');
      expect([ ...iterator ]).toEqual([ 'f', 'g', 'h' ]);
      expect(iterator.next().done).toBe(true);
    });

    it('ends when cleared', () => {
      const [ collection, insert ] = createCollectionOf('abcde', 2);
      const iterator = collection.keys();
      expect(iterator.next().value).toBe('a');
      collection.clear();
      expect(iterator.next().done).toBe(true);
      insert('f');
      expect(iterator.next().done).toBe(true);
    });

    it('continues after very many chunks were removed while it was paused', () => {
      const [ collection, insert ] = createCollectionOf('a', 4);
      const iterator = collection.keys();
      expect(iterator.next().value).toBe('a');
      for (let count = 0; count < 20_000; count++) {
        collection.clear();
      }
      insert('b');
      expect(iterator.next().value).toBe('b');
      for (let count = 0; count < 20_000; count++) {
        collection.clear();
      }
      iterator.return();
      // No chunk is kept from being merged anymore.
      insert('cdefg');
      deleteAll(collection, 'cde');
      expect(getChunkSizes(collection)).toEqual([ 2 ]);
    });

    it('visits keys in chunks that are started while iterating', () => {
      const [ collection, insert ] = createCollectionOf('ab', 2);
      const visited: string[] = [];
      for (const key of collection.keys()) {
        visited.push(key);
        if (key === 'a') {
          insert('cde');
        }
      }
      expect(visited.join('')).toBe('abcde');
    });

    it('reclaims the room of the last chunk once it is not iterated anymore', () => {
      const [ collection, insert ] = createCollectionOf('abc', 4);
      const iterator = collection.keys();
      expect(iterator.next().value).toBe('a');
      deleteAll(collection, 'bc');
      insert('de');
      // The iterated chunk had its four insertions, but is not replaced while iterated.
      expect(getChunkSizes(collection)).toEqual([ 2, 1 ]);
      deleteAll(collection, 'e');
      expect(getChunkSizes(collection)).toEqual([ 2, 0 ]);
      iterator.return();
      expect(getChunkSizes(collection)).toEqual([ 2 ]);
      insert('fg');
      expect(getChunkSizes(collection)).toEqual([ 4 ]);
    });
  });
});
