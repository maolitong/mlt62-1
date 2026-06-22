import type { StoreStats, VisitorPath } from '../types';
import { getFloor } from '../services/mockData';
import { computeDwellByStore } from './dwellTime';
import { computePassByAndEnter } from '../services/dataSource';

export function computeStoreStats(
  paths: VisitorPath[],
  floorId: string
): StoreStats[] {
  const floor = getFloor(floorId);
  if (!floor) return [];
  const pe = computePassByAndEnter(paths, floorId);
  const dwellMap = computeDwellByStore(paths);

  return floor.stores.map((s) => {
    const data = pe[s.id] || { passBy: 0, enter: 0 };
    return {
      storeId: s.id,
      storeName: s.name,
      passByCount: data.passBy,
      enterCount: data.enter,
      conversionRate: data.passBy > 0 ? data.enter / data.passBy : 0,
      avgDwellMinutes: dwellMap[s.id] || 0,
    };
  });
}

export function sortStoresBy(
  stats: StoreStats[],
  key: 'passBy' | 'enter' | 'conversion' | 'dwell'
): StoreStats[] {
  const copy = [...stats];
  switch (key) {
    case 'passBy':
      return copy.sort((a, b) => b.passByCount - a.passByCount);
    case 'enter':
      return copy.sort((a, b) => b.enterCount - a.enterCount);
    case 'conversion':
      return copy.sort((a, b) => b.conversionRate - a.conversionRate);
    case 'dwell':
      return copy.sort((a, b) => b.avgDwellMinutes - a.avgDwellMinutes);
  }
}
