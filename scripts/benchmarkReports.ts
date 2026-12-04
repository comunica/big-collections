import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { TestBenchmarkTask } from 'vitest';
import type { JsonAssertionResult } from 'vitest/node';

declare module 'vitest' {
  // eslint-disable-next-line ts/naming-convention -- Augments the interface of Vitest.
  interface TaskMeta {
    // The name of the benchmark of this test that measures the native counterpart of its other benchmarks.
    nativeBenchmark?: string;
  }
}

/**
 * The part of a report of Vitest's JSON reporter that holds benchmark results.
 */
export interface IBenchmarkReport {
  testResults: { assertionResults: Pick<JsonAssertionResult, 'meta' | 'benchmarks'>[] }[];
}

export type BenchmarkLatency = TestBenchmarkTask['latency'];

/**
 * The results of one benchmark over several runs.
 */
export interface IBenchmarkRuns {
  latencies: BenchmarkLatency[];
  // The means divided by that of the native benchmark in the same run, if the test has one.
  meansRelativeToNative: number[];
}

function addBenchmarkRuns(runsByName: Map<string, IBenchmarkRuns>, report: IBenchmarkReport): void {
  for (const test of report.testResults.flatMap(file => file.assertionResults)) {
    for (const benchmark of test.benchmarks) {
      const nativeName = test.meta.nativeBenchmark;
      const native = benchmark.tasks.find(task => task.name === nativeName);
      if (nativeName !== undefined && !native) {
        throw new Error(`The native benchmark ${nativeName} of ${benchmark.name} did not run`);
      }
      for (const task of benchmark.tasks) {
        const name = `${benchmark.name} > ${task.name}`;
        const runs = runsByName.get(name) ?? { latencies: [], meansRelativeToNative: []};
        runs.latencies.push(task.latency);
        if (native && task !== native) {
          runs.meansRelativeToNative.push(task.latency.mean / native.latency.mean);
        }
        runsByName.set(name, runs);
      }
    }
  }
}

/**
 * Group the results of the benchmarks in the given reports by benchmark.
 * @param reports The reports of runs of the same benchmarks.
 * @return The runs of each benchmark, by its name prefixed with those of its test.
 */
export function getRunsByName(reports: IBenchmarkReport[]): Map<string, IBenchmarkRuns> {
  const runsByName = new Map<string, IBenchmarkRuns>();
  for (const report of reports) {
    addBenchmarkRuns(runsByName, report);
  }
  return runsByName;
}

/**
 * Get the latency of the fastest run, which is the least disturbed by other load on the machine.
 * @param runs The runs of a benchmark.
 * @return The latency with the lowest mean.
 */
export function getFastest(runs: IBenchmarkRuns): BenchmarkLatency {
  return runs.latencies.reduce((fastest, latency) => latency.mean < fastest.mean ? latency : fastest);
}

/**
 * Get the latency of the slowest run, which shows whether some runs hit a slow mode that the fastest did not.
 * @param runs The runs of a benchmark.
 * @return The latency with the highest mean.
 */
export function getSlowest(runs: IBenchmarkRuns): BenchmarkLatency {
  return runs.latencies.reduce((slowest, latency) => latency.mean > slowest.mean ? latency : slowest);
}

/**
 * Average the means relative to the native benchmark over the runs.
 * @param runs The runs of a benchmark.
 * @return The average, if its test has a native benchmark.
 */
export function getAverageMeanRelativeToNative(runs: IBenchmarkRuns): number | undefined {
  return runs.meansRelativeToNative.length > 0 ?
    runs.meansRelativeToNative.reduce((sum, mean) => sum + mean) / runs.meansRelativeToNative.length :
    undefined;
}

/**
 * Format the relative margin of error of a benchmark.
 * @param latency The latency of a run of the benchmark.
 * @return The margin as a percentage, such as `±1.0%`.
 */
export function formatRelativeMarginOfError(latency: BenchmarkLatency): string {
  return `±${latency.rme.toFixed(1)}%`;
}

/**
 * Read the reports of Vitest's JSON reporter in a directory, in the numeric order of their names.
 * @param directory The directory that holds one report per run.
 * @return The reports.
 */
export function readBenchmarkReports(directory: string): IBenchmarkReport[] {
  return readdirSync(directory)
    .sort((file, otherFile) => file.localeCompare(otherFile, undefined, { numeric: true }))
    .map(file => JSON.parse(readFileSync(join(directory, file), 'utf8')) as IBenchmarkReport);
}
