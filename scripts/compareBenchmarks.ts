import { existsSync, readdirSync, readFileSync } from 'node:fs';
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

function getAverageMeanRelativeToNative(runs: IBenchmarkRuns | undefined): number | undefined {
  return runs && runs.meansRelativeToNative.length > 0 ?
    runs.meansRelativeToNative.reduce((sum, mean) => sum + mean) / runs.meansRelativeToNative.length :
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
  const header = [
    'Benchmark',
    `Current: ${context.headSha}`,
    `Base: ${context.baseSha}`,
    'Ratio',
    'Ratio relative to native',
  ];
  const rows = [ ...new Set([ ...headRuns.keys(), ...baseRuns.keys() ]) ].map((name) => {
    const head = headRuns.get(name);
    const base = baseRuns.get(name);
    const headFastest = getFastest(head);
    const baseFastest = getFastest(base);
    return formatRow([
      `\`${name}\``,
      formatLatency(headFastest),
      formatLatency(baseFastest),
      formatRatio(headFastest?.mean, baseFastest?.mean),
      formatRatio(getAverageMeanRelativeToNative(head), getAverageMeanRelativeToNative(base)),
    ]);
  });
  return [
    '<!-- performance-comparison -->',
    '',
    '# Benchmark results',
    '',
    'Times are the mean per iteration and its relative margin of error, of the fastest of alternating runs per side.',
    '',
    '- Ratio: the time of this pull request divided by that of the base. Below 1 means this pull request is faster.',
    '- Ratio relative to native: the same, after dividing each time by that of the native counterpart',
    '  (such as `native Set` for `BigSet`) in the same run, averaged over the runs.',
    '  This cancels out changes in the speed of the runner between runs.',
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
