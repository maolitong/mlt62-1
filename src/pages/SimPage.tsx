import { useState, useMemo } from 'react';
import { Flame, Layers } from 'lucide-react';
import { useMallStore } from '../store/mallStore';
import { FLOORS, getFloor } from '../services/mockData';
import { listEventsByFloor } from '../services/dataSource';
import { simulateEvacuation } from '../algorithms/evacuation';
import EvacuationSim from '../components/EvacuationSim';

export default function SimPage() {
  const { events, selectedFloor, setSelectedFloor, selectedHour } = useMallStore();
  const [running, setRunning] = useState(false);
  const [scenario] = useState<'fire' | 'earthquake'>('fire');

  const floor = getFloor(selectedFloor)!;
  const hourEvents = useMemo(
    () =>
      listEventsByFloor(events, selectedFloor).filter(
        (e) => Math.floor(e.timestamp / 3600000) % 24 === selectedHour
      ),
    [events, selectedFloor, selectedHour]
  );

  const result = useMemo(
    () => simulateEvacuation(floor, hourEvents, scenario),
    [floor, hourEvents, scenario]
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {FLOORS.map((f) => (
            <button
              key={f.id}
              onClick={() => setSelectedFloor(f.id)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                f.id === selectedFloor
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'bg-slate-800/60 text-slate-400 border border-slate-700/50 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
              {f.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
          <Flame className="w-3.5 h-3.5 text-rose-400" />
          场景: 火灾疏散 · 模拟时点 {selectedHour}:00
        </div>
      </div>

      <div className="rounded-xl border border-rose-500/30 bg-gradient-to-br from-rose-950/40 to-slate-900/60 p-4">
        <EvacuationSim
          floor={floor}
          result={result}
          onSimulate={() => setRunning((r) => !r)}
          running={running}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
          <div className="text-xs text-slate-500 mb-1">模拟人数</div>
          <div className="text-2xl font-bold font-mono text-slate-200">
            {new Set(hourEvents.map((e) => e.visitorId)).size}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">当前在馆访客</div>
        </div>
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
          <div className="text-xs text-slate-500 mb-1">可用出口</div>
          <div className="text-2xl font-bold font-mono text-cyan-300">
            {floor.exits.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">个疏散通道</div>
        </div>
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
          <div className="text-xs text-slate-500 mb-1">拥堵风险</div>
          <div
            className={`text-2xl font-bold font-mono ${
              result.congestedZones.length > 2
                ? 'text-rose-400'
                : result.congestedZones.length > 0
                ? 'text-yellow-400'
                : 'text-emerald-400'
            }`}
          >
            {result.congestedZones.length > 2 ? '高' : result.congestedZones.length > 0 ? '中' : '低'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {result.congestedZones.length} 处预警区域
          </div>
        </div>
      </div>
    </div>
  );
}
