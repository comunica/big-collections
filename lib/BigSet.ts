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
    // A full chunk is only returned if it holds the value.
    if (sizeBefore >= this.maxChunkSize) {
      return false;
    }
    chunk.add(value);
    return chunk.size > sizeBefore;
  }

  protected createChunk(): Set<TValue> {
    return new Set();
  }
}
