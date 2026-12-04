import type { IChunk } from './ChunkedCollection.js';

/**
 * Iterates over the items of the chunks that an iteration over chunks produces, one by one.
 * Written by hand, as generators iterate several times slower.
 */
abstract class ChunkedCollectionIterator<TChunk, TItem> implements Generator<TItem, undefined, unknown> {
  // The iterator over the items of the current chunk, while the iteration is within it.
  protected chunkItems: Iterator<TItem> | undefined;

  /**
   * @param chunks The iteration over the chunks, which pins the current one from the first call of next.
   */
  public constructor(private readonly chunks: Generator<TChunk, void, undefined>) {}

  public [Symbol.iterator](): this {
    return this;
  }

  /**
   * Produce the next item. Each subclass implements it, so V8 optimizes it for the chunk iterators of one kind of item.
   * @return The next item, or done once all chunks are visited or the iteration was closed.
   */
  public abstract next(): IteratorResult<TItem, undefined>;

  /**
   * End the iteration, which releases its chunk.
   * @param value The value to return, as a generator does.
   * @return A result that is done.
   */
  public return(value?: undefined): IteratorReturnResult<undefined> {
    const chunkItems = this.chunkItems;
    this.chunkItems = undefined;
    try {
      chunkItems?.return?.();
    } finally {
      this.chunks.return();
    }
    return { value, done: true };
  }

  /**
   * End the iteration with an error, as a generator does that does not catch it.
   * @param error The error to throw.
   */
  public throw(error: unknown): never {
    this.return();
    throw error;
  }

  /**
   * End the iteration, so `using` closes it.
   */
  public [Symbol.dispose](): void {
    this.return();
  }

  /**
   * Move on to the next chunk that has items, or else end the iteration.
   * @return The first item of that chunk, or done.
   */
  protected firstItemOfNextChunk(): IteratorResult<TItem, undefined> {
    for (let chunk = this.chunks.next(); !chunk.done; chunk = this.chunks.next()) {
      this.chunkItems = this.iterateChunk(chunk.value);
      const result = this.chunkItems.next();
      if (!result.done) {
        return result;
      }
    }
    // Keeps the iteration done, also over chunks of which iterators would produce entries added since.
    this.chunkItems = undefined;
    return { value: undefined, done: true };
  }

  /**
   * End the iteration because the iterator of a chunk threw, as a generator that delegates to it does.
   * @param error The error that the iterator threw.
   */
  protected fail(error: unknown): never {
    // Closes the iteration over the chunks only, as a chunk iterator that threw is done.
    this.chunkItems = undefined;
    this.throw(error);
  }

  /**
   * @param chunk A chunk.
   * @return An iterator over its items.
   */
  protected abstract iterateChunk(chunk: TChunk): Iterator<TItem>;
}

/**
 * Iterates over the keys of the chunks of a collection.
 */
export class KeyIterator<TKey> extends ChunkedCollectionIterator<IChunk<TKey, unknown>, TKey> {
  // Warning: duplicated in {@link ValueIterator} and {@link EntryIterator} for performance reasons.
  // Duplications should stay in tune!
  public next(): IteratorResult<TKey, undefined> {
    try {
      const result = this.chunkItems?.next();
      return result && !result.done ? result : this.firstItemOfNextChunk();
    } catch (error: unknown) {
      return this.fail(error);
    }
  }

  protected iterateChunk(chunk: IChunk<TKey, unknown>): Iterator<TKey> {
    return chunk.keys()[Symbol.iterator]();
  }
}

/**
 * Iterates over the values of the chunks of a collection.
 */
export class ValueIterator<TKey, TValue> extends ChunkedCollectionIterator<IChunk<TKey, TValue>, TValue> {
  // Warning: duplicated in {@link KeyIterator} and {@link EntryIterator} for performance reasons.
  // Duplications should stay in tune!
  public next(): IteratorResult<TValue, undefined> {
    try {
      const result = this.chunkItems?.next();
      return result && !result.done ? result : this.firstItemOfNextChunk();
    } catch (error: unknown) {
      return this.fail(error);
    }
  }

  protected iterateChunk(chunk: IChunk<TKey, TValue>): Iterator<TValue> {
    return chunk.values()[Symbol.iterator]();
  }
}

/**
 * Iterates over the pairs of a key and its value of the chunks of a collection.
 */
export class EntryIterator<TKey, TValue> extends ChunkedCollectionIterator<IChunk<TKey, TValue>, [TKey, TValue]> {
  // Warning: duplicated in {@link KeyIterator} and {@link ValueIterator} for performance reasons.
  // Duplications should stay in tune!
  public next(): IteratorResult<[TKey, TValue], undefined> {
    try {
      const result = this.chunkItems?.next();
      return result && !result.done ? result : this.firstItemOfNextChunk();
    } catch (error: unknown) {
      return this.fail(error);
    }
  }

  protected iterateChunk(chunk: IChunk<TKey, TValue>): Iterator<[TKey, TValue]> {
    return chunk.entries()[Symbol.iterator]();
  }
}

// Gives the iterators the methods of native ones, such as map and take, where the platform has them.
Object.setPrototypeOf(
  ChunkedCollectionIterator.prototype,
  <object> Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]())),
);
