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
  private readonly entries = <Record<string, TValue>> Object.create(null);

  public has(key: string): boolean {
    return key in this.entries;
  }

  public get(key: string): TValue | undefined {
    return this.entries[key];
  }

  public set(key: string, value: TValue): void {
    if (!this.has(key)) {
      this.size++;
    }
    this.entries[key] = value;
  }
}

/**
 * A map from strings to values without the size limits of a plain object,
 * as it spreads its entries over multiple objects.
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
    if (last.size < this.maxChunkSize || last.has(key)) {
      return last;
    }
    const chunk = this.createChunk();
    this.chunks.push(chunk);
    return chunk;
  }
}
