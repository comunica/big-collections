import type { IChunk } from './ChunkedCollection.js';
import { ChunkedCollection } from './ChunkedCollection.js';

/**
 * A chunk of a chunked map, such as a native Map.
 */
export interface IMapChunk<TKey, TValue> extends IChunk<TKey, TValue> {
  get: (key: TKey) => TValue | undefined;
  set: (key: TKey, value: TValue) => void;
}

/**
 * A map that spreads its entries over chunks, with the methods of a native Map.
 */
export abstract class ChunkedMap<
  TKey,
  TValue,
  TChunk extends IMapChunk<TKey, TValue>,
> extends ChunkedCollection<TKey, TValue, TChunk> {
  /**
   * @param entries The pairs of a key and its value to set through {@link set}, as a native Map does.
   * @param maxChunkSize The number of entries after which a next chunk is started.
   */
  public constructor(entries?: Iterable<readonly [TKey, TValue]> | null, maxChunkSize?: number) {
    super(maxChunkSize);
    for (const [ key, value ] of entries ?? []) {
      this.set(key, value);
    }
  }

  /**
   * Get the value of the given key, after setting it to the result of the given function if the key is absent.
   * @param key The key to look up.
   * @param callback The function that is called with the key if it is absent, to compute its value.
   * @return The value of the key.
   */
  public getOrInsertComputed(key: TKey, callback: (key: TKey) => TValue): TValue {
    const current = this.get(key);
    if (current !== undefined || this.has(key)) {
      return <TValue> current;
    }
    // The chunk is only determined afterwards, as the function may change this map.
    const value = callback(key);
    this.set(key, value);
    return value;
  }

  /**
   * Iterate over the pairs of a key and its value in insertion order.
   * @return The iterator of {@link entries}.
   */
  public [Symbol.iterator](): IteratorObject<[TKey, TValue], undefined, unknown> {
    return this.entries();
  }

  /**
   * Get the value of the given key.
   * @param key The key to look up.
   * @return The value, or undefined if the key is absent.
   */
  public abstract get(key: TKey): TValue | undefined;

  /**
   * Set the value of the given key, replacing its current value if present.
   * @param key The key to set.
   * @param value The value to set.
   * @return This map.
   */
  public abstract set(key: TKey, value: TValue): this;

  /**
   * Get the value of the given key, after setting it to the given value if the key is absent.
   * @param key The key to look up.
   * @param value The value to set if the key is absent.
   * @return The value of the key.
   */
  public abstract getOrInsert(key: TKey, value: TValue): TValue;

  protected copyEntries(source: TChunk, target: TChunk): void {
    for (const [ key, value ] of source.entries()) {
      target.set(key, value);
    }
  }
}
