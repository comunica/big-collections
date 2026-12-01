import type { TestBenchmarkTask } from 'vitest';
import { describe, expect, it } from 'vitest';
import type { IBenchmarkReport } from '../scripts/compareBenchmarks.js';
import { renderBenchmarkComparison } from '../scripts/compareBenchmarks.js';

function createReport(means: Record<string, number>): IBenchmarkReport {
  return {
    testResults: [{
      assertionResults: [{
        benchmarks: [{
          name: '1k keys > set',
          tasks: Object.entries(means).map(([ name, mean ]) => <TestBenchmarkTask>{ name, latency: { mean, rme: 1 }}),
        }],
      }],
    }],
  };
}

describe('renderBenchmarkComparison', () => {
  it('compares the fastest runs of both sides, also relative to the native benchmark', () => {
    const headReports = [
      createReport({ 'native Set': 20, BigSet: 60, 'new set': 1 }),
      createReport({ 'native Set': 10, BigSet: 40, 'new set': 2 }),
    ];
    const baseReports = [ createReport({ 'native Set': 5, BigSet: 10, 'removed set': 1 }) ];
    const context = { headSha: 'head', baseSha: 'base', runUrl: 'https://example.org/run' };
    expect(renderBenchmarkComparison(headReports, baseReports, context)).toBe(`<!-- performance-comparison -->

# Benchmark results

Mean time per iteration and its relative margin of error, of the fastest of several alternating runs per side.
A ratio below 1 means this pull request is faster. The ratio to native divides the ratio by that of the native
counterpart in the same runs, which cancels most changes in the speed of the runner.

| Benchmark | Current: head | Base: base | Ratio | Ratio to native |
|-|-|-|-|-|
| \`1k keys > set > native Set\` | \`10.0\` ms ±1.0% | \`5.0\` ms ±1.0% | \`2.00\` |  |
| \`1k keys > set > BigSet\` | \`40.0\` ms ±1.0% | \`10.0\` ms ±1.0% | \`4.00\` | \`2.00\` |
| \`1k keys > set > new set\` | \`1.0\` ms ±1.0% | missing |  |  |
| \`1k keys > set > removed set\` | missing | \`1.0\` ms ±1.0% |  |  |

Measured by [this CI run](https://example.org/run).
`);
  });
});
