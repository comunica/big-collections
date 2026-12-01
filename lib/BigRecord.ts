import type { IKeyValueChunk } from './ChunkedKeyValueCollection.js';
import { ChunkedKeyValueCollection } from './ChunkedKeyValueCollection.js';

/**
 * The number of keys after which a next object is started, as V8 slows down inserting beyond about 2^23 keys.
 */
export const MAX_RECORD_CHUNK_SIZE = 2 ** 22;

/**
 * A chunk that stores its entries as properties of an object, which is faster than a native Map for string keys.
 */
class RecordChunk<TValue> implements IKeyValueChunk<string, TValue> {
  public size = 0;
  // Without a prototype, keys such as 'constructor' are absent until set.
  private readonly entries = <Record<string, TValue>> Object.create(null);

  public has(key: string): boolean {
    return key in this.entries;
  }

  public get(key: string): TValue | undefined {
    return this.entries[key];
  }

  public set(key: string, value: TValue): void {
    if (!this.has(key)) {
      this.size++;
    }
    this.entries[key] = value;
  }
}

/**
 * A map from strings to values without the size limits of a plain object,
 * as it spreads its entries over multiple objects.
 */
export class BigRecord<TValue> extends ChunkedKeyValueCollection<string, TValue, RecordChunk<TValue>> {
  /**
   * @param maxChunkSize The number of entries after which a next object is started.
   */
  public constructor(maxChunkSize = MAX_RECORD_CHUNK_SIZE) {
    super(maxChunkSize);
  }

  protected createChunk(): RecordChunk<TValue> {
    return new RecordChunk();
  }
}
