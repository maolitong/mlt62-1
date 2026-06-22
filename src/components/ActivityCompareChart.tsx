import type { CompareResult } from '../types';
import { computeGrowthPercent } from '../algorithms/activityCompare';

interface Props {
  result: CompareResult;
}

export default function ActivityCompareChart({ result }: Props) {
  const { baselineHourly, activityHourly, baselineLabel, activityLabel } = result;
  const all = [...baselineHourly, ...activityHourly].map((h) => h.count);
  const max = Math.max(...all, 1);

  const growth = computeGrowthPercent(result.baselinePeak, result.activityPeak);
  const dwellGrowth = computeGrowthPercent(result.baselineAvgDwell, result.activityAvgDwell);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-3">
          <div className="text-xs text-slate-500 mb-1">峰值客流增长</div>
          <div
            className={`text-2xl font-bold font-mono ${
              growth >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {growth >= 0 ? '+' : ''}
            {growth.toFixed(1)}%
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {result.baselinePeak} → {result.activityPeak}
          </div>
        </div>
        <div className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-3">
          <div className="text-xs text-slate-500 mb-1">平均停留变化</div>
          <div
            className={`text-2xl font-bold font-mono ${
              dwellGrowth >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {dwellGrowth >= 0 ? '+' : ''}
            {dwellGrowth.toFixed(1)}%
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {result.baselineAvgDwell.toFixed(1)} → {result.activityAvgDwell.toFixed(1)} 分钟
          </div>
        </div>
        <div className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-3">
          <div className="text-xs text-slate-500 mb-1">总客流提升</div>
          <div className="text-2xl font-bold font-mono text-yellow-400">
            +{(
              ((activityHourly.reduce((s, h) => s + h.count, 0) -
                baselineHourly.reduce((s, h) => s + h.count, 0)) /
                Math.max(1, baselineHourly.reduce((s, h) => s + h.count, 0))) *
              100
            ).toFixed(1)}
            %
          </div>
          <div className="text-xs text-slate-500 mt-1">活动期间累计客流</div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-700/50 bg-slate-900/60 p-4">
        <div className="relative h-60">
          <svg viewBox={`0 0 760 240`} className="w-full h-full" preserveAspectRatio="none">
            {[0, 0.25, 0.5, 0.75, 1].map((t) => (
              <line
                key={t}
                x1={40}
                y1={20 + (200 - t * 200)}
                x2={740}
                y2={20 + (200 - t * 200)}
                stroke="rgba(100,116,139,0.15)"
                strokeDasharray="2 3"
              />
            ))}
            <polyline
              fill="none"
              stroke="#4ECDC4"
              strokeWidth={2}
              points={baselineHourly
                .map((h, i) => `${40 + (i / 23) * 700},${220 - (h.count / max) * 200}`)
                .join(' ')}
            />
            <polyline
              fill="none"
              stroke="#FF6B35"
              strokeWidth={2.5}
              points={activityHourly
                .map((h, i) => `${40 + (i / 23) * 700},${220 - (h.count / max) * 200}`)
                .join(' ')}
            />
            {activityHourly.map((h, i) => (
              <circle
                key={i}
                cx={40 + (i / 23) * 700}
                cy={220 - (h.count / max) * 200}
                r={2.5}
                fill="#FF6B35"
              />
            ))}
            {baselineHourly.map((h, i) => (
              <circle
                key={i}
                cx={40 + (i / 23) * 700}
                cy={220 - (h.count / max) * 200}
                r={2}
                fill="#4ECDC4"
              />
            ))}
          </svg>
        </div>
        <div className="flex justify-between mt-2 px-10 text-[10px] text-slate-500 font-mono">
          {Array.from({ length: 13 }, (_, i) => i * 2).map((h) => (
            <span key={h}>{h}:00</span>
          ))}
        </div>
        <div className="flex items-center justify-center gap-6 mt-3 text-xs">
          <span className="flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-cyan-400" />
            <span className="text-slate-400">{baselineLabel}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-orange-500" />
            <span className="text-slate-400">{activityLabel}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
