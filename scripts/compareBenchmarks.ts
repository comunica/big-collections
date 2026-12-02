import type { BenchmarkLatency, IBenchmarkReport } from './benchmarkReports.ts';
import {
  getAverageMeanRelativeToNative,
  getFastest,
  getRunsByName,
  readBenchmarkReports,
} from './benchmarkReports.ts';

/**
 * The commits and CI run that a comparison is made for.
 */
export interface IComparisonContext {
  headSha: string;
  baseSha: string;
  runUrl: string;
  // The charts of the benchmarks over the history of the main branch.
  historyUrl: string;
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
    const headFastest = head && getFastest(head);
    const baseFastest = base && getFastest(base);
    return formatRow([
      `\`${name}\``,
      formatLatency(headFastest),
      formatLatency(baseFastest),
      formatRatio(headFastest?.mean, baseFastest?.mean),
      formatRatio(head && getAverageMeanRelativeToNative(head), base && getAverageMeanRelativeToNative(base)),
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
    `Measured by [this CI run](${context.runUrl}). See [the history on main](${context.historyUrl}).`,
    '',
  ].join('\n');
}

// Usage: node scripts/compareBenchmarks.ts
//   <head reports dir> <base reports dir> <head sha> <base sha> <run URL> <history URL>
if (import.meta.main) {
  const [ headDirectory, baseDirectory, headSha, baseSha, runUrl, historyUrl ] = process.argv.slice(2);
  process.stdout.write(renderBenchmarkComparison(
    readBenchmarkReports(headDirectory),
    readBenchmarkReports(baseDirectory),
    { headSha, baseSha, runUrl, historyUrl },
  ));
}
