import type { IBenchmarkReport } from './benchmarkReports.ts';
import {
  formatRelativeMarginOfError,
  getAverageMeanRelativeToNative,
  getFastest,
  getRunsByName,
  readBenchmarkReports,
} from './benchmarkReports.ts';

/**
 * A result in the customSmallerIsBetter format of github-action-benchmark, which charts each name over the commits.
 */
export interface IBenchmarkHistoryEntry {
  name: string;
  unit: string;
  value: number;
  range?: string;
}

// Rounds away floating-point noise, which the commit comments of github-action-benchmark would show.
function roundToThousandths(value: number): number {
  return Number(value.toFixed(3));
}

/**
 * Convert benchmark reports into results for the history of the main branch.
 * Each benchmark yields the mean time of its fastest run and, if its test has a native benchmark,
 * its time relative to native, which is comparable across runners of different speeds.
 * @param reports The reports of runs of the same benchmarks.
 * @return The results for github-action-benchmark.
 */
export function createBenchmarkHistoryEntries(reports: IBenchmarkReport[]): IBenchmarkHistoryEntry[] {
  return [ ...getRunsByName(reports) ].flatMap(([ name, runs ]) => {
    const fastest = getFastest(runs);
    const entries: IBenchmarkHistoryEntry[] = [
      { name, unit: 'ms', value: roundToThousandths(fastest.mean), range: formatRelativeMarginOfError(fastest) },
    ];
    const relativeToNative = getAverageMeanRelativeToNative(runs);
    if (relativeToNative !== undefined) {
      entries.push({ name: `${name} relative to native`, unit: '× native', value: roundToThousandths(relativeToNative) });
    }
    return entries;
  });
}

// Usage: node scripts/trackBenchmarks.ts <reports dir>
if (import.meta.main) {
  const [ directory ] = process.argv.slice(2);
  process.stdout.write(JSON.stringify(createBenchmarkHistoryEntries(readBenchmarkReports(directory)), null, 2));
}
