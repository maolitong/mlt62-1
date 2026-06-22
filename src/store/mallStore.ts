import { create } from 'zustand';
import type { RawEvent, VisitorPath } from '../types';
import { generateDayData } from '../services/dataSource';
import { FLOOR_IDS } from '../services/mockData';

interface MallState {
  selectedFloor: string;
  selectedHour: number;
  events: RawEvent[];
  paths: VisitorPath[];
  compareEvents: RawEvent[];
  comparePaths: VisitorPath[];
  baselineDateLabel: string;
  activityDateLabel: string;
  setSelectedFloor: (f: string) => void;
  setSelectedHour: (h: number) => void;
  loadDay: (seed: number, label: string, isBaseline?: boolean) => void;
}

export const useMallStore = create<MallState>((set, get) => {
  const today = generateDayData(20260620, 850);
  const activity = generateDayData(20260618, 1250);

  return {
    selectedFloor: FLOOR_IDS[1],
    selectedHour: 14,
    events: today.events,
    paths: today.paths,
    compareEvents: activity.events,
    comparePaths: activity.paths,
    baselineDateLabel: '平日 (6/20 周五)',
    activityDateLabel: '活动日 (6/18 周三 · 周年庆)',
    setSelectedFloor: (f) => set({ selectedFloor: f }),
    setSelectedHour: (h) => set({ selectedHour: h }),
    loadDay: (seed, label, isBaseline = true) => {
      const data = generateDayData(seed, 800 + Math.floor(Math.random() * 600));
      if (isBaseline) {
        set({ events: data.events, paths: data.paths, baselineDateLabel: label });
      } else {
        set({ compareEvents: data.events, comparePaths: data.paths, activityDateLabel: label });
      }
    },
  };
});
