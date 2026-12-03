import { BigMap } from '../lib/BigMap.js';
import { BigRecord } from '../lib/BigRecord.js';
import { BigSet } from '../lib/BigSet.js';
import type { ChunkedCollection, IChunk } from '../lib/ChunkedCollection.js';
import type { RecordChunk } from '../lib/RecordChunk.js';

/**
 * @param collection A chunked collection.
 * @return The keys of each of its chunks.
 */
export function getChunkKeys(collection: ChunkedCollection<any, any, IChunk<any, any>>): unknown[][] {
  // Bracket access reads the protected chunks while keeping their type.
  return collection['chunks'].map(chunk => [ ...chunk.keys() ]);
}

/**
 * Let a chunk take a limited number of insertions, as a native Set or Map does at its maximum size: a deleted key
 * keeps its room. Plain objects have no such limit, but BigRecord counts insertions with its own copy of that code.
 * @param chunk The chunk to limit.
 * @param insert The name of the method that inserts a key into the chunk.
 * @param max The number of insertions after which the chunk throws.
 * @return The given chunk.
 */
function limitInsertions<TChunk extends IChunk<any, any>>(chunk: TChunk, insert: 'add' | 'set', max: number): TChunk {
  const insertKey = <(key: unknown, value: unknown) => void> (<any> chunk)[insert].bind(chunk);
  let insertionCount = 0;
  (<any> chunk)[insert] = (key: unknown, value: unknown): void => {
    if (!chunk.has(key) && ++insertionCount > max) {
      throw new RangeError('Maximum size exceeded');
    }
    insertKey(key, value);
  };
  return chunk;
}

/**
 * A BigSet of which a chunk throws when it gets more insertions than the maximum chunk size.
 */
export class LimitedBigSet<TValue> extends BigSet<TValue> {
  protected override createChunk(): Set<TValue> {
    return limitInsertions(super.createChunk(), 'add', this.maxChunkSize);
  }
}

/**
 * A BigMap of which a chunk throws when it gets more insertions than the maximum chunk size.
 */
export class LimitedBigMap<TKey, TValue> extends BigMap<TKey, TValue> {
  protected override createChunk(): Map<TKey, TValue> {
    return limitInsertions(super.createChunk(), 'set', this.maxChunkSize);
  }
}

/**
 * A BigRecord of which a chunk throws when it gets more insertions than the maximum chunk size.
 */
export class LimitedBigRecord<TValue> extends BigRecord<TValue> {
  protected override createChunk(): RecordChunk<TValue> {
    return limitInsertions(super.createChunk(), 'set', this.maxChunkSize);
  }
}
