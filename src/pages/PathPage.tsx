import { useMemo } from 'react';
import { GitBranch, Clock, Route } from 'lucide-react';
import { useMallStore } from '../store/mallStore';
import { getFloor, FLOORS } from '../services/mockData';
import { listPathsByFloor } from '../services/dataSource';
import { buildSankeyFromPaths, countFrequentPaths } from '../algorithms/pathAnalysis';
import { computeDwellDistribution } from '../algorithms/dwellTime';
import SankeyChart from '../components/SankeyChart';
import PathFrequency from '../components/PathFrequency';
import DwellHistogram from '../components/DwellHistogram';

export default function PathPage() {
  const { paths, selectedFloor, setSelectedFloor } = useMallStore();
  const floor = getFloor(selectedFloor)!;
  const floorPaths = useMemo(
    () => listPathsByFloor(paths, selectedFloor),
    [paths, selectedFloor]
  );

  const storeNameMap: Record<string, string> = useMemo(() => {
    const m: Record<string, string> = {};
    for (const f of FLOORS) for (const s of f.stores) m[s.id] = s.name;
    return m;
  }, []);

  const sankey = useMemo(
    () => buildSankeyFromPaths(floorPaths.slice(0, 200), storeNameMap),
    [floorPaths, storeNameMap]
  );

  const frequent = useMemo(() => countFrequentPaths(floorPaths, 2, 12), [floorPaths]);
  const dwellDist = useMemo(() => computeDwellDistribution(paths), [paths]);

  return (
    <div className="space-y-4">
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
            {f.name}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-slate-200 flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-yellow-400" />
            {floor.name} · 客流流向 Sankey 图（入口 → 店铺 → 出口）
          </h3>
          <div className="text-xs text-slate-500 font-mono">
            {floorPaths.length} 条访客路径
          </div>
        </div>
        <SankeyChart nodes={sankey.nodes} links={sankey.links} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
          <h3 className="text-sm font-medium text-slate-200 flex items-center gap-2 mb-3">
            <Route className="w-4 h-4 text-cyan-400" />
            热门路径 Top {frequent.length}
          </h3>
          <PathFrequency paths={frequent} />
        </div>

        <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
          <h3 className="text-sm font-medium text-slate-200 flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-emerald-400" />
            访客停留时长分布
          </h3>
          <DwellHistogram buckets={dwellDist} />
        </div>
      </div>
    </div>
  );
}
