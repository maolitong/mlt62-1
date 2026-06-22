import type { FrequentPath } from '../algorithms/pathAnalysis';
import { getStoreById } from '../services/mockData';

interface Props {
  paths: FrequentPath[];
}

export default function PathFrequency({ paths }: Props) {
  const maxCount = Math.max(...paths.map((p) => p.count), 1);

  return (
    <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-2">
      {paths.length === 0 && (
        <div className="text-slate-500 text-sm py-8 text-center">暂无路径数据</div>
      )}
      {paths.map((p, idx) => (
        <div
          key={idx}
          className="relative rounded-lg border border-slate-700/50 bg-slate-800/40 p-3 hover:border-cyan-400/40 transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                  idx === 0
                    ? 'bg-orange-500/20 text-orange-400'
                    : idx === 1
                    ? 'bg-yellow-500/20 text-yellow-400'
                    : idx === 2
                    ? 'bg-cyan-500/20 text-cyan-400'
                    : 'bg-slate-600/40 text-slate-300'
                }`}
              >
                {idx + 1}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {p.count} 次 · {p.percentage.toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {p.sequence.map((sid, i) => {
              const store = getStoreById(sid);
              return (
                <span key={i} className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded text-xs bg-slate-700/70 text-slate-200 border border-slate-600/40">
                    {store?.name || sid}
                  </span>
                  {i < p.sequence.length - 1 && (
                    <span className="text-cyan-400 text-xs">→</span>
                  )}
                </span>
              );
            })}
          </div>
          <div className="mt-2 h-1.5 bg-slate-700/50 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-yellow-400 to-orange-500 transition-all"
              style={{ width: `${(p.count / maxCount) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
