import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { TestBenchmarkTask } from 'vitest';
import type { JsonAssertionResult } from 'vitest/node';

declare module 'vitest' {
  // eslint-disable-next-line ts/naming-convention -- Augments the interface of Vitest.
  interface TaskMeta {
    // The name of the benchmark of this test, such as a native counterpart, that its other benchmarks are compared to.
    referenceBenchmark?: string;
  }
}

/**
 * The part of a report of Vitest's JSON reporter that holds benchmark results.
 */
export interface IBenchmarkReport {
  testResults: { assertionResults: Pick<JsonAssertionResult, 'meta' | 'benchmarks'>[] }[];
}

/**
 * The commits and CI run that a comparison is made for.
 */
export interface IComparisonContext {
  headSha: string;
  baseSha: string;
  runUrl: string;
}

type BenchmarkLatency = TestBenchmarkTask['latency'];

interface IBenchmarkRuns {
  latencies: BenchmarkLatency[];
  // The means relative to that of the reference benchmark in the same run, if the test has one.
  relativeMeans: number[];
}

function addBenchmarkRuns(runsByName: Map<string, IBenchmarkRuns>, report: IBenchmarkReport): void {
  for (const test of report.testResults.flatMap(file => file.assertionResults)) {
    for (const benchmark of test.benchmarks) {
      const referenceName = test.meta.referenceBenchmark;
      const reference = benchmark.tasks.find(task => task.name === referenceName);
      if (referenceName !== undefined && !reference) {
        throw new Error(`The reference benchmark ${referenceName} of ${benchmark.name} did not run`);
      }
      for (const task of benchmark.tasks) {
        const name = `${benchmark.name} > ${task.name}`;
        const runs = runsByName.get(name) ?? { latencies: [], relativeMeans: []};
        runs.latencies.push(task.latency);
        if (reference && task !== reference) {
          runs.relativeMeans.push(task.latency.mean / reference.latency.mean);
        }
        runsByName.set(name, runs);
      }
    }
  }
}

function getRunsByName(reports: IBenchmarkReport[]): Map<string, IBenchmarkRuns> {
  const runsByName = new Map<string, IBenchmarkRuns>();
  for (const report of reports) {
    addBenchmarkRuns(runsByName, report);
  }
  return runsByName;
}

function getFastest(runs: IBenchmarkRuns | undefined): BenchmarkLatency | undefined {
  return runs?.latencies.reduce((fastest, latency) => latency.mean < fastest.mean ? latency : fastest);
}

function getAverageRelativeMean(runs: IBenchmarkRuns | undefined): number | undefined {
  return runs && runs.relativeMeans.length > 0 ?
    runs.relativeMeans.reduce((sum, mean) => sum + mean) / runs.relativeMeans.length :
    undefined;
}

function formatRow(cells: string[]): string {
  return `| ${cells.join(' | ')} |`;
}

function formatLatency(latency: BenchmarkLatency | undefined): string {
  return latency ? `\`${latency.mean.toFixed(1)}\` ms ±${latency.rme.toFixed(1)}%` : 'missing';
}

function formatRatio(head: number | undefined, base: number | undefined): string {
  return head !== undefined && base !== undefined ? `\`${(head / base).toFixed(2)}\`` : '';
}

/**
 * Render a pull request comment that compares the benchmarks of a pull request with those of its base.
 * @param headReports The benchmark reports of the runs of the pull request.
 * @param baseReports The benchmark reports of the runs of the base commit.
 * @param context The compared commits and the CI run that measured them.
 * @return The comment in Markdown.
 */
export function renderBenchmarkComparison(
  headReports: IBenchmarkReport[],
  baseReports: IBenchmarkReport[],
  context: IComparisonContext,
): string {
  const headRuns = getRunsByName(headReports);
  const baseRuns = getRunsByName(baseReports);
  const header = [ 'Benchmark', `Current: ${context.headSha}`, `Base: ${context.baseSha}`, 'Ratio', 'Ratio to reference' ];
  const rows = [ ...new Set([ ...headRuns.keys(), ...baseRuns.keys() ]) ].map((name) => {
    const headFastest = getFastest(headRuns.get(name));
    const baseFastest = getFastest(baseRuns.get(name));
    return formatRow([
      `\`${name}\``,
      formatLatency(headFastest),
      formatLatency(baseFastest),
      formatRatio(headFastest?.mean, baseFastest?.mean),
      formatRatio(getAverageRelativeMean(headRuns.get(name)), getAverageRelativeMean(baseRuns.get(name))),
    ]);
  });
  return [
    '<!-- performance-comparison -->',
    '',
    '# Benchmark results',
    '',
    'Mean time per iteration and its relative margin of error, of the fastest of alternating runs per side.',
    'A ratio below 1 means this pull request is faster. The ratio to reference compares the times relative to',
    'the reference benchmark of their test in the same run, averaged over the runs, which cancels drift between runs.',
    '',
    formatRow(header),
    formatRow(header.map(() => '-')),
    ...rows,
    '',
    `Measured by [this CI run](${context.runUrl}).`,
    '',
  ].join('\n');
}

// Usage: node scripts/compareBenchmarks.ts <head reports dir> <base reports dir> <head sha> <base sha> <run URL>
if (import.meta.main) {
  const [ headDirectory, baseDirectory, headSha, baseSha, runUrl ] = process.argv.slice(2);
  // A directory lacks the reports of runs that could not run, which marks their benchmarks as missing.
  const readReports = (directory: string): IBenchmarkReport[] => existsSync(directory) ?
    readdirSync(directory).map(file => JSON.parse(readFileSync(join(directory, file), 'utf8')) as IBenchmarkReport) :
      [];
  process.stdout.write(renderBenchmarkComparison(
    readReports(headDirectory),
    readReports(baseDirectory),
    { headSha, baseSha, runUrl },
  ));
}
