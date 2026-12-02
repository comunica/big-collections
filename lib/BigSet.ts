import { ChunkedCollection } from './ChunkedCollection.js';

/**
 * An object that can be used as a set, such as a native Set or Map, or a {@link BigSet}.
 */
export interface ISetLike<TValue> {
  readonly size: number;
  has: (value: TValue) => boolean;
  keys: () => Iterator<TValue>;
}

/**
 * Iterate over the keys of a set-like object, of which the iterator is closed if not all keys are consumed.
 * @param setLike The object to iterate over the keys of.
 */
function* iterateKeys<TValue>(setLike: ISetLike<TValue>): Generator<TValue, void, undefined> {
  const keys = setLike.keys();
  let item = keys.next();
  try {
    while (!item.done) {
      yield item.value;
      item = keys.next();
    }
  } finally {
    if (!item.done) {
      keys.return?.();
    }
  }
}

/**
 * A set without the limit of 2^24 values of a native Set, as it spreads its values over multiple native Sets.
 * It has the methods of a native Set, and iterates over its values in insertion order as well.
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

  // Warning: duplicated in {@link BigMap.delete} and {@link BigRecord.delete} for performance reasons.
  // Duplications should stay in tune!
  public delete(key: TValue): boolean {
    const lastIndex = this.chunks.length - 1;
    for (let i = 0; i <= lastIndex; i++) {
      const chunk = this.chunks[i];
      if (chunk.delete(key)) {
        if (i === lastIndex) {
          // The deleted key may keep its room in the chunk.
          this.lastCapacity--;
        }
        if (lastIndex > 0 && chunk.size <= this.mergeSize) {
          this.compact(i);
        }
        return true;
      }
    }
    return false;
  }

  /**
   * Iterate over the values in insertion order.
   */
  public* values(): Generator<TValue, void, undefined> {
    for (const chunk of this.iterateChunks()) {
      yield* chunk;
    }
  }

  /**
   * Iterate over the values in insertion order, which are the keys of a set.
   */
  public keys(): Generator<TValue, void, undefined> {
    return this.values();
  }

  /**
   * Iterate over the values in insertion order, each as a pair of twice the value.
   */
  public* entries(): Generator<[TValue, TValue], void, undefined> {
    for (const chunk of this.iterateChunks()) {
      yield* chunk.entries();
    }
  }

  public [Symbol.iterator](): Generator<TValue, void, undefined> {
    return this.values();
  }

  /**
   * Call the given function for each value in insertion order.
   * @param callback The function to call with the value, the value again, and this set.
   * @param thisArg The value of this within the function.
   */
  public forEach(callback: (value: TValue, key: TValue, set: this) => void, thisArg?: unknown): void {
    for (const chunk of this.iterateChunks()) {
      // eslint-disable-next-line unicorn/no-array-for-each -- This is a Set, which iterates faster this way.
      chunk.forEach((value) => {
        callback.call(thisArg, value, value, this);
      });
    }
  }

  /**
   * @param other A set-like object.
   * @return A new set with the values of this set, followed by the other keys of the given object.
   */
  public union<TOther>(other: ISetLike<TOther>): BigSet<TValue | TOther> {
    const union = this.clone<TValue | TOther>();
    for (const value of iterateKeys(other)) {
      union.add(value);
    }
    return union;
  }

  /**
   * @param other A set-like object.
   * @return A new set with the values that are both in this set and in the given object.
   */
  public intersection<TOther>(other: ISetLike<TOther>): BigSet<TValue & TOther> {
    const intersection = new BigSet<TValue & TOther>(this.maxChunkSize);
    // Iterates over the smaller one, as native Sets do.
    if (this.size <= other.size) {
      for (const value of this) {
        if (other.has(<TValue & TOther> value)) {
          intersection.add(<TValue & TOther> value);
        }
      }
    } else {
      for (const value of iterateKeys(other)) {
        if (this.has(<TValue & TOther> value)) {
          intersection.add(<TValue & TOther> value);
        }
      }
    }
    return intersection;
  }

  /**
   * @param other A set-like object.
   * @return A new set with the values of this set that are not in the given object.
   */
  public difference<TOther>(other: ISetLike<TOther>): BigSet<TValue> {
    if (this.size <= other.size) {
      const difference = new BigSet<TValue>(this.maxChunkSize);
      for (const value of this) {
        if (!other.has(<TValue & TOther> value)) {
          difference.add(value);
        }
      }
      return difference;
    }
    const difference = this.clone<TValue>();
    for (const value of iterateKeys(other)) {
      difference.delete(<TValue & TOther> value);
    }
    return difference;
  }

  /**
   * @param other A set-like object.
   * @return A new set with the values that are either in this set or in the given object, but not in both.
   */
  public symmetricDifference<TOther>(other: ISetLike<TOther>): BigSet<TValue | TOther> {
    const difference = this.clone<TValue | TOther>();
    for (const value of iterateKeys(other)) {
      if (this.has(<TValue & TOther> value)) {
        difference.delete(value);
      } else {
        difference.add(value);
      }
    }
    return difference;
  }

  /**
   * @param other A set-like object.
   * @return If all values of this set are in the given object.
   */
  public isSubsetOf<TOther>(other: ISetLike<TOther>): boolean {
    if (this.size > other.size) {
      return false;
    }
    for (const value of this) {
      if (!other.has(<TValue & TOther> value)) {
        return false;
      }
    }
    return true;
  }

  /**
   * @param other A set-like object.
   * @return If all keys of the given object are in this set.
   */
  public isSupersetOf<TOther>(other: ISetLike<TOther>): boolean {
    if (this.size < other.size) {
      return false;
    }
    for (const value of iterateKeys(other)) {
      if (!this.has(<TValue & TOther> value)) {
        return false;
      }
    }
    return true;
  }

  /**
   * @param other A set-like object.
   * @return If this set and the given object have no values in common.
   */
  public isDisjointFrom<TOther>(other: ISetLike<TOther>): boolean {
    if (this.size <= other.size) {
      for (const value of this) {
        if (other.has(<TValue & TOther> value)) {
          return false;
        }
      }
    } else {
      for (const value of iterateKeys(other)) {
        if (this.has(<TValue & TOther> value)) {
          return false;
        }
      }
    }
    return true;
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
    if (last.size < this.lastCapacity || last.has(key)) {
      return last;
    }
    return this.startChunk();
  }

  protected copyChunk(source: Set<TValue>, target: Set<TValue>): void {
    for (const value of source) {
      target.add(value);
    }
  }

  private clone<TCloned>(): BigSet<TValue | TCloned> {
    const clone = new BigSet<TValue | TCloned>(this.maxChunkSize);
    for (const value of this) {
      clone.add(value);
    }
    return clone;
  }
}
