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
 * Make the keys of a set-like object iterable.
 * @param setLike The object to iterate over the keys of.
 * @return An iterable of which `for...of` closes the iterator of the keys when it stops early.
 */
function keysOf<TValue>(setLike: ISetLike<TValue>): Iterable<TValue> {
  return { [Symbol.iterator]: () => setLike.keys() };
}

/**
 * A set without the limit of 2^24 values of a native Set, as it spreads its values over multiple native Sets.
 */
export class BigSet<TValue> extends ChunkedCollection<TValue, TValue, Set<TValue>> implements Set<TValue> {
  /**
   * @param values The values to add through {@link add}, as a native Set does.
   * @param maxChunkSize The number of values after which a next chunk is started.
   */
  public constructor(values?: Iterable<TValue> | null, maxChunkSize?: number) {
    super(maxChunkSize);
    for (const value of values ?? []) {
      this.add(value);
    }
  }

  public get [Symbol.toStringTag](): string {
    return 'BigSet';
  }

  /**
   * Add the given value if this set does not contain it yet.
   * @param value The value to add.
   * @return This set.
   */
  public add(value: TValue): this {
    const chunk = this.getChunkFor(value);
    // A full chunk is only returned if it holds the value, which saves looking it up again.
    if (chunk.size < this.maxChunkSize) {
      chunk.add(value);
    }
    return this;
  }

  // Warning: duplicated in {@link BigMap.has} and {@link BigRecord.has} for performance reasons.
  // Duplications should stay in tune!
  public has(key: TValue): boolean {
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

  // Warning: duplicated in {@link BigMap.delete} and {@link BigRecord.delete} for performance reasons.
  // Duplications should stay in tune!
  public delete(key: TValue): boolean {
    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      if (chunk.delete(key)) {
        this.afterDelete(i, chunk.size);
        return true;
      }
    }
    return false;
  }

  /**
   * Iterate over the values in insertion order.
   * @return The iterator of {@link values}.
   */
  public [Symbol.iterator](): IteratorObject<TValue, undefined, unknown> {
    return this.values();
  }

  /**
   * Take the union with a set-like object.
   * @param other A set-like object.
   * @return A new set with the values of this set, followed by the other keys of the given object.
   */
  public union<TOther>(other: ISetLike<TOther>): BigSet<TValue | TOther> {
    const union = this.clone<TOther>();
    for (const value of keysOf(other)) {
      union.add(value);
    }
    return union;
  }

  /**
   * Take the intersection with a set-like object.
   * @param other A set-like object.
   * @return A new set with the values that are both in this set and in the given object.
   */
  public intersection<TOther>(other: ISetLike<TOther>): BigSet<TValue & TOther> {
    return new BigSet(this.iterateCommonValues(other), this.maxChunkSize);
  }

  /**
   * Take the difference with a set-like object.
   * @param other A set-like object.
   * @return A new set with the values of this set that are not in the given object.
   */
  public difference<TOther>(other: ISetLike<TOther>): BigSet<TValue> {
    const difference = this.clone();
    for (const value of this.iterateCommonValues(other)) {
      difference.delete(value);
    }
    return difference;
  }

  /**
   * Take the symmetric difference with a set-like object.
   * @param other A set-like object.
   * @return A new set with the values that are either in this set or in the given object, but not in both.
   */
  public symmetricDifference<TOther>(other: ISetLike<TOther>): BigSet<TValue | TOther> {
    const difference = this.clone<TOther>();
    for (const value of keysOf(other)) {
      if (this.has(<TValue & TOther> value)) {
        difference.delete(value);
      } else {
        difference.add(value);
      }
    }
    return difference;
  }

  /**
   * Check whether this set is a subset of a set-like object.
   * @param other A set-like object.
   * @return If all values of this set are in the given object.
   */
  public isSubsetOf<TOther>(other: ISetLike<TOther>): boolean {
    if (this.size > other.size) {
      return false;
    }
    for (const chunk of this.iterateChunks()) {
      for (const value of chunk) {
        if (!other.has(<TValue & TOther> value)) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Check whether this set is a superset of a set-like object.
   * @param other A set-like object.
   * @return If all keys of the given object are in this set.
   */
  public isSupersetOf<TOther>(other: ISetLike<TOther>): boolean {
    if (this.size < other.size) {
      return false;
    }
    for (const value of keysOf(other)) {
      if (!this.has(<TValue & TOther> value)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Check whether this set is disjoint from a set-like object.
   * @param other A set-like object.
   * @return If this set and the given object have no values in common.
   */
  public isDisjointFrom<TOther>(other: ISetLike<TOther>): boolean {
    const commonValues = this.iterateCommonValues(other);
    const isDisjoint = commonValues.next().done === true;
    // Closes the iterations over this set and the given object, which stopped at the first common value.
    commonValues.return();
    return isDisjoint;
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
    const lastChunk = this.chunks[lastIndex];
    if (lastChunk.size < this.lastChunkCapacity || lastChunk.has(key)) {
      return lastChunk;
    }
    return this.startChunk();
  }

  protected copyEntries(source: Set<TValue>, target: Set<TValue>): void {
    for (const value of source) {
      target.add(value);
    }
  }

  /**
   * Copy this set, to add values of another type to.
   * @return A new set with the values of this set.
   */
  private clone<TOther = never>(): BigSet<TValue | TOther> {
    return <BigSet<TValue | TOther>> this.copyInto(new BigSet<TValue>(undefined, this.maxChunkSize));
  }

  /**
   * Iterate over the values that are both in this set and in a set-like object.
   * @param other A set-like object.
   * @return An iterator in the order of the smaller of both, which is the one it iterates over, as native Sets do.
   */
  private* iterateCommonValues<TOther>(other: ISetLike<TOther>): Generator<TValue & TOther, void, undefined> {
    if (this.size <= other.size) {
      for (const chunk of this.iterateChunks()) {
        for (const value of chunk) {
          if (other.has(<TValue & TOther> value)) {
            yield <TValue & TOther> value;
          }
        }
      }
    } else {
      for (const value of keysOf(other)) {
        if (this.has(<TValue & TOther> value)) {
          yield <TValue & TOther> value;
        }
      }
    }
  }
}
