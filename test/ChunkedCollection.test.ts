import { beforeEach, describe, expect, it } from 'vitest';
import type { BigMap } from '../lib/BigMap.js';
import type { BigRecord } from '../lib/BigRecord.js';
import type { BigSet } from '../lib/BigSet.js';
import { getChunkKeys, LimitedBigMap, LimitedBigRecord, LimitedBigSet } from './chunkedCollections.js';

type Collection = BigSet<string> | BigMap<string, number> | BigRecord<number>;
type CollectionFactory = (maxChunkSize?: number) => [ Collection, (key: string) => void ];

describe.each(<{ name: string; createCollection: CollectionFactory }[]> [
  { name: 'BigSet', createCollection: (maxChunkSize) => {
    const set = new LimitedBigSet<string>(undefined, maxChunkSize);
    return [ set, key => set.add(key) ];
  } },
  { name: 'BigMap', createCollection: (maxChunkSize) => {
    const map = new LimitedBigMap<string, number>(undefined, maxChunkSize);
    return [ map, key => map.set(key, 0) ];
  } },
  { name: 'BigRecord', createCollection: (maxChunkSize) => {
    const record = new LimitedBigRecord<number>(undefined, maxChunkSize);
    return [ record, key => record.set(key, 0) ];
  } },
])('$name', ({ createCollection }) => {
  it.each([ 0, -1, 1.5, Number.NaN ])('rejects a maximum chunk size of %s', (maxChunkSize) => {
    expect(() => createCollection(maxChunkSize)).toThrow(RangeError);
  });

  it('is empty', () => {
    const [ collection ] = createCollection(1);
    expect(collection.size).toBe(0);
    expect(collection.has('a')).toBe(false);
    expect(collection.delete('a')).toBe(false);
    expect([ ...collection.keys() ]).toEqual([]);
  });

  describe('with the keys a to i in chunks of four', () => {
    let collection: Collection;
    let insert: (key: string) => void;

    /**
     * Apply the changes in a sequence of words: `+abc` inserts the keys a, b, and c, `-abc` deletes them, and
     * `clear` clears the collection.
     */
    function change(changes: string): void {
      for (const word of changes.split(' ').filter(Boolean)) {
        if (word === 'clear') {
          collection.clear();
        }
        for (const key of word === 'clear' ? '' : word.slice(1)) {
          if (word.startsWith('+')) {
            insert(key);
          } else {
            expect(collection.delete(key)).toBe(true);
          }
        }
      }
    }

    /**
     * Write the keys of each chunk as a word, with the chunks separated by bars, such as `abcd|efgh|i`.
     */
    function writeChunks(): string {
      return getChunkKeys(collection).map(keys => keys.join('')).join('|');
    }

    beforeEach(() => {
      [ collection, insert ] = createCollection(4);
      change('+abcdefghi');
    });

    it.each([
      [ 'spreads keys over chunks', '', 'abcd|efgh|i' ],
      [ 'starts a next chunk when the last one is full', '+jklm', 'abcd|efgh|ijkl|m' ],
      [ 'does not duplicate keys present in any chunk, also in a full last chunk', '+jkl +aeil', 'abcd|efgh|ijkl' ],
      [ 'deletes keys from every chunk', '-aei', 'bcd|fgh|' ],
      [ 'is empty after clearing', 'clear', '' ],
      [ 'starts anew after clearing', 'clear +aj', 'aj' ],
      [ 'adds a deleted key again at the end', '-a +a', 'bcd|efgh|ia' ],
      [ 'keeps the room of the last chunk when deleting from another one', '-a +jkl', 'bcd|efgh|ijkl' ],
      [ 'removes a chunk that became empty', '-abcd', 'efgh|i' ],
      [ 'keeps the last chunk when it became empty, for the next keys', '-i +j', 'abcd|efgh|j' ],
      [ 'does not reuse the room of a key that was deleted from the last chunk', '-i +jkl +m', 'abcd|efgh|jkl|m' ],
      // The last chunk gets its four insertions, of which only the last key remains. It moves to a new chunk.
      [ 'replaces a sparse last chunk that had all of its insertions', '-i +j -j +k -k +l +mno', 'abcd|efgh|lmno' ],
      [ 'replaces an empty last chunk that had all of its insertions', '-i +j -j +k -k +l -l +mnop', 'abcd|efgh|mnop' ],
      [ 'does not merge neighboring chunks that do not fit in half a chunk', '-abcef', 'd|gh|i' ],
      [ 'merges neighboring chunks once they fit in half a chunk', '-abcefg', 'dh|i' ],
      [ 'merges neighboring chunks again as they become sparse', '-abcefgh', 'di' ],
      [ 'merges a sparse chunk with the next one', '-efg', 'abcd|hi' ],
      // The key deleted from the last chunk takes its room, until that chunk is replaced by a merged one.
      [ 'gives a chunk that is merged into the last one all of its room', '+j -j -efg +kl', 'abcd|hikl' ],
    ])('%s', (_, changes, chunks) => {
      change(changes);
      expect(writeChunks()).toBe(chunks);
      const keys = chunks.replaceAll('|', '');
      expect([ ...collection.keys() ].join('')).toBe(keys);
      expect(collection.size).toBe(keys.length);
      for (const key of 'abcdefghijklmnop') {
        expect(collection.has(key)).toBe(keys.includes(key));
      }
    });

    // Each row applies changes before iterating, and when the iteration reaches the given key, or each key for `*`.
    // In the changes while iterating, `.` stands for the reached key, and `stop` stops the iteration.
    it.each([
      [ 'does not visit keys that are deleted before they are reached', '', 'a', '-bei', 'acdfgh', 'acd|fgh|' ],
      [ 'visits every key when deleting each visited key', '', '*', '-.', 'abcdefghi', '' ],
      [ 'visits keys that are added, also in new chunks', '', 'a', '+jklm', 'abcdefghijklm', 'abcd|efgh|ijkl|m' ],
      [ 'visits the rest when chunks around it merge', '+jklmnopq', 'i', '-abcefgmnop', 'abcdefghijklq', 'dh|ijkl|q' ],
      [ 'continues in the chunk that follows removed chunks', '', 'a', '-abcdefgh', 'ai', 'i' ],
      [ 'continues at keys that are added after clearing', '', 'a', 'clear +jklmn', 'ajklmn', 'jklm|n' ],
      [ 'ends when cleared', '', 'a', 'clear', 'a', '' ],
      [ 'merges chunks once an iteration is stopped early', '', 'a', '-bcdfghi stop', 'a', 'ae' ],
      [ 'replaces a full last chunk after iterating it', '', 'i', '+jkl -jkl +m stop', 'abcdefghi', 'abcd|efgh|im' ],
    ])('%s', (_, before, at, changes, visited, chunks) => {
      change(before);
      let visitedKeys = '';
      for (const key of collection.keys()) {
        visitedKeys += key;
        if (at === '*' || key === at) {
          change(changes.replace('stop', '').replaceAll('.', key));
          if (changes.endsWith('stop')) {
            break;
          }
        }
      }
      expect(visitedKeys).toBe(visited);
      expect(writeChunks()).toBe(chunks);
    });

    it('does not merge a chunk while an iteration is within it', () => {
      change('+jkl');
      const first = collection.keys();
      expect(first.next().value).toBe('a');
      change('-bcdefg');
      // The first two chunks fit in half a chunk, but the first one is iterated.
      expect(writeChunks()).toBe('a|h|ijkl');
      const second = collection.keys();
      expect(second.next().value).toBe('a');
      // They are merged once both iterations left both of them.
      expect(first.next().value).toBe('h');
      expect(second.next().value).toBe('h');
      expect(first.next().value).toBe('i');
      expect(writeChunks()).toBe('a|h|ijkl');
      expect(second.next().value).toBe('i');
      expect(writeChunks()).toBe('ah|ijkl');
      expect([ ...first, ...second ].join('')).toBe('jkljkl');
    });

    it('keeps working when iterations are abandoned', () => {
      expect(collection.keys().next().value).toBe('a');
      expect(collection.keys().next().value).toBe('a');
      change('-bcdfghi');
      // The chunks are not merged, as the abandoned iterations may continue in the first one.
      expect(writeChunks()).toBe('a|e');
      change('-a +jkl -jk');
      // The abandoned iterations would continue in the chunk that followed the removed one.
      expect(writeChunks()).toBe('e|l');
    });

    it('stays done once it ended or was closed, as native iterators do', () => {
      const ended = collection.keys();
      expect([ ...ended ].join('')).toBe('abcdefghi');
      const closed = collection.keys();
      expect(closed.next().value).toBe('a');
      expect(closed.return(undefined)).toEqual({ value: undefined, done: true });
      const unstarted = collection.keys();
      unstarted.return(undefined);
      const thrown = collection.keys();
      thrown.next();
      expect(() => thrown.throw(new Error('stop'))).toThrow('stop');
      const disposed = collection.keys();
      disposed.next();
      disposed[Symbol.dispose]();
      insert('j');
      expect([ ended, closed, unstarted, thrown, disposed ].map(iterator => iterator.next())).toEqual(Array.from(
        { length: 5 },
        () => ({ value: undefined, done: true }),
      ));
      // The closed iterations released their chunks, which merge again.
      change('-bcdefghi');
      expect(writeChunks()).toBe('aj');
    });

    it('returns the value given to return, as a generator does', () => {
      function* delegate(): Generator<string, unknown, unknown> {
        return yield* collection.keys();
      }
      const generator = delegate();
      generator.next();
      expect(generator.return(42)).toEqual({ value: 42, done: true });
    });

    it('inherits the methods of native iterators', () => {
      const nativeIteratorPrototype = <object> Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()));
      for (const iterator of [ collection.keys(), collection.values(), collection.entries() ]) {
        expect(Object.prototype.isPrototypeOf.call(nativeIteratorPrototype, iterator)).toBe(true);
      }
    });

    it('continues after very many chunks were removed while it was paused', () => {
      const iterator = collection.keys();
      expect(iterator.next().value).toBe('a');
      for (let count = 0; count < 20_000; count++) {
        collection.clear();
      }
      change('+j');
      expect(iterator.next().value).toBe('j');
      for (let count = 0; count < 20_000; count++) {
        collection.clear();
      }
      iterator.return(undefined);
      // Chunks are merged again, as the iteration was closed.
      change('+klmno -klm');
      expect(writeChunks()).toBe('no');
    });
  });
});
