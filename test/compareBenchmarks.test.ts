import { describe, expect, it } from 'vitest';
import type { IBenchmarkLatency, IBenchmarkReport } from '../scripts/compareBenchmarks.js';
import { getBenchmarkLatencies, renderBenchmarkComparison } from '../scripts/compareBenchmarks.js';

function createReport(latencies: Record<string, IBenchmarkLatency>): IBenchmarkReport {
  return {
    testResults: [{
      assertionResults: [
        { ancestorTitles: [ '100k keys' ], title: 'without benchmarks' },
        {
          ancestorTitles: [ '100k keys' ],
          title: 'set',
          benchmarks: [{ tasks: Object.entries(latencies).map(([ name, latency ]) => ({ name, latency })) }],
        },
      ],
    }],
  };
}

const context = { headSha: 'head', baseSha: 'base', runUrl: 'https://example.org/run' };

describe('getBenchmarkLatencies', () => {
  it('names benchmarks after their suites and test', () => {
    const latency = { mean: 1, rme: 2 };
    expect(getBenchmarkLatencies(createReport({ BigSet: latency })))
      .toEqual(new Map([[ '100k keys > set > BigSet', latency ]]));
  });
});

describe('renderBenchmarkComparison', () => {
  it('compares benchmarks on both sides, and marks those missing on either side', () => {
    const head = createReport({ BigSet: { mean: 150, rme: 2.04 }, 'new set': { mean: 1, rme: 1 }});
    const base = createReport({ BigSet: { mean: 100, rme: 3 }, 'removed set': { mean: 1, rme: 1 }});
    expect(renderBenchmarkComparison(head, base, context)).toBe(`<!-- performance-comparison -->

# Benchmark results

Mean time per iteration and its relative margin of error. A ratio below 1 means this pull request is faster.
Native collections do not depend on this repository, so their ratios show the noise between both runs.

| Benchmark | Current: head | Base: base | Ratio |
|-|-|-|-|
| \`100k keys > set > BigSet\` | \`150.0\` ms ±2.0% | \`100.0\` ms ±3.0% | \`1.50\` |
| \`100k keys > set > new set\` | \`1.0\` ms ±1.0% | missing | n/a |
| \`100k keys > set > removed set\` | missing | \`1.0\` ms ±1.0% | n/a |

Measured by [this CI run](https://example.org/run).
`);
  });
});
