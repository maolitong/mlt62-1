import { useMemo, useState } from 'react';
import { ShoppingCart, ArrowRightLeft, Trophy, Layers } from 'lucide-react';
import { useMallStore } from '../store/mallStore';
import { FLOORS, getFloor } from '../services/mockData';
import { listPathsByFloor } from '../services/dataSource';
import { computeStoreStats, sortStoresBy } from '../algorithms/conversion';
import StoreConversion from '../components/StoreConversion';

type SortKey = 'passBy' | 'enter' | 'conversion' | 'dwell';

export default function StorePage() {
  const { paths, selectedFloor, setSelectedFloor } = useMallStore();
  const [sortKey, setSortKey] = useState<SortKey>('conversion');
  const floor = getFloor(selectedFloor)!;
  const floorPaths = useMemo(
    () => listPathsByFloor(paths, selectedFloor),
    [paths, selectedFloor]
  );

  const stats = useMemo(() => computeStoreStats(floorPaths, selectedFloor), [
    floorPaths,
    selectedFloor,
  ]);
  const sortedStats = useMemo(() => sortStoresBy(stats, sortKey), [stats, sortKey]);

  const totalPassBy = stats.reduce((s, x) => s + x.passByCount, 0);
  const totalEnter = stats.reduce((s, x) => s + x.enterCount, 0);
  const avgConv = totalPassBy > 0 ? totalEnter / totalPassBy : 0;
  const avgDwell =
    stats.length > 0
      ? stats.reduce((s, x) => s + x.avgDwellMinutes, 0) / stats.length
      : 0;

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: 'conversion', label: '转化率' },
    { key: 'passBy', label: '门前客流' },
    { key: 'enter', label: '进店客流' },
    { key: 'dwell', label: '停留时长' },
  ];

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
              {f.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-slate-700/50 bg-slate-800/50 px-3 py-1.5 text-xs">
          <Trophy className="w-3.5 h-3.5 text-yellow-400" />
          <span className="text-slate-400">排序方式</span>
          {sortOptions.map((o) => (
            <button
              key={o.key}
              onClick={() => setSortKey(o.key)}
              className={`px-2 py-0.5 rounded transition-all ${
                sortKey === o.key
                  ? 'bg-yellow-500/20 text-yellow-300'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-cyan-500/15 to-cyan-500/5 p-4">
          <div className="text-xs text-slate-400 mb-1">总门前客流</div>
          <div className="text-2xl font-bold font-mono text-cyan-300">
            {totalPassBy.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">人 · 累计经过店铺门口</div>
        </div>
        <div className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-yellow-500/15 to-yellow-500/5 p-4">
          <div className="text-xs text-slate-400 mb-1">总进店客流</div>
          <div className="text-2xl font-bold font-mono text-yellow-300">
            {totalEnter.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">人 · 实际进入店铺</div>
        </div>
        <div className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-emerald-500/15 to-emerald-500/5 p-4">
          <div className="text-xs text-slate-400 mb-1">楼层平均转化率</div>
          <div className="text-2xl font-bold font-mono text-emerald-300">
            {(avgConv * 100).toFixed(1)}%
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            <ArrowRightLeft className="w-3 h-3" />
            进店 / 门前
          </div>
        </div>
        <div className="rounded-xl border border-slate-700/50 bg-gradient-to-br from-orange-500/15 to-orange-500/5 p-4">
          <div className="text-xs text-slate-400 mb-1">平均停留时长</div>
          <div className="text-2xl font-bold font-mono text-orange-300">
            {avgDwell.toFixed(1)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">分钟 · 已进店顾客</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
          <h3 className="text-sm font-medium text-slate-200 flex items-center gap-2 mb-3">
            <ShoppingCart className="w-4 h-4 text-cyan-400" />
            {floor.name} · 店铺门前转化率分析
          </h3>
          <StoreConversion stats={sortedStats} />
        </div>

        <div className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-4">
          <h3 className="text-sm font-medium text-slate-200 flex items-center gap-2 mb-3">
            <Trophy className="w-4 h-4 text-yellow-400" />
            分类客流统计
          </h3>
          <CategoryBreakdown stats={stats} />
        </div>
      </div>
    </div>
  );
}

function CategoryBreakdown({ stats }: { stats: ReturnType<typeof computeStoreStats> }) {
  const groups = useMemo(() => {
    const m: Record<string, { passBy: number; enter: number; dwell: number; count: number }> = {};
    for (const s of stats) {
      const store = FLOORS.flatMap((f) => f.stores).find((x) => x.id === s.storeId);
      const cat = store?.category || '其他';
      if (!m[cat]) m[cat] = { passBy: 0, enter: 0, dwell: 0, count: 0 };
      m[cat].passBy += s.passByCount;
      m[cat].enter += s.enterCount;
      m[cat].dwell += s.avgDwellMinutes;
      m[cat].count++;
    }
    return Object.entries(m)
      .map(([cat, v]) => ({
        category: cat,
        passBy: v.passBy,
        enter: v.enter,
        conversion: v.passBy > 0 ? v.enter / v.passBy : 0,
        avgDwell: v.count > 0 ? v.dwell / v.count : 0,
        count: v.count,
      }))
      .sort((a, b) => b.passBy - a.passBy);
  }, [stats]);
  const maxPass = Math.max(...groups.map((g) => g.passBy), 1);

  return (
    <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
      {groups.map((g) => (
        <div
          key={g.category}
          className="rounded-lg border border-slate-700/40 bg-slate-800/40 p-2.5"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm text-slate-200 font-medium">{g.category}</span>
            <span className="text-[10px] text-slate-500 font-mono">{g.count} 家店</span>
          </div>
          <div className="h-2 bg-slate-700/50 rounded overflow-hidden mb-1.5">
            <div
              className="h-full rounded bg-gradient-to-r from-cyan-400 to-yellow-400"
              style={{ width: `${(g.passBy / maxPass) * 100}%` }}
            />
          </div>
          <div className="grid grid-cols-3 gap-1 text-[10px] font-mono">
            <div>
              <div className="text-slate-500">客流</div>
              <div className="text-cyan-300">{g.passBy}</div>
            </div>
            <div>
              <div className="text-slate-500">转化率</div>
              <div
                className={
                  g.conversion >= 0.3 ? 'text-emerald-300' : 'text-yellow-300'
                }
              >
                {(g.conversion * 100).toFixed(0)}%
              </div>
            </div>
            <div>
              <div className="text-slate-500">停留</div>
              <div className="text-orange-300">{g.avgDwell.toFixed(1)}分</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
