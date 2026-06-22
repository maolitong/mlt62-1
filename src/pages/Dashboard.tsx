import { useMemo } from 'react';
import {
  Users,
  Clock,
  TrendingUp,
  MapPin,
  Building2,
  Navigation,
  ShoppingBag,
  BarChart3,
  AlertTriangle,
} from 'lucide-react';
import { useMallStore } from '../store/mallStore';
import { FLOORS, getFloor } from '../services/mockData';
import { listEventsByFloor, listPathsByFloor } from '../services/dataSource';
import {
  hourlyVisitorCounts,
  detectPeakHours,
  totalUniqueVisitors,
  currentlyInVenue,
} from '../algorithms/peakDetection';
import { averageDwell } from '../algorithms/dwellTime';
import { buildHeatmapGrid, normalizeHeat } from '../algorithms/heatmap';
import FloorMap from '../components/FloorMap';
import HeatmapLayer from '../components/HeatmapLayer';
import PeakTimeline from '../components/PeakTimeline';

export default function Dashboard() {
  const {
    events,
    paths,
    selectedFloor,
    selectedHour,
    setSelectedFloor,
    setSelectedHour,
  } = useMallStore();

  const floor = getFloor(selectedFloor)!;
  const floorEvents = useMemo(
    () => listEventsByFloor(events, selectedFloor),
    [events, selectedFloor]
  );
  const floorPaths = useMemo(
    () => listPathsByFloor(paths, selectedFloor),
    [paths, selectedFloor]
  );

  const hourly = useMemo(() => hourlyVisitorCounts(events), [events]);
  const peaks = useMemo(() => detectPeakHours(hourly, 2, 3), [hourly]);
  const totalVisitors = useMemo(() => totalUniqueVisitors(events), [events]);
  const currentPeople = useMemo(
    () => currentlyInVenue(events, selectedHour),
    [events, selectedHour]
  );
  const avgDwell = useMemo(() => averageDwell(paths), [paths]);
  const peakCount = Math.max(...hourly.map((h) => h.count), 0);

  const heatCells = useMemo(() => {
    const hourEvents = floorEvents.filter(
      (e) => Math.floor(e.timestamp / 3600000) % 24 === selectedHour
    );
    return normalizeHeat(buildHeatmapGrid(hourEvents, floor));
  }, [floorEvents, floor, selectedHour]);

  const kpis = [
    {
      label: '今日总客流',
      value: totalVisitors.toLocaleString(),
      unit: '人次',
      icon: Users,
      trend: '+12.4%',
      color: 'text-cyan-400',
      bg: 'from-cyan-500/20 to-cyan-500/5',
      border: 'border-cyan-500/30',
    },
    {
      label: '当前在馆',
      value: currentPeople.toLocaleString(),
      unit: '人',
      icon: MapPin,
      trend: selectedHour + ':00',
      color: 'text-yellow-400',
      bg: 'from-yellow-500/20 to-yellow-500/5',
      border: 'border-yellow-500/30',
    },
    {
      label: '平均停留',
      value: avgDwell.toFixed(1),
      unit: '分钟',
      icon: Clock,
      trend: '+3.2 min',
      color: 'text-emerald-400',
      bg: 'from-emerald-500/20 to-emerald-500/5',
      border: 'border-emerald-500/30',
    },
    {
      label: '峰值客流',
      value: peakCount.toLocaleString(),
      unit: '人/时',
      icon: TrendingUp,
      trend: peaks[0] ? `${peaks[0].startHour}:00 起` : '-',
      color: 'text-orange-400',
      bg: 'from-orange-500/20 to-orange-500/5',
      border: 'border-orange-500/30',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className={`relative overflow-hidden rounded-xl border ${k.border} bg-gradient-to-br ${k.bg} p-4 backdrop-blur-sm`}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-slate-400 mb-1">{k.label}</div>
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-3xl font-bold font-mono ${k.color}`}>
                    {k.value}
                  </span>
                  <span className="text-xs text-slate-500">{k.unit}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1 font-mono">{k.trend}</div>
              </div>
              <k.icon className={`w-9 h-9 ${k.color} opacity-60`} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        {FLOORS.map((f) => (
          <button
            key={f.id}
            onClick={() => setSelectedFloor(f.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              f.id === selectedFloor
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'bg-slate-800/60 text-slate-400 border border-slate-700/50 hover:text-slate-200 hover:border-slate-600'
            }`}
          >
            <Building2 className="w-4 h-4 inline mr-1.5 -mt-0.5" />
            {f.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-slate-200 flex items-center gap-2">
              <Navigation className="w-4 h-4 text-cyan-400" />
              {floor.name} · 客流热力图 · {selectedHour}:00
            </h3>
            <div className="text-xs text-slate-500 font-mono">
              网格 {floor.width}×{floor.height}
            </div>
          </div>
          <div className="relative rounded-lg overflow-hidden aspect-[5/3] bg-slate-950/60">
            <FloorMap floor={floor} showLabels={false} />
            <HeatmapLayer floor={floor} cells={heatCells} />
          </div>
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-1">
              <div className="w-32 h-3 rounded bg-gradient-to-r from-cyan-400 via-yellow-400 to-orange-500" />
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-500 font-mono">
              <span>低密度</span>
              <span>高密度</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4 space-y-4">
          <h3 className="text-sm font-medium text-slate-200 flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-yellow-400" />
            {floor.name} · TOP 店铺
          </h3>
          <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
            {floor.stores.slice(0, 8).map((s, i) => (
              <div
                key={s.id}
                className="flex items-center justify-between text-xs py-1.5 px-2 rounded hover:bg-slate-800/60"
              >
                <span className="flex items-center gap-2">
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
                  <span className="text-slate-300">{s.name}</span>
                </span>
                <span className="text-slate-500 font-mono">{s.category}</span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-slate-700/50">
            <div className="text-xs text-slate-500 mb-1 flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" />
              楼层数据概览
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded bg-slate-800/40 p-2">
                <div className="text-slate-500">区域数</div>
                <div className="text-slate-200 font-mono text-sm">{floor.zones.length}</div>
              </div>
              <div className="rounded bg-slate-800/40 p-2">
                <div className="text-slate-500">店铺数</div>
                <div className="text-slate-200 font-mono text-sm">{floor.stores.length}</div>
              </div>
              <div className="rounded bg-slate-800/40 p-2">
                <div className="text-slate-500">出入口</div>
                <div className="text-slate-200 font-mono text-sm">{floor.exits.length}</div>
              </div>
              <div className="rounded bg-slate-800/40 p-2">
                <div className="text-slate-500">实时路径</div>
                <div className="text-slate-200 font-mono text-sm">{floorPaths.length}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-slate-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
            24 小时客流分布 · 高峰时段识别
          </h3>
          <div className="text-xs text-slate-500 font-mono">
            当前: <span className="text-yellow-400">{selectedHour}:00</span>
          </div>
        </div>
        <PeakTimeline
          hourly={hourly}
          peaks={peaks}
          currentHour={selectedHour}
          onHourClick={setSelectedHour}
        />
      </div>
    </div>
  );
}
