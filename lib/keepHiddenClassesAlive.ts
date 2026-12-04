// Held by the function below, so that the objects stay alive in CommonJS too, where unused module variables do not.
const liveObjects: object[] = [];

/**
 * Keep objects alive, so their hidden classes do too: V8 discards the optimized code that refers to a hidden class
 * that dies, as those of short-lived objects such as iterators do in each garbage collection between their uses.
 * @param objects One object of each hidden class to keep.
 */
export function keepHiddenClassesAlive(...objects: object[]): void {
  liveObjects.push(...objects);
}
