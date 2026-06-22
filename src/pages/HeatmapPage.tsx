import { useMemo, useState } from 'react';
import { Layers, SlidersHorizontal, RefreshCw } from 'lucide-react';
import { useMallStore } from '../store/mallStore';
import { FLOORS, getFloor } from '../services/mockData';
import { listEventsByFloor } from '../services/dataSource';
import {
  buildHeatmapGrid,
  normalizeHeat,
  aggregateZoneHeat,
} from '../algorithms/heatmap';
import FloorMap from '../components/FloorMap';
import HeatmapLayer from '../components/HeatmapLayer';

export default function HeatmapPage() {
  const { events, selectedFloor, setSelectedFloor } = useMallStore();
  const [startHour, setStartHour] = useState(9);
  const [endHour, setEndHour] = useState(22);
  const [gridSize, setGridSize] = useState(20);
  const [radius, setRadius] = useState(60);

  const floor = getFloor(selectedFloor)!;
  const filteredEvents = useMemo(
    () => listEventsByFloor(events, selectedFloor, startHour, endHour + 1),
    [events, selectedFloor, startHour, endHour]
  );

  const heatCells = useMemo(() => {
    const raw = buildHeatmapGrid(filteredEvents, floor, gridSize);
    (raw as unknown as { radius: number }).radius = radius;
    return normalizeHeat(raw);
  }, [filteredEvents, floor, gridSize, radius]);

  const zoneStats = useMemo(
    () => aggregateZoneHeat(filteredEvents, floor),
    [filteredEvents, floor]
  );
  const sortedZones = useMemo(
    () =>
      [...zoneStats]
        .filter((z) => z.count > 0)
        .sort((a, b) => b.density - a.density)
        .slice(0, 10),
    [zoneStats]
  );
  const maxDensity = Math.max(...sortedZones.map((z) => z.density), 1);
  const maxCount = Math.max(...sortedZones.map((z) => z.count), 1);

  const getZoneName = (id: string) => {
    const z = floor.zones.find((x) => x.id === id);
    return z?.name || id;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          {FLOORS.map((f) => (
            <button
              key={f.id}
              onClick={() => setSelectedFloor(f.id)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                f.id === selectedFloor
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-800/60 text-slate-400 border border-slate-700/50 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
              {f.id}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-2 rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400">时间</span>
            <select
              value={startHour}
              onChange={(e) => setStartHour(+e.target.value)}
              className="bg-transparent text-slate-200 outline-none"
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={i} className="bg-slate-900">
                  {i}:00
                </option>
              ))}
            </select>
            <span className="text-slate-500">→</span>
            <select
              value={endHour}
              onChange={(e) => setEndHour(+e.target.value)}
              className="bg-transparent text-slate-200 outline-none"
            >
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={i} className="bg-slate-900">
                  {i}:00
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-1.5">
            <span className="text-slate-400">网格</span>
            <select
              value={gridSize}
              onChange={(e) => setGridSize(+e.target.value)}
              className="bg-transparent text-slate-200 outline-none w-14"
            >
              {[10, 15, 20, 30, 40].map((v) => (
                <option key={v} value={v} className="bg-slate-900">
                  {v}px
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-1.5">
            <span className="text-slate-400">半径</span>
            <select
              value={radius}
              onChange={(e) => setRadius(+e.target.value)}
              className="bg-transparent text-slate-200 outline-none w-16"
            >
              {[30, 45, 60, 80, 100].map((v) => (
                <option key={v} value={v} className="bg-slate-900">
                  {v}px
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-slate-200">
              {floor.name} · 区域热力 · {startHour}:00 - {endHour}:00
            </h3>
            <div className="text-xs text-slate-500 font-mono flex items-center gap-2">
              <RefreshCw className="w-3 h-3" />
              {filteredEvents.length.toLocaleString()} 个样本点
            </div>
          </div>
          <div className="relative rounded-lg overflow-hidden aspect-[5/3] bg-slate-950/60">
            <FloorMap floor={floor} showLabels={true} />
            <HeatmapLayer floor={floor} cells={heatCells} />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">热力梯度:</span>
              <div className="w-48 h-2.5 rounded bg-gradient-to-r from-cyan-400/40 via-yellow-400/70 to-orange-500" />
            </div>
            <div className="flex items-center gap-6 text-[11px] text-slate-500 font-mono">
              <span>冷区</span>
              <span>温区</span>
              <span>热区</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
          <h3 className="text-sm font-medium text-slate-200 mb-3">区域热力排行</h3>
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {sortedZones.map((z, i) => (
              <div
                key={z.zoneId}
                className="rounded-lg border border-slate-700/40 bg-slate-800/40 p-2.5"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-slate-200 flex items-center gap-1.5">
                    <span
                      className={`w-5 h-5 rounded text-[10px] flex items-center justify-center font-bold ${
                        i === 0
                          ? 'bg-orange-500/20 text-orange-400'
                          : i === 1
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : i === 2
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : 'bg-slate-700/40 text-slate-400'
                      }`}
                    >
                      {i + 1}
                    </span>
                    {getZoneName(z.zoneId)}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{z.count}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="w-10 text-slate-500">客流</span>
                    <div className="flex-1 h-1.5 bg-slate-700/50 rounded overflow-hidden">
                      <div
                        className="h-full rounded bg-gradient-to-r from-cyan-400 to-yellow-400"
                        style={{ width: `${(z.count / maxCount) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="w-10 text-slate-500">密度</span>
                    <div className="flex-1 h-1.5 bg-slate-700/50 rounded overflow-hidden">
                      <div
                        className="h-full rounded bg-gradient-to-r from-yellow-400 to-orange-500"
                        style={{ width: `${(z.density / maxDensity) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
