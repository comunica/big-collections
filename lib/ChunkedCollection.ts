/**
 * The maximum number of entries of a native Map or Set in V8.
 */
export const MAX_NATIVE_COLLECTION_SIZE = 2 ** 24;

/**
 * A chunk of a chunked collection, such as a native Map or Set.
 */
export interface IChunk<TKey> {
  readonly size: number;
  has: (key: TKey) => boolean;
}

/**
 * A collection that spreads its keys over chunks, to hold more keys than a single chunk can.
 *
 * Methods on the hot path are implemented by each subclass rather than shared here,
 * as shared methods see several chunk types, which V8 optimizes worse.
 */
export abstract class ChunkedCollection<TKey, TChunk extends IChunk<TKey>> {
  // The first chunk is kept apart, so collections with a single chunk are looked up without iterating.
  protected readonly first: TChunk;
  // All chunks, of which only the last one has room for new keys.
  protected readonly chunks: TChunk[];

  /**
   * @param maxChunkSize The number of keys after which a next chunk is started.
   */
  public constructor(protected readonly maxChunkSize = MAX_NATIVE_COLLECTION_SIZE) {
    if (!Number.isInteger(maxChunkSize) || maxChunkSize < 1) {
      throw new RangeError(`The maximum chunk size must be a positive integer, got ${maxChunkSize}`);
    }
    this.first = this.createChunk();
    this.chunks = [ this.first ];
  }

  /**
   * The number of keys in this collection.
   */
  public get size(): number {
    let size = 0;
    for (const chunk of this.chunks) {
      size += chunk.size;
    }
    return size;
  }

  /**
   * Check whether this collection contains the given key.
   * @param key The key to look up.
   * @return If the key is present.
   */
  public abstract has(key: TKey): boolean;

  /**
   * Create an empty chunk. This is called from the constructor, so it may not depend on fields of subclasses.
   */
  protected abstract createChunk(): TChunk;

  /**
   * Get the chunk that holds the given key, or else the last chunk, starting a new one if that is full.
   * @param key The key to put.
   * @return The chunk to put the key in.
   */
  protected abstract getChunkFor(key: TKey): TChunk;
}
