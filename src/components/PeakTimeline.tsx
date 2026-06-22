import type { HourlyStats } from '../types';

interface Props {
  hourly: HourlyStats[];
  peaks?: Array<{ startHour: number; endHour: number; peakCount: number }>;
  currentHour?: number;
  onHourClick?: (h: number) => void;
}

export default function PeakTimeline({ hourly, peaks = [], currentHour, onHourClick }: Props) {
  const max = Math.max(...hourly.map((h) => h.count), 1);
  const peakSet = new Set<number>();
  for (const p of peaks) {
    for (let h = p.startHour; h <= p.endHour; h++) peakSet.add(h);
  }

  return (
    <div className="relative w-full">
      <div className="flex items-end gap-0.5 h-28">
        {hourly.map((h) => {
          const isPeak = peakSet.has(h.hour);
          const isCur = currentHour === h.hour;
          const height = (h.count / max) * 100;
          return (
            <button
              key={h.hour}
              onClick={() => onHourClick?.(h.hour)}
              className={`flex-1 rounded-t transition-all relative group ${
                isCur
                  ? 'bg-gradient-to-t from-yellow-500 to-yellow-300'
                  : isPeak
                  ? 'bg-gradient-to-t from-orange-600/80 to-orange-400/80'
                  : 'bg-gradient-to-t from-cyan-700/60 to-cyan-400/60 hover:from-cyan-600 hover:to-cyan-300'
              }`}
              style={{ height: `${Math.max(3, height)}%` }}
            >
              <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[10px] font-mono text-slate-300 opacity-0 group-hover:opacity-100 whitespace-nowrap bg-slate-900/90 px-1.5 py-0.5 rounded">
                {h.count} 人
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex gap-0.5 mt-1.5">
        {hourly.map((h) => (
          <div
            key={h.hour}
            className={`flex-1 text-center text-[10px] font-mono ${
              peakSet.has(h.hour) ? 'text-orange-400' : 'text-slate-500'
            }`}
          >
            {h.hour % 2 === 0 ? `${h.hour}` : ''}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4 mt-3 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-gradient-to-t from-cyan-700 to-cyan-400" />
          <span className="text-slate-400">普通时段</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-gradient-to-t from-orange-600 to-orange-400" />
          <span className="text-slate-400">高峰时段</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-gradient-to-t from-yellow-500 to-yellow-300" />
          <span className="text-slate-400">当前选中</span>
        </span>
      </div>
    </div>
  );
}
