import { useMemo, useState } from 'react';
import { CalendarCheck, CalendarX, ArrowLeftRight } from 'lucide-react';
import { useMallStore } from '../store/mallStore';
import { compareTwoDays } from '../algorithms/activityCompare';
import ActivityCompareChart from '../components/ActivityCompareChart';

interface DateOption {
  seed: number;
  label: string;
  visitorBoost: number;
}

const BASELINE_OPTIONS: DateOption[] = [
  { seed: 20260620, label: '6/20 周五 (平日)', visitorBoost: 850 },
  { seed: 20260616, label: '6/16 周一 (平日)', visitorBoost: 720 },
  { seed: 20260611, label: '6/11 周三 (平日)', visitorBoost: 780 },
];

const ACTIVITY_OPTIONS: DateOption[] = [
  { seed: 20260618, label: '6/18 周三 (周年庆)', visitorBoost: 1250 },
  { seed: 20260614, label: '6/14 周六 (周末)', visitorBoost: 1100 },
  { seed: 20260621, label: '6/21 周日 (父亲节)', visitorBoost: 1380 },
];

export default function ComparePage() {
  const {
    events,
    paths,
    compareEvents,
    comparePaths,
    baselineDateLabel,
    activityDateLabel,
    loadDay,
  } = useMallStore();

  const [baselineIdx, setBaselineIdx] = useState(0);
  const [activityIdx, setActivityIdx] = useState(0);

  const result = useMemo(
    () =>
      compareTwoDays(
        baselineDateLabel,
        events,
        paths,
        activityDateLabel,
        compareEvents,
        comparePaths
      ),
    [events, paths, compareEvents, comparePaths, baselineDateLabel, activityDateLabel]
  );

  const applyBaseline = (i: number) => {
    setBaselineIdx(i);
    const opt = BASELINE_OPTIONS[i];
    loadDay(opt.seed, opt.label, true);
  };

  const applyActivity = (i: number) => {
    setActivityIdx(i);
    const opt = ACTIVITY_OPTIONS[i];
    loadDay(opt.seed, opt.label, false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
          <div className="flex items-center gap-2 mb-3">
            <CalendarX className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-medium text-slate-200">基准日 (平日)</h3>
          </div>
          <div className="space-y-1.5">
            {BASELINE_OPTIONS.map((o, i) => (
              <button
                key={o.seed}
                onClick={() => applyBaseline(i)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all flex items-center justify-between ${
                  baselineIdx === i
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                    : 'bg-slate-800/40 text-slate-400 border border-transparent hover:text-slate-200 hover:bg-slate-700/40'
                }`}
              >
                <span>{o.label}</span>
                <span className="font-mono text-[10px] opacity-70">
                  ~{o.visitorBoost} 人次
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
          <div className="flex items-center gap-2 mb-3">
            <CalendarCheck className="w-4 h-4 text-orange-400" />
            <h3 className="text-sm font-medium text-slate-200">对比日 (活动/周末)</h3>
          </div>
          <div className="space-y-1.5">
            {ACTIVITY_OPTIONS.map((o, i) => (
              <button
                key={o.seed}
                onClick={() => applyActivity(i)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-all flex items-center justify-between ${
                  activityIdx === i
                    ? 'bg-orange-500/20 text-orange-200 border border-orange-500/40'
                    : 'bg-slate-800/40 text-slate-400 border border-transparent hover:text-slate-200 hover:bg-slate-700/40'
                }`}
              >
                <span>{o.label}</span>
                <span className="font-mono text-[10px] opacity-70">
                  ~{o.visitorBoost} 人次
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
        <h3 className="text-sm font-medium text-slate-200 flex items-center gap-2 mb-4">
          <ArrowLeftRight className="w-4 h-4 text-yellow-400" />
          活动日 vs 基准日 · 客流与停留对比
        </h3>
        <ActivityCompareChart result={result} />
      </div>
    </div>
  );
}
