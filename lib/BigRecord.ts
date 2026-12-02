import type { IMapChunk } from './ChunkedMap.js';
import { ChunkedMap } from './ChunkedMap.js';

/**
 * The number of keys after which a next object is started, as V8 slows down inserting beyond about 2^23 keys.
 */
export const MAX_RECORD_CHUNK_SIZE = 2 ** 22;

/**
 * A chunk that stores its entries as properties of an object, which is faster than a native Map for string keys.
 */
class RecordChunk<TValue> implements IMapChunk<string, TValue> {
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
   * Iterate over the keys as a plain object does: array indexes first, and without the keys that are added meanwhile.
   * @return An iterator that skips keys that are deleted before they are reached, and ends when this chunk is cleared.
   */
  public* keys(): Generator<string, void, undefined> {
    const { record } = this;
    for (const key in record) {
      // The loop does not notice that this chunk is cleared, as it keeps the cleared object.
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
 * A map from strings to values without the size limits of a plain object, as it spreads its entries over objects.
 * It iterates as plain objects do: array indexes can come first, and entries that are added meanwhile can be skipped.
 */
export class BigRecord<TValue> extends ChunkedMap<string, TValue, RecordChunk<TValue>> {
  /**
   * @param maxChunkSize The number of entries after which a next object is started.
   */
  public constructor(maxChunkSize = MAX_RECORD_CHUNK_SIZE) {
    super(maxChunkSize);
  }

  // Warning: duplicated in {@link BigMap.get} for performance reasons. Duplications should stay in tune!
  public get(key: string): TValue | undefined {
    const value = this.firstChunk.get(key);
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

  // Warning: duplicated in {@link BigMap.set} for performance reasons. Duplications should stay in tune!
  public set(key: string, value: TValue): this {
    this.getChunkFor(key).set(key, value);
    return this;
  }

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

  // Warning: duplicated in {@link BigSet.has} and {@link BigMap.has} for performance reasons.
  // Duplications should stay in tune!
  public has(key: string): boolean {
    if (this.firstChunk.has(key)) {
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
    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      if (chunk.delete(key)) {
        this.afterDelete(i, chunk.size);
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
    const lastChunk = this.chunks[lastIndex];
    if (lastChunk.size < this.lastChunkCapacity || lastChunk.has(key)) {
      return lastChunk;
    }
    return this.startChunk();
  }
}
