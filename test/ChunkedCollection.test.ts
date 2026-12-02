import { beforeEach, describe, expect, it } from 'vitest';
import type { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import type { BigSet } from '../lib/BigSet.js';
import { getChunkKeys, LimitedBigMap, LimitedBigSet } from './chunkedCollections.js';

type Collection = BigSet<string> | BigMap<string, number> | BigRecord<number>;
type CollectionFactory = (maxChunkSize?: number) => [ Collection, (...keys: string[]) => void ];

function deleteKeys(collection: Collection, ...keys: string[]): void {
  for (const key of keys) {
    collection.delete(key);
  }
}

describe.each(<{ name: string; createCollection: CollectionFactory }[]> [
  { name: 'BigSet', createCollection: (maxChunkSize) => {
    const set = new LimitedBigSet<string>(maxChunkSize);
    return [ set, (...keys) => keys.map(key => set.add(key)) ];
  } },
  { name: 'BigMap', createCollection: (maxChunkSize) => {
    const map = new LimitedBigMap<string, number>(maxChunkSize);
    return [ map, (...keys) => keys.map(key => map.set(key, 0)) ];
  } },
  { name: 'BigRecord', createCollection: (maxChunkSize) => {
    const record = new BigRecord<number>(maxChunkSize);
    return [ record, (...keys) => keys.map(key => record.set(key, 0)) ];
  } },
])('$name', ({ createCollection }) => {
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

  describe('with the keys a to i in chunks of four', () => {
    let collection: Collection;
    let insert: (...keys: string[]) => void;

    beforeEach(() => {
      [ collection, insert ] = createCollection(4);
      insert('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i');
    });

    it('spreads keys over chunks', () => {
      expect(getChunkKeys(collection)).toEqual([[ 'a', 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], [ 'i' ]]);
      expect(collection.size).toBe(9);
    });

    it('finds keys in every chunk', () => {
      for (const key of [ 'a', 'e', 'i' ]) {
        expect(collection.has(key)).toBe(true);
      }
      expect(collection.has('j')).toBe(false);
    });

    it('iterates over the keys of every chunk in insertion order', () => {
      expect([ ...collection.keys() ]).toEqual([ 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i' ]);
    });

    it('does not duplicate keys present in any chunk', () => {
      insert('a', 'e', 'i');
      expect(getChunkKeys(collection)).toEqual([[ 'a', 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], [ 'i' ]]);
    });

    it('does not duplicate keys present in a full last chunk', () => {
      insert('j', 'k', 'l');
      insert('l');
      expect(getChunkKeys(collection))
        .toEqual([[ 'a', 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], [ 'i', 'j', 'k', 'l' ]]);
    });

    it('starts a next chunk when the last one is full', () => {
      insert('j', 'k', 'l', 'm');
      expect(getChunkKeys(collection))
        .toEqual([[ 'a', 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], [ 'i', 'j', 'k', 'l' ], [ 'm' ]]);
      expect(collection.has('m')).toBe(true);
    });

    it('deletes keys from every chunk', () => {
      for (const key of [ 'a', 'e', 'i' ]) {
        expect(collection.delete(key)).toBe(true);
        expect(collection.has(key)).toBe(false);
        expect(collection.delete(key)).toBe(false);
      }
      expect(collection.delete('j')).toBe(false);
      expect(collection.size).toBe(6);
      expect(getChunkKeys(collection)).toEqual([[ 'b', 'c', 'd' ], [ 'f', 'g', 'h' ], []]);
    });

    it('is empty after clearing', () => {
      collection.clear();
      expect(collection.size).toBe(0);
      expect(collection.has('a')).toBe(false);
      expect(getChunkKeys(collection)).toEqual([[]]);
      insert('a', 'j');
      expect(getChunkKeys(collection)).toEqual([[ 'a', 'j' ]]);
    });

    describe('after deleting keys', () => {
      it('adds a deleted key again at the end', () => {
        deleteKeys(collection, 'a');
        insert('a');
        expect(getChunkKeys(collection)).toEqual([[ 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], [ 'i', 'a' ]]);
      });

      it('removes a chunk that became empty', () => {
        deleteKeys(collection, 'a', 'b', 'c', 'd');
        expect(getChunkKeys(collection)).toEqual([[ 'e', 'f', 'g', 'h' ], [ 'i' ]]);
        expect(collection['firstChunk']).toBe(collection['chunks'][0]);
        expect(collection.has('e')).toBe(true);
        expect(collection.has('a')).toBe(false);
      });

      it('keeps the last chunk when it became empty, for the next keys', () => {
        deleteKeys(collection, 'i');
        expect(getChunkKeys(collection)).toEqual([[ 'a', 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], []]);
        insert('j');
        expect(getChunkKeys(collection)).toEqual([[ 'a', 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], [ 'j' ]]);
      });

      it('does not reuse the room of a key that was deleted from the last chunk', () => {
        deleteKeys(collection, 'i');
        // With these three keys, the last chunk had its four insertions.
        insert('j', 'k', 'l');
        insert('m');
        expect(getChunkKeys(collection))
          .toEqual([[ 'a', 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], [ 'j', 'k', 'l' ], [ 'm' ]]);
      });

      it('replaces a sparse last chunk that had all of its insertions', () => {
        // The last chunk gets four insertions, of which only the last key remains.
        deleteKeys(collection, 'i');
        insert('j');
        deleteKeys(collection, 'j');
        insert('k');
        deleteKeys(collection, 'k');
        insert('l');
        expect(getChunkKeys(collection)).toEqual([[ 'a', 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], [ 'l' ]]);
        // That key moves to a new chunk, which has room for three more.
        insert('m', 'n', 'o');
        expect(getChunkKeys(collection))
          .toEqual([[ 'a', 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], [ 'l', 'm', 'n', 'o' ]]);
      });

      it('replaces an empty last chunk that had all of its insertions', () => {
        // The last chunk gets four insertions, of which no key remains.
        deleteKeys(collection, 'i');
        for (const key of [ 'j', 'k', 'l' ]) {
          insert(key);
          deleteKeys(collection, key);
        }
        insert('m', 'n', 'o', 'p');
        expect(getChunkKeys(collection))
          .toEqual([[ 'a', 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], [ 'm', 'n', 'o', 'p' ]]);
      });

      it('merges neighboring chunks once they fit in half a chunk', () => {
        deleteKeys(collection, 'a', 'b', 'c', 'e', 'f');
        // No two neighbors hold two keys or less together.
        expect(getChunkKeys(collection)).toEqual([[ 'd' ], [ 'g', 'h' ], [ 'i' ]]);
        deleteKeys(collection, 'g');
        expect(getChunkKeys(collection)).toEqual([[ 'd', 'h' ], [ 'i' ]]);
        deleteKeys(collection, 'h');
        expect(getChunkKeys(collection)).toEqual([[ 'd', 'i' ]]);
        expect([ ...collection.keys() ]).toEqual([ 'd', 'i' ]);
        expect(collection.has('i')).toBe(true);
        expect(collection.has('h')).toBe(false);
      });

      it('merges a sparse chunk with the next one', () => {
        deleteKeys(collection, 'e', 'f', 'g');
        expect(getChunkKeys(collection)).toEqual([[ 'a', 'b', 'c', 'd' ], [ 'h', 'i' ]]);
      });

      it('gives a chunk that is merged into the last one all of its room', () => {
        // A key was deleted from the last chunk, which leaves it room for two more.
        insert('j');
        deleteKeys(collection, 'j');
        deleteKeys(collection, 'e', 'f', 'g');
        expect(getChunkKeys(collection)).toEqual([[ 'a', 'b', 'c', 'd' ], [ 'h', 'i' ]]);
        insert('k', 'l');
        expect(getChunkKeys(collection)).toEqual([[ 'a', 'b', 'c', 'd' ], [ 'h', 'i', 'k', 'l' ]]);
      });
    });

    describe('when changed while iterating', () => {
      it('does not visit keys that are deleted before they are reached', () => {
        const visited: string[] = [];
        for (const key of collection.keys()) {
          visited.push(key);
          deleteKeys(collection, 'b', 'e', 'i');
        }
        expect(visited).toEqual([ 'a', 'c', 'd', 'f', 'g', 'h' ]);
      });

      it('visits every key when deleting each visited key', () => {
        const visited: string[] = [];
        for (const key of collection.keys()) {
          visited.push(key);
          deleteKeys(collection, key);
        }
        expect(visited).toEqual([ 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i' ]);
        expect(getChunkKeys(collection)).toEqual([[]]);
      });

      it('visits keys that are added, also in chunks that are started', () => {
        const visited: string[] = [];
        for (const key of collection.keys()) {
          visited.push(key);
          insert('j', 'k', 'l', 'm');
        }
        expect(visited).toEqual([ 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm' ]);
      });

      it('visits every remaining key when the chunks before and after it are merged', () => {
        insert('j', 'k', 'l', 'm', 'n', 'o', 'p', 'q');
        expect(getChunkKeys(collection)).toEqual([
          [ 'a', 'b', 'c', 'd' ],
          [ 'e', 'f', 'g', 'h' ],
          [ 'i', 'j', 'k', 'l' ],
          [ 'm', 'n', 'o', 'p' ],
          [ 'q' ],
        ]);
        const visited: string[] = [];
        for (const key of collection.keys()) {
          visited.push(key);
          if (key === 'i') {
            deleteKeys(collection, 'a', 'b', 'c', 'e', 'f', 'g', 'm', 'n', 'o', 'p');
          }
        }
        expect(getChunkKeys(collection)).toEqual([[ 'd', 'h' ], [ 'i', 'j', 'k', 'l' ], [ 'q' ]]);
        expect(visited).toEqual([ 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'q' ]);
      });

      it('does not merge a chunk while an iteration is within it', () => {
        insert('j', 'k', 'l');
        const first = collection.keys();
        expect(first.next().value).toBe('a');
        deleteKeys(collection, 'b', 'c', 'd', 'e', 'f', 'g');
        // The first two chunks fit in half a chunk, but the first one is iterated.
        expect(getChunkKeys(collection)).toEqual([[ 'a' ], [ 'h' ], [ 'i', 'j', 'k', 'l' ]]);
        const second = collection.keys();
        expect(second.next().value).toBe('a');
        // They are merged once both iterations left both of them.
        expect(first.next().value).toBe('h');
        expect(second.next().value).toBe('h');
        expect(first.next().value).toBe('i');
        expect(getChunkKeys(collection)).toEqual([[ 'a' ], [ 'h' ], [ 'i', 'j', 'k', 'l' ]]);
        expect(second.next().value).toBe('i');
        expect(getChunkKeys(collection)).toEqual([[ 'a', 'h' ], [ 'i', 'j', 'k', 'l' ]]);
        expect([ ...first ]).toEqual([ 'j', 'k', 'l' ]);
        expect([ ...second ]).toEqual([ 'j', 'k', 'l' ]);
      });

      it('merges chunks once an iteration is stopped early', () => {
        let chunkKeysWhileIterating: unknown[][] = [];
        for (const key of collection.keys()) {
          if (key === 'a') {
            deleteKeys(collection, 'b', 'c', 'd', 'f', 'g', 'h', 'i');
            chunkKeysWhileIterating = getChunkKeys(collection);
            break;
          }
        }
        expect(chunkKeysWhileIterating).toEqual([[ 'a' ], [ 'e' ]]);
        expect(getChunkKeys(collection)).toEqual([[ 'a', 'e' ]]);
      });

      it('replaces a sparse last chunk that had all of its insertions once it is not iterated anymore', () => {
        let chunkKeysWhileIterating: unknown[][] = [];
        for (const key of collection.keys()) {
          if (key === 'i') {
            // The last chunk gets its four insertions, of which one key remains.
            insert('j', 'k', 'l');
            deleteKeys(collection, 'j', 'k', 'l');
            insert('m');
            chunkKeysWhileIterating = getChunkKeys(collection);
            break;
          }
        }
        expect(chunkKeysWhileIterating).toEqual([[ 'a', 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], [ 'i' ], [ 'm' ]]);
        expect(getChunkKeys(collection)).toEqual([[ 'a', 'b', 'c', 'd' ], [ 'e', 'f', 'g', 'h' ], [ 'i', 'm' ]]);
      });

      it('keeps working when iterations are abandoned', () => {
        expect(collection.keys().next().value).toBe('a');
        expect(collection.keys().next().value).toBe('a');
        deleteKeys(collection, 'b', 'c', 'd', 'f', 'g', 'h', 'i');
        // The chunks are not merged, as the abandoned iterations may continue in the first one.
        expect(getChunkKeys(collection)).toEqual([[ 'a' ], [ 'e' ]]);
        deleteKeys(collection, 'a');
        expect(getChunkKeys(collection)).toEqual([[ 'e' ]]);
        insert('j', 'k', 'l');
        expect(getChunkKeys(collection)).toEqual([[ 'e', 'j', 'k' ], [ 'l' ]]);
        deleteKeys(collection, 'j', 'k');
        // The abandoned iterations would continue in the chunk that followed the removed one.
        expect(getChunkKeys(collection)).toEqual([[ 'e' ], [ 'l' ]]);
      });

      it('continues in the chunk that follows removed chunks', () => {
        const first = collection.keys();
        expect(first.next().value).toBe('a');
        const second = collection.keys();
        for (const key of [ 'a', 'b', 'c', 'd', 'e' ]) {
          expect(second.next().value).toBe(key);
        }
        deleteKeys(collection, 'a', 'b', 'c', 'd');
        expect(getChunkKeys(collection)).toEqual([[ 'e', 'f', 'g', 'h' ], [ 'i' ]]);
        deleteKeys(collection, 'e', 'f', 'g', 'h');
        expect(getChunkKeys(collection)).toEqual([[ 'i' ]]);
        expect(first.next().value).toBe('i');
        expect(second.next().value).toBe('i');
        expect(first.next().done).toBe(true);
        expect(second.next().done).toBe(true);
      });

      it('continues at keys that are added after clearing', () => {
        const iterator = collection.keys();
        expect(iterator.next().value).toBe('a');
        collection.clear();
        insert('j', 'k', 'l', 'm', 'n');
        expect([ ...iterator ]).toEqual([ 'j', 'k', 'l', 'm', 'n' ]);
        expect(iterator.next().done).toBe(true);
      });

      it('ends when cleared', () => {
        const iterator = collection.keys();
        expect(iterator.next().value).toBe('a');
        collection.clear();
        expect(iterator.next().done).toBe(true);
        insert('j');
        expect(iterator.next().done).toBe(true);
      });

      it('continues after very many chunks were removed while it was paused', () => {
        const iterator = collection.keys();
        expect(iterator.next().value).toBe('a');
        for (let count = 0; count < 20_000; count++) {
          collection.clear();
        }
        insert('j');
        expect(iterator.next().value).toBe('j');
        for (let count = 0; count < 20_000; count++) {
          collection.clear();
        }
        iterator.return();
        // Chunks are merged again, as the iteration was closed.
        insert('k', 'l', 'm', 'n', 'o');
        deleteKeys(collection, 'k', 'l', 'm');
        expect(getChunkKeys(collection)).toEqual([[ 'n', 'o' ]]);
      });
    });
  });
});
