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
 * A chunk of a chunked collection that maps keys to values, such as a native Map.
 */
export interface IKeyValueChunk<TKey, TValue> extends IChunk<TKey> {
  get: (key: TKey) => TValue | undefined;
  set: (key: TKey, value: TValue) => void;
}

/**
 * A collection that spreads its keys over chunks, to hold more keys than a single chunk can.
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
  public has(key: TKey): boolean {
    if (this.first.has(key)) {
      return true;
    }
    for (let i = 1; i < this.chunks.length; i++) {
      if (this.chunks[i].has(key)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Create an empty chunk. This is called from the constructor, so it may not depend on fields of subclasses.
   */
  protected abstract createChunk(): TChunk;

  /**
   * Get the chunk that holds the given key, or else the last chunk, starting a new one if that is full.
   * @param key The key to put.
   * @return The chunk to put the key in.
   */
  protected getChunkFor(key: TKey): TChunk {
    const lastIndex = this.chunks.length - 1;
    for (let i = 0; i < lastIndex; i++) {
      if (this.chunks[i].has(key)) {
        return this.chunks[i];
      }
    }
    const last = this.chunks[lastIndex];
    if (last.size < this.maxChunkSize || last.has(key)) {
      return last;
    }
    const chunk = this.createChunk();
    this.chunks.push(chunk);
    return chunk;
  }
}

/**
 * A chunked collection that maps keys to values.
 */
export abstract class ChunkedKeyValueCollection<TKey, TValue, TChunk extends IKeyValueChunk<TKey, TValue>>
  extends ChunkedCollection<TKey, TChunk> {
  /**
   * Get the value of the given key.
   * @param key The key to look up.
   * @return The value, or undefined if the key is absent.
   */
  public get(key: TKey): TValue | undefined {
    const value = this.first.get(key);
    if (value !== undefined) {
      return value;
    }
    for (let i = 1; i < this.chunks.length; i++) {
      const chunkValue = this.chunks[i].get(key);
      if (chunkValue !== undefined) {
        return chunkValue;
      }
    }
    return undefined;
  }

  /**
   * Set the value of the given key, replacing its current value if present.
   * @param key The key to set.
   * @param value The value to set.
   */
  public set(key: TKey, value: TValue): void {
    this.getChunkFor(key).set(key, value);
  }
}
