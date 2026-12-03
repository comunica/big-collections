import { ChunkedMap } from './ChunkedMap.js';

/**
 * A map without the limit of 2^24 entries of a native Map, as it spreads its entries over multiple native Maps.
 */
export class BigMap<TKey, TValue> extends ChunkedMap<TKey, TValue, Map<TKey, TValue>> implements Map<TKey, TValue> {
  public get [Symbol.toStringTag](): string {
    return 'BigMap';
  }

  // Warning: duplicated in {@link BigRecord.get} for performance reasons. Duplications should stay in tune!
  public get(key: TKey): TValue | undefined {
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

  // Warning: duplicated in {@link BigRecord.set} for performance reasons. Duplications should stay in tune!
  public set(key: TKey, value: TValue): this {
    this.getChunkFor(key).set(key, value);
    return this;
  }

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

  // Warning: duplicated in {@link BigSet.has} and {@link BigRecord.has} for performance reasons.
  // Duplications should stay in tune!
  public has(key: TKey): boolean {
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

  // Warning: duplicated in {@link BigSet.delete} and {@link BigRecord.delete} for performance reasons.
  // Duplications should stay in tune!
  public delete(key: TKey): boolean {
    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      if (chunk.delete(key)) {
        this.afterDelete(i, chunk.size);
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
    const lastChunk = this.chunks[lastIndex];
    if (lastChunk.size < this.lastChunkCapacity || lastChunk.has(key)) {
      return lastChunk;
    }
    return this.startChunk();
  }
}
