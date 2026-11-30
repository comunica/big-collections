import { ChunkedCollection } from './ChunkedCollection.js';

/**
 * A map without the limit of 2^24 entries of a native Map, as it spreads its entries over multiple native Maps.
 */
export class BigMap<TKey, TValue> extends ChunkedCollection<TKey, Map<TKey, TValue>> {
  /**
   * Get the value of the given key.
   * @param key The key to look up.
   * @return The value, or undefined if the key is absent.
   */
  // Warning: duplicated in {@link BigRecord.get} for performance reasons. Duplications should stay in tune!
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
  // Warning: duplicated in {@link BigRecord.set} for performance reasons. Duplications should stay in tune!
  public set(key: TKey, value: TValue): void {
    this.getChunkFor(key).set(key, value);
  }

  // Warning: duplicated in {@link BigSet.has} and {@link BigRecord.has} for performance reasons.
  // Duplications should stay in tune!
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

  protected createChunk(): Map<TKey, TValue> {
    return new Map();
  }

  // Warning: duplicated in {@link BigSet.getChunkFor} and {@link BigRecord.getChunkFor} for performance reasons.
  // Duplications should stay in tune!
  protected getChunkFor(key: TKey): Map<TKey, TValue> {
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
