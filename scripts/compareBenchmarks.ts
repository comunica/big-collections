import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { TestBenchmarkTask } from 'vitest';
import type { JsonAssertionResult } from 'vitest/node';

/**
 * The prefix of the name of a benchmark that the other benchmarks of its comparison are normalized to.
 */
export const REFERENCE_BENCHMARK_PREFIX = 'native ';

/**
 * The part of a report of Vitest's JSON reporter that holds benchmark results.
 */
export interface IBenchmarkReport {
  testResults: { assertionResults: Pick<JsonAssertionResult, 'benchmarks'>[] }[];
}

/**
 * The commits and CI run that a comparison is made for.
 */
export interface IComparisonContext {
  headSha: string;
  baseSha: string;
  runUrl: string;
}

interface IBenchmarkResult {
  latency: TestBenchmarkTask['latency'];
  // The mean relative to that of the reference benchmark of the same comparison and run, if there is one.
  relativeMean: number | undefined;
}

function getBenchmarkResults(report: IBenchmarkReport): [string, IBenchmarkResult][] {
  return report.testResults
    .flatMap(file => file.assertionResults)
    .flatMap(test => test.benchmarks)
    .flatMap((benchmark) => {
      const reference = benchmark.tasks.find(task => task.name.startsWith(REFERENCE_BENCHMARK_PREFIX));
      return benchmark.tasks.map((task): [string, IBenchmarkResult] => [ `${benchmark.name} > ${task.name}`, {
        latency: task.latency,
        relativeMean: reference && task !== reference ? task.latency.mean / reference.latency.mean : undefined,
      }]);
    });
}

function getFastestBenchmarkResults(reports: IBenchmarkReport[]): Map<string, IBenchmarkResult> {
  const fastest = new Map<string, IBenchmarkResult>();
  for (const [ name, result ] of reports.flatMap(getBenchmarkResults)) {
    const current = fastest.get(name);
    if (!current || result.latency.mean < current.latency.mean) {
      fastest.set(name, result);
    }
  }
  return fastest;
}

function formatRow(cells: string[]): string {
  return `| ${cells.join(' | ')} |`;
}

function formatResult(result: IBenchmarkResult | undefined): string {
  return result ?
    `\`${result.latency.mean.toFixed(1)}\` ms ±${result.latency.rme.toFixed(1)}%` :
    'missing';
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
  const headResults = getFastestBenchmarkResults(headReports);
  const baseResults = getFastestBenchmarkResults(baseReports);
  const rows = [ ...new Set([ ...headResults.keys(), ...baseResults.keys() ]) ].map((name) => {
    const head = headResults.get(name);
    const base = baseResults.get(name);
    return formatRow([
      `\`${name}\``,
      formatResult(head),
      formatResult(base),
      formatRatio(head?.latency.mean, base?.latency.mean),
      formatRatio(head?.relativeMean, base?.relativeMean),
    ]);
  });
  return [
    '<!-- performance-comparison -->',
    '',
    '# Benchmark results',
    '',
    'Mean time per iteration and its relative margin of error, of the fastest of several alternating runs per side.',
    'A ratio below 1 means this pull request is faster. The ratio to native divides the ratio by that of the native',
    'counterpart in the same runs, which cancels most changes in the speed of the runner.',
    '',
    formatRow([ 'Benchmark', `Current: ${context.headSha}`, `Base: ${context.baseSha}`, 'Ratio', 'Ratio to native' ]),
    '|-|-|-|-|-|',
    ...rows,
    '',
    `Measured by [this CI run](${context.runUrl}).`,
    '',
  ].join('\n');
}

// Usage: node scripts/compareBenchmarks.ts <head reports directory> <base reports directory> <head sha> <base sha> \
//   <CI run URL>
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
