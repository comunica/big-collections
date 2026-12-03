import { describe, expect, it } from 'vitest';
import { BigRecord } from '../lib/BigRecord.js';

describe('BigRecord', () => {
  it('does not inherit keys from the object prototype', () => {
    const record = new BigRecord<number>();
    expect(record.has('constructor')).toBe(false);
    expect(record.get('toString')).toBeUndefined();
    expect(record.delete('constructor')).toBe(false);
    record.set('__proto__', 1);
    expect(record.get('__proto__')).toBe(1);
    expect(record.size).toBe(1);
    expect([ ...record ]).toEqual([[ '__proto__', 1 ]]);
    expect(record.delete('__proto__')).toBe(true);
    expect(record.size).toBe(0);
  });

  it('iterates over keys that are array indexes first within each chunk', () => {
    const record = new BigRecord<number>(undefined, 4);
    for (const [ index, key ] of [ 'b', '2', 'a', '1', 'c', '0' ].entries()) {
      record.set(key, index);
    }
    expect([ ...record.keys() ]).toEqual([ '1', '2', 'b', 'a', '0', 'c' ]);
  });
});
