import { BigMap } from '../lib/BigMap.js';
import { BigSet } from '../lib/BigSet.js';
import type { ChunkedCollection, IChunk } from '../lib/ChunkedCollection.js';

/**
 * @param collection A chunked collection.
 * @return The size of each of its chunks.
 */
export function getChunkSizes(collection: ChunkedCollection<any, any, IChunk<any, any>>): number[] {
  // Bracket access reads the protected chunks while keeping their type.
  return collection['chunks'].map(chunk => chunk.size);
}

/**
 * @param collection A chunked collection.
 * @return The keys of each of its chunks.
 */
export function getChunkKeys(collection: ChunkedCollection<any, any, IChunk<any, any>>): unknown[][] {
  return collection['chunks'].map(chunk => [ ...chunk.keys() ]);
}

/**
 * A Set that takes a limited number of insertions, as a native Set does at its maximum size:
 * a deleted value keeps its room.
 */
class LimitedSet<TValue> extends Set<TValue> {
  private insertionCount = 0;

  public constructor(private readonly maxInsertionCount: number) {
    super();
  }

  public override add(value: TValue): this {
    if (!this.has(value) && ++this.insertionCount > this.maxInsertionCount) {
      throw new RangeError('Set maximum size exceeded');
    }
    return super.add(value);
  }
}

/**
 * A Map that takes a limited number of insertions, as a native Map does at its maximum size:
 * a deleted key keeps its room.
 */
class LimitedMap<TKey, TValue> extends Map<TKey, TValue> {
  private insertionCount = 0;

  public constructor(private readonly maxInsertionCount: number) {
    super();
  }

  public override set(key: TKey, value: TValue): this {
    if (!this.has(key) && ++this.insertionCount > this.maxInsertionCount) {
      throw new RangeError('Map maximum size exceeded');
    }
    return super.set(key, value);
  }
}

/**
 * A BigSet of which a chunk throws when it gets more insertions than the maximum chunk size.
 */
export class LimitedBigSet<TValue> extends BigSet<TValue> {
  protected override createChunk(): Set<TValue> {
    return new LimitedSet(this.maxChunkSize);
  }
}

/**
 * A BigMap of which a chunk throws when it gets more insertions than the maximum chunk size.
 */
export class LimitedBigMap<TKey, TValue> extends BigMap<TKey, TValue> {
  protected override createChunk(): Map<TKey, TValue> {
    return new LimitedMap(this.maxChunkSize);
  }
}
