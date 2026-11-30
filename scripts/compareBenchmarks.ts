import { readFileSync } from 'node:fs';

/**
 * The latency statistics of a benchmark, in milliseconds.
 */
export interface IBenchmarkLatency {
  mean: number;
  // The relative margin of error of the mean, in percent.
  rme: number;
}

/**
 * The subset of a report of Vitest's JSON reporter that holds benchmark results.
 */
export interface IBenchmarkReport {
  testResults: {
    assertionResults: {
      ancestorTitles: string[];
      title: string;
      benchmarks?: { tasks: { name: string; latency: IBenchmarkLatency }[] }[];
    }[];
  }[];
}

/**
 * The commits and CI run that a comparison is made for.
 */
export interface IComparisonContext {
  headSha: string;
  baseSha: string;
  runUrl: string;
}

/**
 * Collect the latencies of all benchmarks in a report.
 * @param report A report of Vitest's JSON reporter.
 * @return The latencies by benchmark name, prefixed with the names of its suites and test.
 */
export function getBenchmarkLatencies(report: IBenchmarkReport): Map<string, IBenchmarkLatency> {
  return new Map(report.testResults
    .flatMap(file => file.assertionResults)
    .flatMap(test => (test.benchmarks ?? [])
      .flatMap(benchmark => benchmark.tasks)
      .map(task => [ [ ...test.ancestorTitles, test.title, task.name ].join(' > '), task.latency ])));
}

function formatRow(cells: string[]): string {
  return `| ${cells.join(' | ')} |`;
}

function formatLatency(latency: IBenchmarkLatency | undefined): string {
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
    'Native collections do not depend on this repository, so their ratios show the noise between both runs.',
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
  const readReport = (path: string): IBenchmarkReport => JSON.parse(readFileSync(path, 'utf8')) as IBenchmarkReport;
  process.stdout.write(renderBenchmarkComparison(
    readReport(headReportPath),
    readReport(baseReportPath),
    { headSha, baseSha, runUrl },
  ));
}
