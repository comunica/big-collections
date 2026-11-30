import { ChunkedCollection, MAX_NATIVE_COLLECTION_SIZE } from './ChunkedCollection';

/**
 * A set without the limit of 2^24 values of a native Set, as it spreads its values over multiple native Sets.
 */
export class BigSet<TValue> extends ChunkedCollection<TValue, Set<TValue>> {
  /**
   * @param maxChunkSize The number of values after which a next native Set is started.
   */
  public constructor(maxChunkSize = MAX_NATIVE_COLLECTION_SIZE) {
    super(maxChunkSize);
  }

  /**
   * Add the given value if this set does not contain it yet.
   * @param value The value to add.
   * @return If the value was absent and has been added.
   */
  public add(value: TValue): boolean {
    const chunk = this.getChunkFor(value);
    const sizeBefore = chunk.size;
    chunk.add(value);
    return chunk.size > sizeBefore;
  }

  protected createChunk(): Set<TValue> {
    return new Set();
  }
}
