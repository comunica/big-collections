import type { TestBenchmarkTask } from 'vitest';
import { describe, expect, it } from 'vitest';
import type { IBenchmarkReport } from '../scripts/compareBenchmarks.js';
import { renderBenchmarkComparison } from '../scripts/compareBenchmarks.js';

function createReport(means: Record<string, number>, referenceBenchmark?: string): IBenchmarkReport {
  return {
    testResults: [{
      assertionResults: [{
        meta: { referenceBenchmark },
        benchmarks: [{
          name: '1k keys > set',
          tasks: Object.entries(means).map(([ name, mean ]) => <TestBenchmarkTask>{ name, latency: { mean, rme: 1 }}),
        }],
      }],
    }],
  };
}

const context = { headSha: 'head', baseSha: 'base', runUrl: 'https://example.org/run' };

describe('renderBenchmarkComparison', () => {
  it('compares the fastest runs of both sides, and their average relative to the reference benchmark', () => {
    const headReports = [
      createReport({ 'native Set': 20, BigSet: 60, 'new set': 1 }, 'native Set'),
      createReport({ 'native Set': 10, BigSet: 50, 'new set': 2 }, 'native Set'),
    ];
    const baseReports = [ createReport({ 'native Set': 5, BigSet: 10, 'removed set': 1 }, 'native Set') ];
    expect(renderBenchmarkComparison(headReports, baseReports, context)).toBe(`<!-- performance-comparison -->

# Benchmark results

Mean time per iteration and its relative margin of error, of the fastest of alternating runs per side.
A ratio below 1 means this pull request is faster. The ratio to reference compares the times relative to
the reference benchmark of their test in the same run, averaged over the runs, which cancels drift between runs.

| Benchmark | Current: head | Base: base | Ratio | Ratio to reference |
| - | - | - | - | - |
| \`1k keys > set > native Set\` | \`10.0\` ms ±1.0% | \`5.0\` ms ±1.0% | \`2.00\` |  |
| \`1k keys > set > BigSet\` | \`50.0\` ms ±1.0% | \`10.0\` ms ±1.0% | \`5.00\` | \`2.00\` |
| \`1k keys > set > new set\` | \`1.0\` ms ±1.0% | missing |  |  |
| \`1k keys > set > removed set\` | missing | \`1.0\` ms ±1.0% |  |  |

Measured by [this CI run](https://example.org/run).
`);
  });

  it('throws if a reference benchmark did not run', () => {
    expect(() => renderBenchmarkComparison([ createReport({ BigSet: 1 }, 'native Set') ], [], context))
      .toThrow('The reference benchmark native Set of 1k keys > set did not run');
  });
});
