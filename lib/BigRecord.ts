import type { IChunk } from './ChunkedCollection.js';
import { ChunkedCollection } from './ChunkedCollection.js';

/**
 * The number of keys after which a next object is started, as V8 slows down inserting beyond about 2^23 keys.
 */
export const MAX_RECORD_CHUNK_SIZE = 2 ** 22;

/**
 * A chunk that stores its entries as properties of an object, which is faster than a native Map for string keys.
 */
class RecordChunk<TValue> implements IChunk<string> {
  public size = 0;
  // Without a prototype, keys such as 'constructor' are absent until set.
  private record = <Record<string, TValue>> Object.create(null);

  public has(key: string): boolean {
    return key in this.record;
  }

  public get(key: string): TValue | undefined {
    return this.record[key];
  }

  public set(key: string, value: TValue): void {
    if (!this.has(key)) {
      this.size++;
    }
    this.record[key] = value;
  }

  public delete(key: string): boolean {
    if (!this.has(key)) {
      return false;
    }
    delete this.record[key];
    this.size--;
    return true;
  }

  public clear(): void {
    this.record = <Record<string, TValue>> Object.create(null);
    this.size = 0;
  }

  /**
   * Iterate over the keys, skipping those that are deleted before they are reached.
   */
  public* keys(): Generator<string, void, undefined> {
    const { record } = this;
    for (const key in record) {
      // Clearing this chunk ends its iterations, which the loop does not notice as it keeps the cleared object.
      if (record !== this.record) {
        return;
      }
      yield key;
    }
  }

  public* values(): Generator<TValue, void, undefined> {
    for (const key of this.keys()) {
      yield this.record[key];
    }
  }

  public* entries(): Generator<[string, TValue], void, undefined> {
    for (const key of this.keys()) {
      yield [ key, this.record[key] ];
    }
  }

  public forEach(callback: (value: TValue, key: string) => void): void {
    for (const key of this.keys()) {
      callback(this.record[key], key);
    }
  }
}

/**
 * A map from strings to values without the size limits of a plain object,
 * as it spreads its entries over multiple objects.
 * It has the methods of a native Map, and iterates over its entries in insertion order as well,
 * except that, as in plain objects, keys that are array indexes can come before other keys,
 * and entries that are added while iterating are not necessarily visited.
 */
export class BigRecord<TValue> extends ChunkedCollection<string, RecordChunk<TValue>> {
  /**
   * @param maxChunkSize The number of entries after which a next object is started.
   */
  public constructor(maxChunkSize = MAX_RECORD_CHUNK_SIZE) {
    super(maxChunkSize);
  }

  /**
   * Get the value of the given key.
   * @param key The key to look up.
   * @return The value, or undefined if the key is absent.
   */
  // Warning: duplicated in {@link BigMap.get} for performance reasons. Duplications should stay in tune!
  public get(key: string): TValue | undefined {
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
  // Warning: duplicated in {@link BigMap.set} for performance reasons. Duplications should stay in tune!
  public set(key: string, value: TValue): void {
    this.getChunkFor(key).set(key, value);
  }

  /**
   * Get the value of the given key, after setting it to the given value if the key is absent.
   * @param key The key to look up.
   * @param value The value to set if the key is absent.
   * @return The value of the key.
   */
  // Warning: duplicated in {@link BigMap.getOrInsert} for performance reasons. Duplications should stay in tune!
  public getOrInsert(key: string, value: TValue): TValue {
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
  // Warning: duplicated in {@link BigMap.getOrInsertComputed} for performance reasons.
  // Duplications should stay in tune!
  public getOrInsertComputed(key: string, callback: (key: string) => TValue): TValue {
    const current = this.get(key);
    if (current !== undefined || this.has(key)) {
      return <TValue> current;
    }
    // The chunk is only determined afterwards, as the function may change this record.
    const value = callback(key);
    this.set(key, value);
    return value;
  }

  // Warning: duplicated in {@link BigSet.has} and {@link BigMap.has} for performance reasons.
  // Duplications should stay in tune!
  public has(key: string): boolean {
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

  // Warning: duplicated in {@link BigSet.delete} and {@link BigMap.delete} for performance reasons.
  // Duplications should stay in tune!
  public delete(key: string): boolean {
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
   * Iterate over the keys.
   */
  // Warning: the iteration methods are duplicated in {@link BigMap}. Duplications should stay in tune!
  public* keys(): Generator<string, void, undefined> {
    for (const chunk of this.iterateChunks()) {
      yield* chunk.keys();
    }
  }

  /**
   * Iterate over the values in the order of their keys.
   */
  public* values(): Generator<TValue, void, undefined> {
    for (const chunk of this.iterateChunks()) {
      yield* chunk.values();
    }
  }

  /**
   * Iterate over the pairs of a key and its value.
   */
  public* entries(): Generator<[string, TValue], void, undefined> {
    for (const chunk of this.iterateChunks()) {
      yield* chunk.entries();
    }
  }

  public [Symbol.iterator](): Generator<[string, TValue], void, undefined> {
    return this.entries();
  }

  /**
   * Call the given function for each entry.
   * @param callback The function to call with the value, the key, and this record.
   * @param thisArg The value of this within the function.
   */
  public forEach(callback: (value: TValue, key: string, record: this) => void, thisArg?: unknown): void {
    for (const chunk of this.iterateChunks()) {
      // eslint-disable-next-line unicorn/no-array-for-each -- This is not an array.
      chunk.forEach((value, key) => {
        callback.call(thisArg, value, key, this);
      });
    }
  }

  protected createChunk(): RecordChunk<TValue> {
    return new RecordChunk();
  }

  // Warning: duplicated in {@link BigSet.getChunkFor} and {@link BigMap.getChunkFor} for performance reasons.
  // Duplications should stay in tune!
  protected getChunkFor(key: string): RecordChunk<TValue> {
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

  protected copyChunk(source: RecordChunk<TValue>, target: RecordChunk<TValue>): void {
    for (const [ key, value ] of source.entries()) {
      target.set(key, value);
    }
  }
}
