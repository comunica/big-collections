import { ChunkedCollection } from './ChunkedCollection.js';

/**
 * A map without the limit of 2^24 entries of a native Map, as it spreads its entries over multiple native Maps.
 * It has the methods of a native Map, and iterates over its entries in insertion order as well.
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

  /**
   * Get the value of the given key, after setting it to the given value if the key is absent.
   * @param key The key to look up.
   * @param value The value to set if the key is absent.
   * @return The value of the key.
   */
  // Warning: duplicated in {@link BigRecord.getOrInsert} for performance reasons. Duplications should stay in tune!
  public getOrInsert(key: TKey, value: TValue): TValue {
    const chunk = this.getChunkFor(key);
    const current = chunk.get(key);
    if (current !== undefined || chunk.has(key)) {
      return <TValue> current;
    }
    chunk.set(key, value);
    return value;
  }

  /**
   * Get the value of the given key, after setting it to the result of the given function if the key is absent.
   * @param key The key to look up.
   * @param callback The function that is called with the key if it is absent, to compute its value.
   * @return The value of the key.
   */
  // Warning: duplicated in {@link BigRecord.getOrInsertComputed} for performance reasons.
  // Duplications should stay in tune!
  public getOrInsertComputed(key: TKey, callback: (key: TKey) => TValue): TValue {
    const current = this.get(key);
    if (current !== undefined || this.has(key)) {
      return <TValue> current;
    }
    // The chunk is only determined afterwards, as the function may change this map.
    const value = callback(key);
    this.set(key, value);
    return value;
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

  // Warning: duplicated in {@link BigSet.delete} and {@link BigRecord.delete} for performance reasons.
  // Duplications should stay in tune!
  public delete(key: TKey): boolean {
    const lastIndex = this.chunks.length - 1;
    for (let i = 0; i <= lastIndex; i++) {
      const chunk = this.chunks[i];
      if (chunk.delete(key)) {
        if (i === lastIndex) {
          // The deleted key may keep its room in the chunk.
          this.lastCapacity--;
        }
        if (lastIndex > 0 && chunk.size <= this.mergeSize) {
          this.compact(i);
        }
        return true;
      }
    }
    return false;
  }

  /**
   * Iterate over the keys in insertion order.
   */
  // Warning: the iteration methods are duplicated in {@link BigRecord}. Duplications should stay in tune!
  public* keys(): Generator<TKey, void, undefined> {
    for (const chunk of this.iterateChunks()) {
      yield* chunk.keys();
    }
  }

  /**
   * Iterate over the values in insertion order of their keys.
   */
  public* values(): Generator<TValue, void, undefined> {
    for (const chunk of this.iterateChunks()) {
      yield* chunk.values();
    }
  }

  /**
   * Iterate over the pairs of a key and its value in insertion order.
   */
  public* entries(): Generator<[TKey, TValue], void, undefined> {
    for (const chunk of this.iterateChunks()) {
      yield* chunk;
    }
  }

  public [Symbol.iterator](): Generator<[TKey, TValue], void, undefined> {
    return this.entries();
  }

  /**
   * Call the given function for each entry in insertion order.
   * @param callback The function to call with the value, the key, and this map.
   * @param thisArg The value of this within the function.
   */
  public forEach(callback: (value: TValue, key: TKey, map: this) => void, thisArg?: unknown): void {
    for (const chunk of this.iterateChunks()) {
      // eslint-disable-next-line unicorn/no-array-for-each -- This is a Map, which iterates faster this way.
      chunk.forEach((value, key) => {
        callback.call(thisArg, value, key, this);
      });
    }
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
    if (last.size < this.lastCapacity || last.has(key)) {
      return last;
    }
    return this.startChunk();
  }

  protected copyChunk(source: Map<TKey, TValue>, target: Map<TKey, TValue>): void {
    for (const [ key, value ] of source) {
      target.set(key, value);
    }
  }
}
