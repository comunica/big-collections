import { existsSync, readFileSync } from 'node:fs';
import type { TestBenchmarkTask } from 'vitest';
import type { JsonAssertionResult } from 'vitest/node';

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

type BenchmarkLatency = TestBenchmarkTask['latency'];

function getBenchmarkLatencies(report: IBenchmarkReport): Map<string, BenchmarkLatency> {
  return new Map(report.testResults
    .flatMap(file => file.assertionResults)
    .flatMap(test => test.benchmarks)
    .flatMap(benchmark => benchmark.tasks.map(task => [ `${benchmark.name} > ${task.name}`, task.latency ])));
}

function formatRow(cells: string[]): string {
  return `| ${cells.join(' | ')} |`;
}

function formatLatency(latency: BenchmarkLatency | undefined): string {
  return latency ?
    `\`${latency.mean.toFixed(1)}\` ms ±${latency.rme.toFixed(1)}%` :
    'missing';
}

/**
 * Render a pull request comment that compares the benchmarks of a pull request with those of its base.
 * @param headReport The benchmark report of the pull request.
 * @param baseReport The benchmark report of the base commit.
 * @param context The compared commits and the CI run that measured them.
 * @return The comment in Markdown.
 */
export function renderBenchmarkComparison(
  headReport: IBenchmarkReport,
  baseReport: IBenchmarkReport,
  context: IComparisonContext,
): string {
  const headLatencies = getBenchmarkLatencies(headReport);
  const baseLatencies = getBenchmarkLatencies(baseReport);
  const rows = [ ...new Set([ ...headLatencies.keys(), ...baseLatencies.keys() ]) ].map((name) => {
    const head = headLatencies.get(name);
    const base = baseLatencies.get(name);
    return formatRow([
      `\`${name}\``,
      formatLatency(head),
      formatLatency(base),
      head && base ? `\`${(head.mean / base.mean).toFixed(2)}\`` : 'n/a',
    ]);
  });
  return [
    '<!-- performance-comparison -->',
    '',
    '# Benchmark results',
    '',
    'Mean time per iteration and its relative margin of error. A ratio below 1 means this pull request is faster.',
    'Benchmarks of code that this pull request leaves unchanged show the noise between both runs.',
    '',
    formatRow([ 'Benchmark', `Current: ${context.headSha}`, `Base: ${context.baseSha}`, 'Ratio' ]),
    '|-|-|-|-|',
    ...rows,
    '',
    `Measured by [this CI run](${context.runUrl}).`,
    '',
  ].join('\n');
}

// Usage: node scripts/compareBenchmarks.ts <head report> <base report> <head sha> <base sha> <CI run URL>
if (import.meta.main) {
  const [ headReportPath, baseReportPath, headSha, baseSha, runUrl ] = process.argv.slice(2);
  // A report is absent when its benchmarks could not run, which marks all of them as missing.
  const readReport = (path: string): IBenchmarkReport => existsSync(path) ?
    JSON.parse(readFileSync(path, 'utf8')) as IBenchmarkReport :
      { testResults: []};
  process.stdout.write(renderBenchmarkComparison(
    readReport(headReportPath),
    readReport(baseReportPath),
    { headSha, baseSha, runUrl },
  ));
}
