import { useState, useEffect } from 'react';
import type { EvacuationResult, Floor } from '../types';
import HeatmapLayer from './HeatmapLayer';
import FloorMap from './FloorMap';

interface Props {
  floor: Floor;
  result: EvacuationResult;
  onSimulate: () => void;
  running: boolean;
}

export default function EvacuationSim({ floor, result, onSimulate, running }: Props) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setTick((x) => (x + 1) % 60), 300);
    return () => clearInterval(t);
  }, [running]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                running ? 'bg-rose-500 animate-ping' : 'bg-slate-500'
              }`}
            />
            <span
              className={`text-sm font-bold ${
                running ? 'text-rose-400' : 'text-slate-400'
              }`}
            >
              {running ? '⚠ 火灾疏散模拟进行中' : '模拟已停止'}
            </span>
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono">
            预计疏散时间：
            <span className="text-rose-300">{result.estimatedTimeMinutes}</span> 分钟
          </div>
        </div>
        <button
          onClick={onSimulate}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
            running
              ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              : 'bg-rose-600/90 text-white hover:bg-rose-500 shadow-lg shadow-rose-600/30'
          }`}
        >
          {running ? '停止模拟' : '启动疏散模拟'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="relative rounded-xl border border-slate-700/50 bg-slate-900/80 overflow-hidden aspect-[5/3]">
          <FloorMap
            floor={floor}
            highlightZones={result.congestedZones}
            showLabels={false}
          />
          <HeatmapLayer floor={floor} cells={result.riskHeat} tint="risk" breathing={running} />
          {running && (
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(circle at ${
                  30 + (tick % 30) * 2
                }% 50%, rgba(255,60,30,0.18), transparent 60%)`,
              }}
            />
          )}
        </div>

        <div className="space-y-2">
          <div className="text-xs text-slate-400 mb-2">出口疏散流量预估</div>
          {floor.exits.map((e) => {
            const flow = result.exitFlows[e.id] || 0;
            const max = Math.max(...Object.values(result.exitFlows), 1);
            return (
              <div
                key={e.id}
                className="rounded-lg border border-slate-700/50 bg-slate-800/40 p-3"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-slate-200 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-orange-500" />
                    {e.name}
                  </span>
                  <span className="text-sm font-mono text-rose-300">{flow} 人</span>
                </div>
                <div className="h-2 bg-slate-700/50 rounded overflow-hidden">
                  <div
                    className={`h-full rounded bg-gradient-to-r from-orange-600 to-rose-500 ${
                      running ? 'animate-pulse' : ''
                    }`}
                    style={{ width: `${(flow / max) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}

          {result.congestedZones.length > 0 && (
            <div className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3">
              <div className="text-xs text-rose-400 font-bold mb-1">⚠ 拥堵预警区域</div>
              <div className="text-xs text-slate-300">
                {result.congestedZones.length} 处区域疏散压力较大，建议增派引导人员
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
