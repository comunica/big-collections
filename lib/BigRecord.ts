import { ChunkedMap } from './ChunkedMap.js';
import { RecordChunk } from './RecordChunk.js';

/**
 * The number of keys after which a next object is started, as V8 slows down inserting beyond about 2^23 keys.
 */
export const MAX_RECORD_CHUNK_SIZE = 2 ** 22;

/**
 * A map from strings to values without the size limits of a plain object, as it spreads its entries over objects.
 * It iterates as plain objects do: array indexes can come first, and entries that are added meanwhile can be skipped.
 */
export class BigRecord<TValue> extends ChunkedMap<string, TValue, RecordChunk<TValue>> implements Map<string, TValue> {
  public get [Symbol.toStringTag](): string {
    return 'BigRecord';
  }

  /**
   * @param entries The pairs of a key and its value to set through {@link set}, as a native Map does.
   * @param maxChunkSize The number of entries after which a next object is started.
   */
  public constructor(entries?: Iterable<readonly [string, TValue]> | null, maxChunkSize = MAX_RECORD_CHUNK_SIZE) {
    super(entries, maxChunkSize);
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
