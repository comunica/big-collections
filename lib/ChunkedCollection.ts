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
  // Counts down
  protected lastChunkCapacity: number;
  // Neighboring chunks are merged when they fit in half a chunk, which leaves room and amortizes the copying. 'static'
  private readonly maxMergedSize: number;
  // The number of ongoing iterations within each chunk, which keep the chunk from being merged.
  private readonly pinCounts = new Map<TChunk, number>();
  // For each removed chunk that iterations were within, the chunk at which these continue.
  // Removal is safe where merging isn't -- a `.clear()` or `.remove()` causing empty would still drop the chunk
  // NOTE: WeakMap for memory management!
  private readonly successors = new WeakMap<TChunk, TChunk>();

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
      this.movePins(chunk, emptyChunk);
    }
    this.replaceChunks(0, this.chunks.length, emptyChunk);
  }

  /**
   * Iterate over the keys in insertion order.
   * @return An iterator that visits entries that are added while iterating, and not those that are deleted.
   */
  public* keys(): Generator<TKey, undefined, unknown> {
    for (const chunk of this.iterateChunks()) {
      yield* chunk.keys();
    }
  }

  /**
   * Iterate over the values in insertion order of their keys.
   * @return An iterator that visits entries that are added while iterating, and not those that are deleted.
   */
  public* values(): Generator<TValue, undefined, unknown> {
    for (const chunk of this.iterateChunks()) {
      yield* chunk.values();
    }
  }

  /**
   * Iterate over the pairs of a key and its value in insertion order.
   * @return An iterator that visits entries that are added while iterating, and not those that are deleted.
   */
  public* entries(): Generator<[TKey, TValue], undefined, unknown> {
    for (const chunk of this.iterateChunks()) {
      yield* chunk.entries();
    }
  }

  /**
   * Call a function for each entry in insertion order, which is faster than iterating over native chunks.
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
    this.pin(chunk);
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
      this.unpin(chunk);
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
      this.movePins(chunks[index], chunks[index + 1]);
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
    if (chunk.size + nextChunk.size > this.maxMergedSize ||
      this.pinCounts.has(chunk) || this.pinCounts.has(nextChunk)) {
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
   * Keep a chunk from being merged, as iterations are within it.
   * @param chunk The chunk to pin.
   * @param count The number of iterations to pin it for.
   */
  private pin(chunk: TChunk, count = 1): void {
    this.pinCounts.set(chunk, (this.pinCounts.get(chunk) ?? 0) + count);
  }

  /**
   * Release the pin of an iteration, and reclaim the room of its chunk if no iteration is within it anymore.
   * @param pinnedChunk The chunk that the iteration pinned, which may have been removed since.
   */
  private unpin(pinnedChunk: TChunk): void {
    const chunk = this.followSuccessors(pinnedChunk);
    const pinCount = this.pinCounts.get(chunk)! - 1;
    if (pinCount > 0) {
      this.pinCounts.set(chunk, pinCount);
    } else {
      this.pinCounts.delete(chunk);
      this.removeOrMergeChunk(this.chunks.indexOf(chunk));
    }
  }

  /**
   * Move the pin of an iteration that finished a chunk to the chunk that follows it.
   * @param chunk The chunk that the iteration pinned.
   * @return The chunk to continue at, or undefined if the iteration reached the end.
   */
  private movePinToNextChunk(chunk: TChunk): TChunk | undefined {
    const successor = this.followSuccessors(chunk);
    if (successor !== chunk) {
      // The chunk was removed, which moved its pins.
      return successor;
    }
    const nextChunk = <TChunk | undefined> this.chunks[this.chunks.indexOf(chunk) + 1];
    if (nextChunk) {
      this.pin(nextChunk);
      this.unpin(chunk);
    }
    return nextChunk;
  }

  /**
   * Let the iterations within a chunk that is removed continue at another chunk.
   * @param removedChunk The chunk that is removed, which will not hold keys anymore.
   * @param successor The chunk that follows it.
   */
  private movePins(removedChunk: TChunk, successor: TChunk): void {
    const pinCount = this.pinCounts.get(removedChunk);
    if (pinCount) {
      this.pinCounts.delete(removedChunk);
      this.pin(successor, pinCount);
      this.successors.set(removedChunk, successor);
    }
  }

  /**
   * Find the chunk that holds the pins of a chunk.
   * @param chunk A chunk that iterations are or were within.
   * @return The chunk itself, or if it was removed, the chunk at which its iterations continue.
   */
  private followSuccessors(chunk: TChunk): TChunk {
    let holder = chunk;
    for (let successor = this.successors.get(holder); successor; successor = this.successors.get(holder)) {
      holder = successor;
    }
    if (holder !== chunk) {
      // Shortens the chain, which grows with every chunk that is removed while an iteration is paused.
      this.successors.set(chunk, holder);
    }
    return holder;
  }
}
