import type { RawEvent, HourlyStats } from '../types';

export function hourlyVisitorCounts(events: RawEvent[]): HourlyStats[] {
  const counts: number[] = new Array(24).fill(0);
  const visitorHours = new Set<string>();
  for (const e of events) {
    const h = Math.floor(e.timestamp / 3600000) % 24;
    const key = `${e.visitorId}-${h}`;
    if (!visitorHours.has(key)) {
      visitorHours.add(key);
      counts[h]++;
    }
  }
  return counts.map((count, hour) => ({ hour, count }));
}

export function detectPeakHours(
  hourly: HourlyStats[],
  windowSize = 2,
  topN = 3
): Array<{ startHour: number; endHour: number; peakCount: number }> {
  const n = hourly.length;
  const peaks: Array<{ startHour: number; endHour: number; peakCount: number }> = [];
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let w = 0; w < windowSize && i + w < n; w++) {
      sum += hourly[i + w].count;
    }
    peaks.push({
      startHour: hourly[i].hour,
      endHour: hourly[Math.min(i + windowSize - 1, n - 1)].hour,
      peakCount: sum / windowSize,
    });
  }
  return peaks
    .filter((p) => p.peakCount > 0)
    .sort((a, b) => b.peakCount - a.peakCount)
    .slice(0, topN);
}

export function totalUniqueVisitors(events: RawEvent[]): number {
  return new Set(events.map((e) => e.visitorId)).size;
}

export function currentlyInVenue(events: RawEvent[], hour: number): number {
  const windowStart = hour * 3600000;
  const windowEnd = (hour + 1) * 3600000;
  const set = new Set<string>();
  for (const e of events) {
    if (e.timestamp >= windowStart && e.timestamp < windowEnd) {
      set.add(e.visitorId);
    }
  }
  return set.size;
}
