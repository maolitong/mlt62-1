import type { DwellBucket } from '../algorithms/dwellTime';

interface Props {
  buckets: DwellBucket[];
}

export default function DwellHistogram({ buckets }: Props) {
  const max = Math.max(...buckets.map((b) => b.count), 1);

  return (
    <div className="space-y-2">
      {buckets.map((b) => (
        <div key={b.label} className="flex items-center gap-3">
          <div className="w-24 text-xs text-slate-400 font-mono text-right shrink-0">
            {b.label}
          </div>
          <div className="flex-1 h-6 bg-slate-800/60 rounded-md overflow-hidden relative border border-slate-700/40">
            <div
              className="h-full rounded-md bg-gradient-to-r from-cyan-500/70 via-yellow-400/70 to-orange-500/80 transition-all duration-700"
              style={{ width: `${(b.count / max) * 100}%` }}
            />
            <span className="absolute inset-0 flex items-center px-2 text-xs font-mono text-slate-200">
              {b.count} 人 · {b.percentage.toFixed(1)}%
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
