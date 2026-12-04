import { existsSync } from 'node:fs';
import type { BenchmarkLatency, IBenchmarkReport, IBenchmarkRuns } from './benchmarkReports.ts';
import {
  formatRelativeMarginOfError,
  getAverageMeanRelativeToNative,
  getFastest,
  getRunsByName,
  getSlowest,
  readBenchmarkReports,
} from './benchmarkReports.ts';

// The charts of the benchmarks over the history of the main branch, which the CI publishes on GitHub Pages.
const BENCHMARK_HISTORY_URL = 'https://comunica.github.io/big-collections/benchmarks/';

/**
 * The commits and CI run that a comparison is made for.
 */
export interface IComparisonContext {
  headSha: string;
  baseSha: string;
  runUrl: string;
}

function formatRow(cells: string[]): string {
  return `| ${cells.join(' | ')} |`;
}

function formatMilliseconds(milliseconds: number): string {
  return `\`${milliseconds.toFixed(1)}\` ms`;
}

function formatLatency(latency: BenchmarkLatency | undefined): string {
  return latency ? `${formatMilliseconds(latency.mean)} ${formatRelativeMarginOfError(latency)}` : 'missing';
}

function formatSlowest(runs: IBenchmarkRuns | undefined): string {
  return runs && runs.latencies.length > 1 ? `, slowest ${formatMilliseconds(getSlowest(runs).mean)}` : '';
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
    const headFastest = head && getFastest(head);
    const baseFastest = base && getFastest(base);
    return formatRow([
      `\`${name}\``,
      `${formatLatency(headFastest)}${formatSlowest(head)}`,
      `${formatLatency(baseFastest)}${formatSlowest(base)}`,
      formatRatio(headFastest?.mean, baseFastest?.mean),
      formatRatio(head && getAverageMeanRelativeToNative(head), base && getAverageMeanRelativeToNative(base)),
    ]);
  });
  return [
    '<!-- performance-comparison -->',
    '',
    '# Benchmark results',
    '',
    'Times are the mean per iteration and its relative margin of error, of the fastest of alternating runs per side,',
    'and the mean of the slowest run. A slowest run far above the fastest shows a slow mode that only some runs hit.',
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
    `Measured by [this CI run](${context.runUrl}). See [the history on main](${BENCHMARK_HISTORY_URL}).`,
    '',
  ].join('\n');
}

// Usage: node scripts/compareBenchmarks.ts <head reports dir> <base reports dir> <head sha> <base sha> <run URL>
if (import.meta.main) {
  const [ headDirectory, baseDirectory, headSha, baseSha, runUrl ] = process.argv.slice(2);
  // A side of which no run succeeded has no directory, which marks its benchmarks as missing.
  const readReportsIfAny = (directory: string): IBenchmarkReport[] =>
    existsSync(directory) ? readBenchmarkReports(directory) : [];
  process.stdout.write(renderBenchmarkComparison(
    readReportsIfAny(headDirectory),
    readReportsIfAny(baseDirectory),
    { headSha, baseSha, runUrl },
  ));
}
