import { followSuccessors, isPinned, movePins, pin, unpin } from './chunkPins.js';
import { keepHiddenClassesAlive } from './keepHiddenClassesAlive.js';

/**
 * The maximum number of entries of a native Map or Set in V8.
 */
export const MAX_NATIVE_COLLECTION_SIZE = 2 ** 24;

/**
 * A chunk of a chunked collection, such as a native Map or Set.
 * Its iterations skip entries that are deleted before they are reached, and end when it is cleared.
 */
export interface IChunk<TKey, TValue> {
  readonly size: number;
  has: (key: TKey) => boolean;
  delete: (key: TKey) => boolean;
  clear: () => void;
  keys: () => Iterable<TKey>;
  values: () => Iterable<TValue>;
  entries: () => Iterable<[TKey, TValue]>;
  forEach: (callback: (value: TValue, key: TKey) => void) => void;
}

/**
 * A collection that spreads its entries over chunks in insertion order, to hold more than a single chunk can.
 * Each chunk takes as many insertions as its maximum size, as a deleted key may keep its room in a native chunk.
 *
 * Methods on the hot path are implemented by each subclass rather than shared here,
 * as shared methods see several chunk types, which V8 optimizes worse.
 */
export abstract class ChunkedCollection<TKey, TValue, TChunk extends IChunk<TKey, TValue>> {
  // Kept apart from the other chunks, so collections with a single chunk are looked up without iterating.
  protected firstChunk: TChunk;
  // All chunks in insertion order, of which only the last one takes new keys.
  protected readonly chunks: TChunk[];
  // The size up to which the last chunk takes new keys: the maximum chunk size minus the keys deleted from it.
  protected lastChunkCapacity: number;
  // Neighboring chunks are merged when they fit in half a chunk, which leaves room and amortizes the copying.
  private readonly maxMergedSize: number;

  /**
   * @param maxChunkSize The number of keys after which a next chunk is started.
   */
  public constructor(protected readonly maxChunkSize = MAX_NATIVE_COLLECTION_SIZE) {
    if (!Number.isInteger(maxChunkSize) || maxChunkSize < 1) {
      throw new RangeError(`The maximum chunk size must be a positive integer, got ${maxChunkSize}`);
    }
    this.firstChunk = this.createChunk();
    this.chunks = [ this.firstChunk ];
    this.lastChunkCapacity = maxChunkSize;
    this.maxMergedSize = Math.floor(maxChunkSize / 2);
  }

  /**
   * The number of keys in this collection.
   */
  public get size(): number {
    let size = 0;
    for (const chunk of this.chunks) {
      size += chunk.size;
    }
    return size;
  }

  /**
   * Remove all entries from this collection.
   */
  public clear(): void {
    const emptyChunk = this.createChunk();
    for (const chunk of this.chunks) {
      // Ends the iterations within the chunk, which continue at entries that are added from now on.
      chunk.clear();
      movePins(chunk, emptyChunk);
    }
    this.replaceChunks(0, this.chunks.length, emptyChunk);
  }

  /**
   * Iterate over the keys in insertion order.
   * @return An iterator that visits entries that are added while iterating, and not those that are deleted.
   */
  public keys(): Generator<TKey, undefined, unknown> {
    return new KeyIterator<TKey>(this.iterateChunks());
  }

  /**
   * Iterate over the values in insertion order of their keys.
   * @return An iterator that visits entries that are added while iterating, and not those that are deleted.
   */
  public values(): Generator<TValue, undefined, unknown> {
    return new ValueIterator<TKey, TValue>(this.iterateChunks());
  }

  /**
   * Iterate over the pairs of a key and its value in insertion order.
   * @return An iterator that visits entries that are added while iterating, and not those that are deleted.
   */
  public entries(): Generator<[TKey, TValue], undefined, unknown> {
    return new EntryIterator<TKey, TValue>(this.iterateChunks());
  }

  /**
   * Call a function for each entry in insertion order.
   * @param callback The function to call with the value, the key, and this collection.
   * @param thisArg The value of this within the function.
   */
  public forEach(callback: (value: TValue, key: TKey, collection: this) => void, thisArg?: unknown): void {
    const callForEntry = (value: TValue, key: TKey): void => {
      callback.call(thisArg, value, key, this);
    };
    for (const chunk of this.iterateChunks()) {
      // eslint-disable-next-line unicorn/no-array-for-each -- Chunks are not arrays, and iterate faster this way.
      chunk.forEach(callForEntry);
    }
  }

  /**
   * Check whether this collection contains the given key.
   * @param key The key to look up.
   * @return If the key is present.
   */
  public abstract has(key: TKey): boolean;

  /**
   * Remove the entry of the given key.
   * @param key The key to remove.
   * @return If the key was present and has been removed.
   */
  public abstract delete(key: TKey): boolean;

  /**
   * Create an empty chunk. This is called from the constructor, so it may not depend on fields of subclasses.
   * @return The chunk.
   */
  protected abstract createChunk(): TChunk;

  /**
   * Get the chunk that holds the given key, or else the last chunk, starting a new one if that is full.
   * @param key The key to put.
   * @return The chunk to put the key in.
   */
  protected abstract getChunkFor(key: TKey): TChunk;

  /**
   * Add all entries of a chunk to another chunk, in order.
   * @param source The chunk to copy the entries of.
   * @param target The chunk to add the entries to.
   */
  protected abstract copyEntries(source: TChunk, target: TChunk): void;

  /**
   * Start a chunk for new keys, as the last chunk takes no more.
   * @return The chunk to put new keys in.
   */
  protected startChunk(): TChunk {
    this.replaceChunks(this.chunks.length, 0, this.createChunk());
    // Reclaims the room of the keys that were deleted from the chunk that was last.
    this.removeOrMergeChunk(this.chunks.length - 2);
    return this.chunks.at(-1)!;
  }

  /**
   * Account for a key that has been deleted from a chunk.
   * @param chunkIndex The index of the chunk that held the key.
   * @param chunkSize The size of that chunk since the deletion.
   */
  protected afterDelete(chunkIndex: number, chunkSize: number): void {
    const lastIndex = this.chunks.length - 1;
    if (chunkIndex === lastIndex) {
      // The deleted key may keep its room in the chunk.
      this.lastChunkCapacity--;
    }
    if (lastIndex > 0 && chunkSize <= this.maxMergedSize) {
      this.removeOrMergeChunk(chunkIndex);
    }
  }

  /**
   * Copy all entries to an empty collection chunk by chunk, which skips the lookups of adding them one by one.
   * @param emptyCollection An empty collection with the maximum chunk size of this one.
   * @return The given collection.
   */
  protected copyInto<TCollection extends ChunkedCollection<TKey, TValue, TChunk>>(
    emptyCollection: TCollection,
  ): TCollection {
    const copies = this.chunks.map((chunk) => {
      const copy = this.createChunk();
      this.copyEntries(chunk, copy);
      return copy;
    });
    emptyCollection.replaceChunks(0, emptyCollection.chunks.length, ...copies);
    return emptyCollection;
  }

  /**
   * Iterate over the chunks in order, pinning the current one so it is not merged while it is iterated.
   * @return An iterator that unpins its chunk when it ends or is closed.
   */
  protected* iterateChunks(): Generator<TChunk, void, undefined> {
    let chunk = this.firstChunk;
    pin(chunk);
    try {
      while (true) {
        yield chunk;
        const nextChunk = this.movePinToNextChunk(chunk);
        if (!nextChunk) {
          return;
        }
        chunk = nextChunk;
      }
    } finally {
      this.releaseChunk(chunk);
    }
  }

  /**
   * Replace chunks, which is the only way in which the list of chunks changes.
   * @param index The index of the first chunk to replace.
   * @param count The number of chunks to replace.
   * @param newChunks The chunks to put in their place, from which no keys may have been deleted yet.
   */
  private replaceChunks(index: number, count: number, ...newChunks: TChunk[]): void {
    this.chunks.splice(index, count, ...newChunks);
    this.firstChunk = this.chunks[0];
    if (this.chunks.at(-1) === newChunks.at(-1)) {
      // The last chunk is a new one. It may hold keys, but none was deleted from it, so it has all of its room.
      this.lastChunkCapacity = this.maxChunkSize;
    }
  }

  /**
   * Remove the chunk at the given index if it is empty, or else merge it with a neighbor if they are sparse.
   * @param index The index of a chunk that lost keys, got another neighbor, or is no longer iterated.
   */
  private removeOrMergeChunk(index: number): void {
    const { chunks } = this;
    if (index < chunks.length - 1 && chunks[index].size === 0) {
      // The last chunk stays when empty, as it takes the next keys. The neighbors of the removed chunk can only be
      // sparse while one of them is iterated: else one was merged with the removed chunk when that held one key.
      movePins(chunks[index], chunks[index + 1]);
      this.replaceChunks(index, 1);
    } else if (this.mergeWithNextChunk(index - 1)) {
      this.removeOrMergeChunk(index - 1);
    } else if (this.mergeWithNextChunk(index)) {
      this.removeOrMergeChunk(index);
    }
  }

  /**
   * Merge a chunk and the next one into a new chunk, if they are sparse and not iterated.
   * @param index The index of the first of both chunks, which may be out of bounds.
   * @return If the chunks have been merged.
   */
  private mergeWithNextChunk(index: number): boolean {
    if (index < 0 || index >= this.chunks.length - 1) {
      return false;
    }
    const chunk = this.chunks[index];
    const nextChunk = this.chunks[index + 1];
    if (chunk.size + nextChunk.size > this.maxMergedSize || isPinned(chunk) || isPinned(nextChunk)) {
      return false;
    }
    // Not merged in place, as the keys that were deleted from the chunks may keep their room.
    const mergedChunk = this.createChunk();
    this.copyEntries(chunk, mergedChunk);
    this.copyEntries(nextChunk, mergedChunk);
    this.replaceChunks(index, 2, mergedChunk);
    return true;
  }

  /**
   * Release the pin of an iteration, and reclaim the room of its chunk if no iteration is within it anymore.
   * @param pinnedChunk The chunk that the iteration pinned, which may have been removed since.
   */
  private releaseChunk(pinnedChunk: TChunk): void {
    const unpinnedChunk = unpin(pinnedChunk);
    if (unpinnedChunk) {
      this.removeOrMergeChunk(this.chunks.indexOf(unpinnedChunk));
    }
  }

  /**
   * Move the pin of an iteration that finished a chunk to the chunk that follows it.
   * @param chunk The chunk that the iteration pinned.
   * @return The chunk to continue at, or undefined if the iteration reached the end.
   */
  private movePinToNextChunk(chunk: TChunk): TChunk | undefined {
    const successor = followSuccessors(chunk);
    if (successor !== chunk) {
      // The chunk was removed, which moved its pins.
      return successor;
    }
    const nextChunk = <TChunk | undefined> this.chunks[this.chunks.indexOf(chunk) + 1];
    if (nextChunk) {
      pin(nextChunk);
      this.releaseChunk(chunk);
    }
    return nextChunk;
  }
}

/**
 * Iterates over the items of the chunks that an iteration over chunks produces, one by one.
 * Written by hand, as generators iterate several times slower.
 */
abstract class ChunkedCollectionIterator<TChunk, TItem> implements Generator<TItem, undefined, unknown> {
  // The iterator over the items of the current chunk, while the iteration is within it.
  protected chunkItems: Iterator<TItem> | undefined;
  // Inherited from the prototype of native iterators.
  declare public [Symbol.iterator]: () => this;

  /**
   * @param chunks The iteration over the chunks, which pins the current one from the first call of next.
   */
  public constructor(private readonly chunks: Generator<TChunk, void, undefined>) {}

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
    return this.throw(error);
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
class KeyIterator<TKey> extends ChunkedCollectionIterator<IChunk<TKey, unknown>, TKey> {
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
class ValueIterator<TKey, TValue> extends ChunkedCollectionIterator<IChunk<TKey, TValue>, TValue> {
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
class EntryIterator<TKey, TValue> extends ChunkedCollectionIterator<IChunk<TKey, TValue>, [TKey, TValue]> {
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

const noChunks = (function* (): Generator<never, void, undefined> {})();
keepHiddenClassesAlive(new KeyIterator(noChunks), new ValueIterator(noChunks), new EntryIterator(noChunks));

// Gives the iterators the methods of native ones, such as map and take, where the platform has them.
Object.setPrototypeOf(
  ChunkedCollectionIterator.prototype,
  <object> Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]())),
);
