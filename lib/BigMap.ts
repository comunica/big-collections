import { ChunkedKeyValueCollection } from './ChunkedKeyValueCollection.js';

/**
 * A map without the limit of 2^24 entries of a native Map, as it spreads its entries over multiple native Maps.
 */
export class BigMap<TKey, TValue> extends ChunkedKeyValueCollection<TKey, TValue, Map<TKey, TValue>> {
  protected createChunk(): Map<TKey, TValue> {
    return new Map();
  }
}
