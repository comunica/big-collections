import type { RecordChunk } from './RecordChunk.js';

/**
 * Iterates over the items of a record chunk in the order of a for-in loop, by hand, as generators iterate slower.
 */
abstract class RecordChunkIterator<TValue, TItem> implements IterableIterator<TItem> {
  // The object that holds the entries, and its keys when the iteration started, as a for-in loop lists them.
  protected readonly record: Record<string, TValue>;
  private readonly keys: string[];
  private index = 0;

  /**
   * @param chunk The chunk to iterate over.
   */
  public constructor(private readonly chunk: RecordChunk<TValue>) {
    this.record = chunk.record;
    this.keys = Object.keys(this.record);
  }

  public [Symbol.iterator](): this {
    return this;
  }

  public abstract next(): IteratorResult<TItem, undefined>;

  /**
   * Find the next key that is still present, unless the chunk was cleared.
   * @return The key, or undefined once the iteration ended.
   */
  protected nextKey(): string | undefined {
    // A cleared chunk holds a new object, while this iteration keeps the cleared one.
    if (this.record !== this.chunk.record) {
      return undefined;
    }
    while (this.index < this.keys.length) {
      const key = this.keys[this.index++];
      if (key in this.record) {
        return key;
      }
    }
    return undefined;
  }
}

/**
 * Iterates over the keys of a record chunk.
 */
export class RecordChunkKeyIterator<TValue> extends RecordChunkIterator<TValue, string> {
  public next(): IteratorResult<string, undefined> {
    const key = this.nextKey();
    return key === undefined ? { value: undefined, done: true } : { value: key, done: false };
  }
}

/**
 * Iterates over the values of a record chunk.
 */
export class RecordChunkValueIterator<TValue> extends RecordChunkIterator<TValue, TValue> {
  public next(): IteratorResult<TValue, undefined> {
    const key = this.nextKey();
    return key === undefined ? { value: undefined, done: true } : { value: this.record[key], done: false };
  }
}

/**
 * Iterates over the pairs of a key and its value of a record chunk.
 */
export class RecordChunkEntryIterator<TValue> extends RecordChunkIterator<TValue, [string, TValue]> {
  public next(): IteratorResult<[string, TValue], undefined> {
    const key = this.nextKey();
    return key === undefined ? { value: undefined, done: true } : { value: [ key, this.record[key] ], done: false };
  }
}
