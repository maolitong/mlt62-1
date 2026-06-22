import type { StoreStats } from '../types';

interface Props {
  stats: StoreStats[];
}

export default function StoreConversion({ stats }: Props) {
  const maxPassBy = Math.max(...stats.map((s) => s.passByCount), 1);

  return (
    <div className="space-y-2 max-h-[380px] overflow-y-auto pr-2">
      {stats.map((s) => (
        <div
          key={s.storeId}
          className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-3 hover:border-yellow-400/40 transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-200 font-medium">{s.storeName}</span>
            <span
              className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                s.conversionRate >= 0.4
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : s.conversionRate >= 0.25
                  ? 'bg-yellow-500/20 text-yellow-400'
                  : 'bg-orange-500/20 text-orange-400'
              }`}
            >
              转化率 {(s.conversionRate * 100).toFixed(1)}%
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="w-16 text-slate-500">门前客流</span>
              <div className="flex-1 h-3 bg-slate-700/50 rounded overflow-hidden">
                <div
                  className="h-full bg-cyan-400/70 rounded"
                  style={{ width: `${(s.passByCount / maxPassBy) * 100}%` }}
                />
              </div>
              <span className="w-10 text-right font-mono text-cyan-300">{s.passByCount}</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="w-16 text-slate-500">进店客流</span>
              <div className="flex-1 h-3 bg-slate-700/50 rounded overflow-hidden">
                <div
                  className="h-full bg-yellow-400/70 rounded"
                  style={{ width: `${(s.enterCount / Math.max(maxPassBy, 1)) * 100}%` }}
                />
              </div>
              <span className="w-10 text-right font-mono text-yellow-300">{s.enterCount}</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="w-16 text-slate-500">平均停留</span>
              <span className="font-mono text-orange-300">{s.avgDwellMinutes.toFixed(1)} 分钟</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
