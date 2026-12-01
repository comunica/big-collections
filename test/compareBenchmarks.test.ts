import type { TestBenchmarkTask } from 'vitest';
import { describe, expect, it } from 'vitest';
import type { IBenchmarkReport } from '../scripts/compareBenchmarks.js';
import { renderBenchmarkComparison } from '../scripts/compareBenchmarks.js';

function createReport(means: Record<string, number>, nativeBenchmark?: string): IBenchmarkReport {
  return {
    testResults: [{
      assertionResults: [{
        meta: { nativeBenchmark },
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
  it('compares the fastest runs of both sides, and their average relative to the native benchmark', () => {
    const headReports = [
      createReport({ 'native Set': 20, BigSet: 60, 'new set': 1 }, 'native Set'),
      createReport({ 'native Set': 10, BigSet: 50, 'new set': 2 }, 'native Set'),
    ];
    const baseReports = [ createReport({ 'native Set': 5, BigSet: 10, 'removed set': 1 }, 'native Set') ];
    expect(renderBenchmarkComparison(headReports, baseReports, context)).toBe(`<!-- performance-comparison -->

# Benchmark results

Times are the mean per iteration and its relative margin of error, of the fastest of alternating runs per side.

- Ratio: the time of this pull request divided by that of the base. Below 1 means this pull request is faster.
- Ratio relative to native: the same, after dividing each time by that of the native counterpart
  (such as \`native Set\` for \`BigSet\`) in the same run, averaged over the runs.
  This cancels out changes in the speed of the runner between runs.

| Benchmark | Current: head | Base: base | Ratio | Ratio relative to native |
| - | - | - | - | - |
| \`1k keys > set > native Set\` | \`10.0\` ms ±1.0% | \`5.0\` ms ±1.0% | \`2.00\` |  |
| \`1k keys > set > BigSet\` | \`50.0\` ms ±1.0% | \`10.0\` ms ±1.0% | \`5.00\` | \`2.00\` |
| \`1k keys > set > new set\` | \`1.0\` ms ±1.0% | missing |  |  |
| \`1k keys > set > removed set\` | missing | \`1.0\` ms ±1.0% |  |  |

Measured by [this CI run](https://example.org/run).
`);
  });

  it('throws if a native benchmark did not run', () => {
    expect(() => renderBenchmarkComparison([ createReport({ BigSet: 1 }, 'native Set') ], [], context))
      .toThrow('The native benchmark native Set of 1k keys > set did not run');
  });
});
