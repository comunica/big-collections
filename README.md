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
set.add('a').add('b');
set.add('a'); // No effect, as 'a' is present
set.has('a'); // true
set.size; // 2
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
for (const key of record.keys()) {
  record.delete(key);
}
```

Like their native counterparts, the constructors take initial entries,
and optionally the number of entries after which a next chunk is started:

```typescript
const set = new BigSet([ 'a', 'b' ], 2 ** 20);
const map = new BigMap([[ 1, 'a' ]], 2 ** 20);
```

### Methods

The collections have the methods of their native counterparts:

* `BigSet`: `add`, `has`, `delete`, `clear`, `size`, `values`, `keys`, `entries`, `forEach`,
  `union`, `intersection`, `difference`, `symmetricDifference`, `isSubsetOf`, `isSupersetOf`, and `isDisjointFrom`.
* `BigMap` and `BigRecord`: `get`, `set`, `has`, `delete`, `clear`, `size`, `getOrInsert`, `getOrInsertComputed`,
  `keys`, `values`, `entries`, and `forEach`.

All of them are iterable, and their types implement `Set` or `Map`, so they can be passed where those are expected.
They differ from their native counterparts as follows:

* `instanceof Set` and `instanceof Map` are false.
* The methods that combine a `BigSet` with a set-like object, such as a native `Set`, return a `BigSet`.
* `BigRecord` has the methods of a map, as plain objects have none.

### Iteration

`BigSet` and `BigMap` iterate in insertion order and may be changed while iterating, like their native counterparts:
entries that are deleted before they are reached are not visited, and entries that are added are.
`BigRecord` does the same, except that, as in plain objects, keys that are array indexes such as `'12'`
can come before other keys, and entries that are added while iterating are not necessarily visited.

### Deletions

Deleting entries reclaims their room: empty chunks are removed and sparse neighboring chunks are merged,
at an amortized constant cost per deletion.
An iterator that is neither consumed to its end nor closed, which `for...of` does on `break`,
keeps one chunk from being merged.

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
| 100k | `Set` / `BigSet`           | 63 ms  | 64 ms (1.01×)  | 67 ms (1.06×)                | 2.9–4.3% |
| 100k | `Map` / `BigMap`           | 82 ms  | 77 ms (0.94×)  | 77 ms (0.94×)                | 3.5–8.8% |
| 100k | plain object / `BigRecord` | 182 ms | 152 ms (0.84×) | 157 ms (0.86×)               | 2.3–5.9% |

On a `BigSet` and a `BigMap`, `forEach` iterates several times faster than `for...of`,
as it calls the native `forEach` of each chunk.
Iterating over a `BigRecord` is as slow as iterating over the keys of a plain object:
it takes much longer per entry than iterating over a `BigMap`, and lists all keys of a chunk before visiting its first.

CI comments on each pull request how it changes these benchmarks, and others of iteration alone, compared to its base,
with the slowest run next to the fastest to reveal slow modes that only some processes hit.
It charts them over [the history of `main`][benchmark history].

[benchmark history]: https://comunica.github.io/big-collections/benchmarks/

## License

This software is written by [Jitse De Smet](https://github.com/jitsedesmet) and [Ruben Taelman](https://www.rubensworks.net/).

This code is released under the [MIT license](LICENSE.txt).
