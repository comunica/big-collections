import type { IMapChunk } from './BigMap';
import { BigMap } from './BigMap';

/**
 * The number of keys after which a next object is started, as V8 slows down inserting beyond about 2^23 keys.
 */
const MAX_RECORD_CHUNK_SIZE = 2 ** 22;

/**
 * A chunk that stores its entries as properties of an object, which is faster than a native Map for string keys.
 */
class RecordChunk<TValue> implements IMapChunk<string, TValue> {
  public size = 0;
  // Without a prototype, keys such as 'constructor' are absent until set.
  private readonly entries = <Record<string, TValue | undefined>> Object.create(null);

  public has(key: string): boolean {
    return this.entries[key] !== undefined;
  }

  public get(key: string): TValue | undefined {
    return this.entries[key];
  }

  public set(key: string, value: TValue): void {
    if (this.entries[key] === undefined) {
      this.size++;
    }
    this.entries[key] = value;
  }
}

/**
 * A map from strings to values without the size limits of a plain object,
 * as it spreads its entries over multiple objects.
 * Values may not be undefined, as undefined marks absent keys.
 */
export class BigRecord<TValue> extends BigMap<string, TValue> {
  /**
   * @param maxChunkSize The number of entries after which a next object is started.
   */
  public constructor(maxChunkSize = MAX_RECORD_CHUNK_SIZE) {
    super(maxChunkSize);
  }

  protected override createChunk(): IMapChunk<string, TValue> {
    return new RecordChunk();
  }
}
