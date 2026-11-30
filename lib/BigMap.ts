import type { IChunk } from './ChunkedCollection';
import { ChunkedCollection, MAX_NATIVE_COLLECTION_SIZE } from './ChunkedCollection';

/**
 * A chunk of a BigMap, such as a native Map.
 */
export interface IMapChunk<TKey, TValue> extends IChunk<TKey> {
  get: (key: TKey) => TValue | undefined;
  set: (key: TKey, value: TValue) => void;
}

/**
 * A map without the limit of 2^24 entries of a native Map, as it spreads its entries over multiple native Maps.
 * Values may not be undefined, as undefined marks absent keys.
 */
export class BigMap<TKey, TValue> extends ChunkedCollection<TKey, IMapChunk<TKey, TValue>> {
  /**
   * @param maxChunkSize The number of entries after which a next chunk is started.
   */
  public constructor(maxChunkSize = MAX_NATIVE_COLLECTION_SIZE) {
    super(maxChunkSize);
  }

  /**
   * Get the value of the given key.
   * @param key The key to look up.
   * @return The value, or undefined if the key is absent.
   */
  public get(key: TKey): TValue | undefined {
    const value = this.first.get(key);
    if (value !== undefined || this.chunks.length === 1) {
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
   * @param value The value, which may not be undefined.
   */
  public set(key: TKey, value: TValue): void {
    this.getChunkFor(key).set(key, value);
  }

  protected createChunk(): IMapChunk<TKey, TValue> {
    return new Map();
  }
}
