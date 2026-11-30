import { describe, expect, it } from 'vitest';
import { BigRecord } from '../lib/BigRecord.js';

describe('BigRecord', () => {
  it('does not inherit keys from the object prototype', () => {
    const record = new BigRecord<number>();
    expect(record.has('constructor')).toBe(false);
    expect(record.get('toString')).toBeUndefined();
    record.set('__proto__', 1);
    expect(record.get('__proto__')).toBe(1);
    expect(record.size).toBe(1);
  });
});
