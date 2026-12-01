import { ChunkedCollection } from './ChunkedCollection.js';

/**
 * A set without the limit of 2^24 values of a native Set, as it spreads its values over multiple native Sets.
 */
export class BigSet<TValue> extends ChunkedCollection<TValue, Set<TValue>> {
  /**
   * Add the given value if this set does not contain it yet.
   * @param value The value to add.
   * @return If the value was absent and has been added.
   */
  public add(value: TValue): boolean {
    const chunk = this.getChunkFor(value);
    const sizeBefore = chunk.size;
    // The chunk to put a value in is only full if it already holds that value.
    if (sizeBefore >= this.maxChunkSize) {
      return false;
    }
    chunk.add(value);
    return chunk.size > sizeBefore;
  }

  // Warning: duplicated in {@link BigMap.has} and {@link BigRecord.has} for performance reasons.
  // Duplications should stay in tune!
  public has(key: TValue): boolean {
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

  protected createChunk(): Set<TValue> {
    return new Set();
  }

  // Warning: duplicated in {@link BigMap.getChunkFor} and {@link BigRecord.getChunkFor} for performance reasons.
  // Duplications should stay in tune!
  protected getChunkFor(key: TValue): Set<TValue> {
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
