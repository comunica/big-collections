/**
 * The maximum number of entries of a native Map or Set in V8.
 */
export const MAX_NATIVE_COLLECTION_SIZE = 2 ** 24;

/**
 * A chunk of a chunked collection, such as a native Map or Set.
 */
export interface IChunk<TKey> {
  readonly size: number;
  has: (key: TKey) => boolean;
  delete: (key: TKey) => boolean;
  clear: () => void;
}

/**
 * A collection that spreads its keys over chunks, to hold more keys than a single chunk can.
 *
 * Only the last chunk takes new keys, so the chunks hold the keys in insertion order.
 * A deleted key may keep its room in its chunk: a native Map or Set that reached its maximum size in V8 throws
 * on a next key until more than half of its keys are deleted. So a chunk takes as many insertions as its maximum size,
 * whichever keys are deleted from it. Room of deleted keys is reclaimed by removing empty chunks,
 * and by merging neighboring chunks that became sparse into a new chunk.
 *
 * Methods on the hot path are implemented by each subclass rather than shared here,
 * as shared methods see several chunk types, which V8 optimizes worse.
 */
export abstract class ChunkedCollection<TKey, TChunk extends IChunk<TKey>> {
  // The first chunk is kept apart, so collections with a single chunk are looked up without iterating.
  protected first: TChunk;
  // All chunks in insertion order, of which only the last one takes new keys.
  protected readonly chunks: TChunk[];
  // The size up to which the last chunk takes new keys: the maximum chunk size minus the keys deleted from it.
  protected lastCapacity: number;
  // The number of keys up to which two neighboring chunks are merged, which is half of a chunk,
  // so the merged chunk has room left and merging takes amortized constant time per deletion.
  protected readonly mergeSize: number;
  // The number of ongoing iterations within each chunk, which keep the chunk from being merged.
  private pins: WeakMap<TChunk, number> | undefined;
  // For each removed chunk that iterations were within, the chunk at which these continue.
  private successors: WeakMap<TChunk, TChunk> | undefined;

  /**
   * @param maxChunkSize The number of keys after which a next chunk is started.
   */
  public constructor(protected readonly maxChunkSize = MAX_NATIVE_COLLECTION_SIZE) {
    if (!Number.isInteger(maxChunkSize) || maxChunkSize < 1) {
      throw new RangeError(`The maximum chunk size must be a positive integer, got ${maxChunkSize}`);
    }
    this.first = this.createChunk();
    this.chunks = [ this.first ];
    this.lastCapacity = maxChunkSize;
    this.mergeSize = Math.floor(maxChunkSize / 2);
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
   * Remove all keys from this collection.
   */
  public clear(): void {
    const chunk = this.createChunk();
    for (const cleared of this.chunks) {
      // Ends the ongoing iterations within the chunk, which continue at keys that are added from now on.
      cleared.clear();
      this.forwardIterations(cleared, chunk);
    }
    this.chunks.length = 0;
    this.chunks.push(chunk);
    this.first = chunk;
    this.lastCapacity = this.maxChunkSize;
  }

  /**
   * Check whether this collection contains the given key.
   * @param key The key to look up.
   * @return If the key is present.
   */
  public abstract has(key: TKey): boolean;

  /**
   * Remove the given key from this collection.
   * @param key The key to remove.
   * @return If the key was present and has been removed.
   */
  public abstract delete(key: TKey): boolean;

  /**
   * Create an empty chunk. This is called from the constructor, so it may not depend on fields of subclasses.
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
  protected abstract copyChunk(source: TChunk, target: TChunk): void;

  /**
   * Start a chunk for new keys, as the last chunk takes no more.
   * @return The chunk to put new keys in.
   */
  protected startChunk(): TChunk {
    this.chunks.push(this.createChunk());
    this.lastCapacity = this.maxChunkSize;
    // Reclaims the room of the keys deleted from the chunk that was last, if those were many.
    this.compact(this.chunks.length - 2);
    return this.chunks.at(-1)!;
  }

  /**
   * Remove the chunk at the given index if it is empty, or else merge it with a neighbor if they are sparse.
   * To be called when the chunk lost keys, got another neighbor, or is no longer iterated.
   * @param index The index of a chunk.
   */
  protected compact(index: number): void {
    const { chunks } = this;
    if (index < chunks.length - 1 && chunks[index].size === 0) {
      // The last chunk is kept while empty, as it takes the next keys.
      this.forwardIterations(chunks[index], chunks[index + 1]);
      chunks.splice(index, 1);
      this.first = chunks[0];
      // Its neighbors need no check: they can only be sparse together if one of them is iterated,
      // or they would have been merged with the removed chunk when that held its last key.
    } else if (this.merge(index - 1)) {
      this.compact(index - 1);
    } else if (this.merge(index)) {
      this.compact(index);
    }
  }

  /**
   * Iterate over the chunks in order, so that changes to this collection while iterating are handled as native
   * collections do: each entry is visited once, unless it is deleted before it is visited.
   * The chunk that the iteration is at is pinned: it is not merged, so the position within it stays valid.
   * Chunks before and after it may change, as that does not change which entries follow the position.
   */
  protected* iterateChunks(): Generator<TChunk, void, undefined> {
    let chunk = this.first;
    this.pin(chunk);
    try {
      while (true) {
        yield chunk;
        const next = this.getNextPinned(chunk);
        if (!next) {
          return;
        }
        chunk = next;
      }
    } finally {
      // Also runs when the consumer stops iterating early.
      this.unpin(chunk);
    }
  }

  /**
   * Merge the chunk at the given index and the next one into a new chunk, if they are sparse and not iterated.
   * @param index The index of the first chunk to merge.
   * @return If the chunks have been merged.
   */
  private merge(index: number): boolean {
    const { chunks, pins } = this;
    if (index < 0 || index >= chunks.length - 1) {
      return false;
    }
    const left = chunks[index];
    const right = chunks[index + 1];
    if (left.size + right.size > this.mergeSize || (pins && (pins.has(left) || pins.has(right)))) {
      return false;
    }
    // Chunks are not merged in place, as the room of the keys deleted from them can not be relied on.
    const merged = this.createChunk();
    this.copyChunk(left, merged);
    this.copyChunk(right, merged);
    chunks.splice(index, 2, merged);
    this.first = chunks[0];
    if (index === chunks.length - 1) {
      this.lastCapacity = this.maxChunkSize;
    }
    return true;
  }

  private pin(chunk: TChunk): void {
    this.pins ??= new WeakMap();
    this.pins.set(chunk, (this.pins.get(chunk) ?? 0) + 1);
  }

  private unpin(pinned: TChunk): void {
    // If the chunk was removed, its pins were moved to the chunk that iterations continue at.
    const chunk = this.resolve(pinned);
    const pins = this.pins!;
    const count = pins.get(chunk)! - 1;
    if (count > 0) {
      pins.set(chunk, count);
    } else {
      pins.delete(chunk);
      // The chunk may be sparse, as it could not be merged while pinned.
      this.compact(this.chunks.indexOf(chunk));
    }
  }

  /**
   * Move the pin of an iteration that finished the given chunk to the chunk that follows it.
   * @param chunk The chunk that the iteration has pinned.
   * @return The chunk to continue at, or undefined if the iteration reached the end.
   */
  private getNextPinned(chunk: TChunk): TChunk | undefined {
    if (this.successors?.has(chunk)) {
      // The chunk was removed, which moved its pins.
      return this.resolve(chunk);
    }
    const next = <TChunk | undefined> this.chunks[this.chunks.indexOf(chunk) + 1];
    if (next) {
      this.pin(next);
      this.unpin(chunk);
    }
    return next;
  }

  /**
   * Let the iterations within a chunk that is removed continue at another chunk.
   * @param removed The chunk that is removed, which will not hold keys anymore.
   * @param successor The chunk that follows it.
   */
  private forwardIterations(removed: TChunk, successor: TChunk): void {
    const pins = this.pins?.get(removed);
    if (pins) {
      this.pins!.delete(removed);
      this.pins!.set(successor, (this.pins!.get(successor) ?? 0) + pins);
      this.successors ??= new WeakMap();
      this.successors.set(removed, successor);
    }
  }

  /**
   * @param chunk A chunk that iterations are or were within.
   * @return The chunk itself, or if it was removed, the chunk that its iterations continue at.
   */
  private resolve(chunk: TChunk): TChunk {
    let resolved = chunk;
    for (let next = this.successors?.get(resolved); next; next = this.successors!.get(resolved)) {
      resolved = next;
    }
    return resolved;
  }
}
