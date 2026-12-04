import type { IMapChunk } from './ChunkedMap.js';
import { keepHiddenClassesAlive } from './keepHiddenClassesAlive.js';
import { RecordChunkEntryIterator, RecordChunkKeyIterator, RecordChunkValueIterator } from './RecordChunkIterator.js';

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
  public keys(): IterableIterator<string> {
    return new RecordChunkKeyIterator(this);
  }

  public values(): IterableIterator<TValue> {
    return new RecordChunkValueIterator(this);
  }

  public entries(): IterableIterator<[string, TValue]> {
    return new RecordChunkEntryIterator(this);
  }

  public forEach(callback: (value: TValue, key: string) => void): void {
    for (const key of this.keys()) {
      callback(this.record[key], key);
    }
  }
}

const emptyChunk = new RecordChunk<never>();
keepHiddenClassesAlive(
  new RecordChunkKeyIterator(emptyChunk),
  new RecordChunkValueIterator(emptyChunk),
  new RecordChunkEntryIterator(emptyChunk),
);
