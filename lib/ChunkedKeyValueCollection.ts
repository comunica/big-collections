import type { IChunk } from './ChunkedCollection.js';
import { ChunkedCollection } from './ChunkedCollection.js';

/**
 * A chunk of a chunked collection that maps keys to values, such as a native Map.
 */
export interface IKeyValueChunk<TKey, TValue> extends IChunk<TKey> {
  get: (key: TKey) => TValue | undefined;
  set: (key: TKey, value: TValue) => void;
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
