import type { TestBenchmarkTask } from 'vitest';
import type { IBenchmarkReport } from '../scripts/benchmarkReports.js';

/**
 * Create a benchmark report of one test named `1k keys > set`.
 * @param means The mean time of each benchmark of the test, by its name.
 * @param nativeBenchmark The name of the native benchmark of the test, if it has one.
 * @return The report.
 */
export function createBenchmarkReport(means: Record<string, number>, nativeBenchmark?: string): IBenchmarkReport {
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
