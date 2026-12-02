import { describe, expect, it } from 'vitest';
import { createBenchmarkHistoryEntries } from '../scripts/trackBenchmarks.js';
import { createBenchmarkReport } from './createBenchmarkReport.js';

describe('createBenchmarkHistoryEntries', () => {
  it('records the fastest run of each benchmark, and its average relative to the native benchmark', () => {
    const reports = [
      createBenchmarkReport({ 'native Set': 20, BigSet: 60 }, 'native Set'),
      createBenchmarkReport({ 'native Set': 10, BigSet: 50 / 3 }, 'native Set'),
    ];
    expect(createBenchmarkHistoryEntries(reports)).toEqual([
      { name: '1k keys > set > native Set', unit: 'ms', value: 10, range: '±1.0%' },
      { name: '1k keys > set > BigSet', unit: 'ms', value: 16.667, range: '±1.0%' },
      { name: '1k keys > set > BigSet relative to native', unit: '× native', value: 2.333 },
    ]);
  });

  it('records no time relative to native for tests without a native benchmark', () => {
    expect(createBenchmarkHistoryEntries([ createBenchmarkReport({ BigSet: 1 }) ])).toEqual([
      { name: '1k keys > set > BigSet', unit: 'ms', value: 1, range: '±1.0%' },
    ]);
  });
});
