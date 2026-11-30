# Large Data Structures

[![Build status](https://github.com/comunica/large-datastructures/workflows/CI/badge.svg)](https://github.com/comunica/large-datastructures/actions?query=workflow%3ACI)
[![Coverage Status](https://coveralls.io/repos/github/comunica/large-datastructures/badge.svg?branch=main)](https://coveralls.io/github/comunica/large-datastructures?branch=main)
[![npm version](https://badge.fury.io/js/large-datastructures.svg)](https://www.npmjs.com/package/large-datastructures)

Sets, maps, and records that hold more entries than their native JavaScript counterparts.

In V8 (Node.js, Chrome), a native `Set` or `Map` throws once it exceeds 2^24 entries,
and inserting into a plain object slows to a halt beyond about 2^23 keys.
The data structures in this package spread their entries over multiple native ones instead:

* `BigSet`: a set of values, backed by native `Set`s.
* `BigMap`: a map from keys to values, backed by native `Map`s.
* `BigRecord`: a map from string keys to values, backed by plain objects, which is faster than `BigMap` for string keys.

## Installation

```bash
$ npm install large-datastructures
```
or
```bash
$ yarn add large-datastructures
```

## Usage

```typescript
import { BigMap, BigRecord, BigSet } from 'large-datastructures';

const set = new BigSet<string>();
set.add('a'); // true, as 'a' was absent
set.add('a'); // false
set.has('a'); // true
set.size; // 1

const map = new BigMap<number, string>();
map.set(1, 'a');
map.get(1); // 'a'
map.has(2); // false

const record = new BigRecord<number>();
record.set('a', 1);
record.get('a'); // 1
```

Values of a `BigMap` or `BigRecord` may not be `undefined`, as `undefined` marks absent keys.

Each constructor optionally takes the number of entries after which a next chunk is started.

## License

This software is written by [Jitse De Smet](https://github.com/jitsedesmet) and [Ruben Taelman](https://www.rubensworks.net/).

This code is released under the [MIT license](http://opensource.org/licenses/MIT).
