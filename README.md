# Big Collections

[![Build status](https://github.com/comunica/big-collections/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/comunica/big-collections/actions/workflows/ci.yml?query=branch%3Amain)
[![Coverage Status](https://coveralls.io/repos/github/comunica/big-collections/badge.svg?branch=main)](https://coveralls.io/github/comunica/big-collections?branch=main)
[![npm version](https://badge.fury.io/js/big-collections.svg)](https://www.npmjs.com/package/big-collections)
[![Benchmarks](https://img.shields.io/badge/benchmarks-main-blue)][benchmark history]

Sets, maps, and records that hold more entries than their native JavaScript counterparts.

In V8 (Node.js, Chrome), a native `Set` or `Map` throws once it exceeds 2^24 entries,
and inserting into a plain object slows to a halt beyond about 2^23 keys.
The data structures in this package spread their entries over multiple native ones instead:

* `BigSet`: a set of values, backed by native `Set`s.
* `BigMap`: a map from keys to values, backed by native `Map`s.
* `BigRecord`: a map from string keys to values, backed by plain objects, which is faster than `BigMap` for string keys.

## Installation

```bash
$ npm install big-collections
```
or
```bash
$ yarn add big-collections
```

It ships both ES modules and CommonJS.

## Usage

```typescript
import { BigMap, BigRecord, BigSet } from 'big-collections';

const set = new BigSet<string>();
set.add('a'); // true, as 'a' was absent
set.add('a'); // false
set.has('a'); // true
set.size; // 1
set.delete('a'); // true, as 'a' was present

const map = new BigMap<number, string>();
map.set(1, 'a');
map.get(1); // 'a'
map.has(2); // false
map.getOrInsert(2, 'b'); // 'b'
[ ...map ]; // [[ 1, 'a' ], [ 2, 'b' ]]

const record = new BigRecord<number>();
record.set('a', 1);
record.get('a'); // 1
for (const [ key, value ] of record) {
  record.delete(key);
}
```

Each constructor optionally takes the number of entries after which a next chunk is started.

### Methods

The collections have the methods of their native counterparts:

* `BigSet`: `add`, `has`, `delete`, `clear`, `size`, `values`, `keys`, `entries`, `forEach`,
  `union`, `intersection`, `difference`, `symmetricDifference`, `isSubsetOf`, `isSupersetOf`, and `isDisjointFrom`.
* `BigMap` and `BigRecord`: `get`, `set`, `has`, `delete`, `clear`, `size`, `getOrInsert`, `getOrInsertComputed`,
  `keys`, `values`, `entries`, and `forEach`.

All of them are iterable.
They differ from their native counterparts in the following:

* `add` returns whether the value was absent, and `set` returns nothing, instead of the collection.
* The methods of `BigSet` that combine sets return a `BigSet`. They take any set-like object, such as a native `Set` or a `BigSet`.
* `BigRecord` has the methods of a map, as plain objects have none.
* `getOrInsert` and `getOrInsertComputed` also work in runtimes of which the native `Map` lacks them.

### Iteration order

`BigSet` and `BigMap` iterate in insertion order, like a native `Set` and `Map`.
They may be changed while iterating, with the same result as their native counterparts:
entries that are deleted before they are reached are not visited, and entries that are added are.

`BigRecord` does the same, with the exceptions of plain objects:
keys that are array indexes, such as `'12'`, can come before other keys,
and entries that are added while iterating are not necessarily visited.

### Deletions

A deleted entry may keep its room in the native collection that held it.
For example, a native `Set` in V8 that reached its 2^24 values throws on adding a value,
until more than half of its values are deleted.
So each chunk takes as many insertions as it has room for, also when entries are deleted from it,
and the collections reclaim the room of deleted entries themselves:
a chunk is removed once it is empty, and neighboring chunks that fit together in half a chunk are merged into a new one.
This bounds the number of chunks to about four times the number that the entries need,
at an amortized constant cost per deletion.

A chunk is not merged while an iteration is within it.
As an iterator that is not consumed to its end can not be told from one that is paused,
it keeps one chunk from being merged for as long as that chunk holds entries,
unless it is closed, which `for...of` does on `break`.

## Performance

While all entries fit in one chunk (2^24 entries, or 2^22 for `BigRecord`), each collection is about as fast as its native counterpart.
Beyond that, lookups and inserts check the chunks one by one, so sets and maps slow down with each chunk.
Records slow down less: in the measurements below, four chunks were even faster than one.

Mean time to insert all keys, then look up those and as many absent keys (`yarn run bench`),
with the factor relative to native and the relative margin of error:

| Keys | Collection                 | Native   | Big, one chunk   | Big, forced into four chunks | ±rme     |
|------|----------------------------|----------|------------------|------------------------------|----------|
| 1M   | `Set` / `BigSet`           | 2,095 ms | 2,208 ms (1.05×) | 4,452 ms (2.12×)             | 1.5–7.8% |
| 1M   | `Map` / `BigMap`           | 2,137 ms | 2,419 ms (1.13×) | 5,502 ms (2.57×)             | 10–14%   |
| 1M   | plain object / `BigRecord` | 3,816 ms | 3,645 ms (0.96×) | 3,393 ms (0.89×)             | 3.8–7.3% |

The last column sets the chunk size to a quarter of the keys, emulating a collection beyond the native limit.

Mean time to insert all keys, iterate over them, and then delete those and as many absent keys:

| Keys | Collection                 | Native | Big, one chunk | Big, forced into four chunks | ±rme     |
|------|----------------------------|--------|----------------|------------------------------|----------|
| 100k | `Set` / `BigSet`           | 65 ms  | 69 ms (1.07×)  | 71 ms (1.10×)                | 1.8–5.1% |
| 100k | `Map` / `BigMap`           | 80 ms  | 80 ms (1.00×)  | 83 ms (1.03×)                | 1.4–4.7% |
| 100k | plain object / `BigRecord` | 167 ms | 144 ms (0.86×) | 144 ms (0.86×)               | 3.8–10%  |

`forEach` iterates several times faster than `for...of`, as it calls the native `forEach` of each chunk.
Iterating over a `BigRecord` is as slow as iterating over the keys of a plain object,
which takes much longer per entry than iterating over a `BigMap`.

CI comments on each pull request how it changes these benchmarks compared to its base,
and charts them over [the history of `main`][benchmark history].

[benchmark history]: https://comunica.github.io/big-collections/benchmarks/

## License

This software is written by [Jitse De Smet](https://github.com/jitsedesmet) and [Ruben Taelman](https://www.rubensworks.net/).

This code is released under the [MIT license](LICENSE.txt).
