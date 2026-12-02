import type { IBenchmarkReport } from './benchmarkReports.ts';
import {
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

// Rounds a value, so the commit comments of github-action-benchmark show no floating-point noise.
function round(value: number): number {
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
    const relativeToNative = getAverageMeanRelativeToNative(runs);
    return [
      { name, unit: 'ms', value: round(fastest.mean), range: `±${fastest.rme.toFixed(1)}%` },
      ...relativeToNative === undefined ?
          [] :
          [{ name: `${name} relative to native`, unit: '× native', value: round(relativeToNative) }],
    ];
  });
}

// Usage: node scripts/trackBenchmarks.ts <reports dir>
if (import.meta.main) {
  const [ directory ] = process.argv.slice(2);
  process.stdout.write(JSON.stringify(createBenchmarkHistoryEntries(readBenchmarkReports(directory)), null, 2));
}
