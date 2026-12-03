// The number of ongoing iterations within each chunk of any collection, which keep the chunk from being merged.
// Shared and weak, so collections take no memory for iterations until they are iterated.
const pinCounts = new WeakMap<object, number>();
// For each removed chunk that iterations were within, the chunk at which these continue.
const successors = new WeakMap<object, object>();

/**
 * @param chunk A chunk.
 * @return If iterations are within the chunk, which keeps it from being merged.
 */
export function isPinned(chunk: object): boolean {
  return pinCounts.has(chunk);
}

/**
 * Keep a chunk from being merged, as iterations are within it.
 * @param chunk The chunk to pin.
 * @param count The number of iterations to pin it for.
 */
export function pin(chunk: object, count = 1): void {
  pinCounts.set(chunk, (pinCounts.get(chunk) ?? 0) + count);
}

/**
 * Release the pin of an iteration.
 * @param pinnedChunk The chunk that the iteration pinned, which may have been removed since.
 * @return The chunk that held the pin if no iteration is within it anymore, or else undefined.
 */
export function unpin<TChunk extends object>(pinnedChunk: TChunk): TChunk | undefined {
  const chunk = followSuccessors(pinnedChunk);
  const pinCount = pinCounts.get(chunk)! - 1;
  if (pinCount > 0) {
    pinCounts.set(chunk, pinCount);
    return undefined;
  }
  pinCounts.delete(chunk);
  return chunk;
}

/**
 * Let the iterations within a chunk that is removed continue at another chunk.
 * @param removedChunk The chunk that is removed, which will not hold keys anymore.
 * @param successor The chunk that follows it.
 */
export function movePins(removedChunk: object, successor: object): void {
  const pinCount = pinCounts.get(removedChunk);
  if (pinCount) {
    pinCounts.delete(removedChunk);
    pin(successor, pinCount);
    successors.set(removedChunk, successor);
  }
}

/**
 * Find the chunk that holds the pins of a chunk.
 * @param chunk A chunk that iterations are or were within.
 * @return The chunk itself, or if it was removed, the chunk at which its iterations continue.
 */
export function followSuccessors<TChunk extends object>(chunk: TChunk): TChunk {
  let holder = chunk;
  for (let successor = successors.get(holder); successor; successor = successors.get(holder)) {
    holder = <TChunk> successor;
  }
  if (holder !== chunk) {
    // Shortens the chain, which grows with every chunk that is removed while an iteration is paused.
    successors.set(chunk, holder);
  }
  return holder;
}
