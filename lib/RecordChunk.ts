import type { IMapChunk } from './ChunkedMap.ts';
import { keepHiddenClassesAlive } from './keepHiddenClassesAlive.js';

/**
 * A chunk that stores its entries as properties of an object, which is faster than a native Map for string keys.
 */
export class RecordChunk<TValue> implements IMapChunk<string, TValue> {
  public size = 0;
  // Without a prototype, keys such as 'constructor' are absent until set. Read by the iterators of this chunk.
  public record = <Record<string, TValue>> Object.create(null);

  public has(key: string): boolean {
    return key in this.record;
  }

  public get(key: string): TValue | undefined {
    return this.record[key];
  }

  public set(key: string, value: TValue): void {
    if (!this.has(key)) {
      this.size++;
    }
    this.record[key] = value;
  }

  public delete(key: string): boolean {
    if (!this.has(key)) {
      return false;
    }
    delete this.record[key];
    this.size--;
    return true;
  }

  public clear(): void {
    this.record = <Record<string, TValue>> Object.create(null);
    this.size = 0;
  }

  /**
   * Iterate over the keys as a plain object does: array indexes first, and without the keys that are added meanwhile.
   * @return An iterator that skips keys that are deleted before they are reached, and ends when this chunk is cleared.
   */
  public keys(): IterableIterator<string, undefined> {
    return new RecordChunkKeyIterator(this);
  }

  public values(): IterableIterator<TValue, undefined> {
    return new RecordChunkValueIterator(this);
  }

  public entries(): IterableIterator<[string, TValue], undefined> {
    return new RecordChunkEntryIterator(this);
  }

  public forEach(callback: (value: TValue, key: string) => void): void {
    for (const key of this.keys()) {
      callback(this.record[key], key);
    }
  }
}

/**
 * Iterates over the keys of a record chunk as a for-in loop does, written by hand, as generators iterate slower.
 */
abstract class RecordChunkIterator<TValue, TItem> implements IterableIterator<TItem, undefined> {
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
    if (this.record === this.chunk.record) {
      while (this.index < this.keys.length) {
        const key = this.keys[this.index++];
        if (key in this.record) {
          return key;
        }
      }
    }
    return undefined;
  }
}

/**
 * Iterates over the keys of a record chunk.
 */
class RecordChunkKeyIterator<TValue> extends RecordChunkIterator<TValue, string> {
  public next(): IteratorResult<string, undefined> {
    const key = this.nextKey();
    return key === undefined ? { value: undefined, done: true } : { value: key, done: false };
  }
}

/**
 * Iterates over the values of a record chunk.
 */
class RecordChunkValueIterator<TValue> extends RecordChunkIterator<TValue, TValue> {
  public next(): IteratorResult<TValue, undefined> {
    const key = this.nextKey();
    return key === undefined ? { value: undefined, done: true } : { value: this.record[key], done: false };
  }
}

/**
 * Iterates over the pairs of a key and its value of a record chunk.
 */
class RecordChunkEntryIterator<TValue> extends RecordChunkIterator<TValue, [string, TValue]> {
  public next(): IteratorResult<[string, TValue], undefined> {
    const key = this.nextKey();
    return key === undefined ? { value: undefined, done: true } : { value: [ key, this.record[key] ], done: false };
  }
}

const emptyChunk = new RecordChunk<never>();
keepHiddenClassesAlive(
  new RecordChunkKeyIterator(emptyChunk),
  new RecordChunkValueIterator(emptyChunk),
  new RecordChunkEntryIterator(emptyChunk),
);
