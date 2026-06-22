import type { CompareResult, RawEvent, VisitorPath, HourlyStats } from '../types';
import { hourlyVisitorCounts } from './peakDetection';
import { averageDwell } from './dwellTime';

export function compareTwoDays(
  baselineLabel: string,
  baselineEvents: RawEvent[],
  baselinePaths: VisitorPath[],
  activityLabel: string,
  activityEvents: RawEvent[],
  activityPaths: VisitorPath[]
): CompareResult {
  const baselineHourly = hourlyVisitorCounts(baselineEvents);
  const activityHourly = hourlyVisitorCounts(activityEvents);

  const baselinePeak = Math.max(...baselineHourly.map((h) => h.count), 0);
  const activityPeak = Math.max(...activityHourly.map((h) => h.count), 0);

  return {
    baselineLabel,
    activityLabel,
    baselineHourly,
    activityHourly,
    baselineAvgDwell: averageDwell(baselinePaths),
    activityAvgDwell: averageDwell(activityPaths),
    baselinePeak,
    activityPeak,
  };
}

export function computeGrowthPercent(baseline: number, activity: number): number {
  if (baseline === 0) return activity > 0 ? 100 : 0;
  return ((activity - baseline) / baseline) * 100;
}

export function hourlyDiff(
  baseline: HourlyStats[],
  activity: HourlyStats[]
): Array<{ hour: number; baseline: number; activity: number; diff: number }> {
  const result: Array<{ hour: number; baseline: number; activity: number; diff: number }> = [];
  for (let h = 0; h < 24; h++) {
    const b = baseline[h]?.count || 0;
    const a = activity[h]?.count || 0;
    result.push({ hour: h, baseline: b, activity: a, diff: a - b });
  }
  return result;
}
