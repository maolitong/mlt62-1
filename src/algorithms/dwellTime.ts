import type { VisitorPath } from '../types';

export interface DwellBucket {
  label: string;
  min: number;
  max: number;
  count: number;
  percentage: number;
}

export const DWELL_BUCKETS: Array<{ label: string; min: number; max: number }> = [
  { label: '< 5 分钟', min: 0, max: 5 },
  { label: '5-15 分钟', min: 5, max: 15 },
  { label: '15-30 分钟', min: 15, max: 30 },
  { label: '30-60 分钟', min: 30, max: 60 },
  { label: '1-2 小时', min: 60, max: 120 },
  { label: '> 2 小时', min: 120, max: 999 },
];

export function computeDwellDistribution(paths: VisitorPath[]): DwellBucket[] {
  const total = paths.length || 1;
  return DWELL_BUCKETS.map((b) => {
    const count = paths.filter((p) => p.totalDwell >= b.min && p.totalDwell < b.max).length;
    return {
      ...b,
      count,
      percentage: (count / total) * 100,
    };
  });
}

export function averageDwell(paths: VisitorPath[]): number {
  if (paths.length === 0) return 0;
  const sum = paths.reduce((s, p) => s + p.totalDwell, 0);
  return sum / paths.length;
}

export function dwellPercentile(paths: VisitorPath[], p: number): number {
  if (paths.length === 0) return 0;
  const sorted = [...paths].map((x) => x.totalDwell).sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor(sorted.length * p));
  return sorted[idx];
}

export function computeDwellByStore(
  paths: VisitorPath[]
): Record<string, number> {
  const result: Record<string, { total: number; count: number }> = {};
  for (const path of paths) {
    const visited = new Map<string, number>();
    for (let i = 0; i < path.points.length; i++) {
      const pt = path.points[i];
      if (!pt.storeId) continue;
      const next = path.points[i + 1];
      const dur = next ? (next.timestamp - pt.timestamp) / 60000 : 1;
      visited.set(pt.storeId, (visited.get(pt.storeId) || 0) + dur);
    }
    for (const [sid, dur] of visited) {
      if (!result[sid]) result[sid] = { total: 0, count: 0 };
      result[sid].total += dur;
      result[sid].count++;
    }
  }
  const out: Record<string, number> = {};
  for (const [sid, v] of Object.entries(result)) {
    out[sid] = v.count > 0 ? v.total / v.count : 0;
  }
  return out;
}
