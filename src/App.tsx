import { BrowserRouter as Router, Routes, Route as RouterRoute, NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Flame,
  Route as RouteIcon,
  ShoppingBag,
  ArrowLeftRight,
  AlertTriangle,
  Radio,
  Clock,
  Building2,
} from "lucide-react";
import Dashboard from "@/pages/Dashboard";
import HeatmapPage from "@/pages/HeatmapPage";
import PathPage from "@/pages/PathPage";
import StorePage from "@/pages/StorePage";
import ComparePage from "@/pages/ComparePage";
import SimPage from "@/pages/SimPage";

const navItems = [
  { path: "/", label: "总览", icon: LayoutDashboard },
  { path: "/heatmap", label: "热力分析", icon: Flame },
  { path: "/paths", label: "动线分析", icon: RouteIcon },
  { path: "/stores", label: "店铺分析", icon: ShoppingBag },
  { path: "/compare", label: "活动对比", icon: ArrowLeftRight },
  { path: "/sim", label: "异常模拟", icon: AlertTriangle },
];

function AppShell() {
  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, "0")}:${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;

  return (
    <div className="flex min-h-screen">
      {/* 左侧导航 */}
      <aside className="w-60 shrink-0 border-r border-mall-border/60 bg-mall-bg/80 backdrop-blur-md flex flex-col">
        <div className="px-5 py-5 border-b border-mall-border/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 via-yellow-400 to-orange-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Building2 className="w-5 h-5 text-slate-900" />
            </div>
            <div>
              <div className="text-[15px] font-bold text-slate-100 font-display">
                MallFlow
              </div>
              <div className="text-[10px] text-slate-500 mono">客流热力 · 动线分析</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `group flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-inner shadow-cyan-500/10"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent"
                }`
              }
            >
              <item.icon
                className={`w-4.5 h-4.5 w-[18px] h-[18px] ${
                  navItems[0].path ? "" : ""
                }`}
              />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-mall-border/50 space-y-2">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/40 border border-slate-700/40">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-[11px] text-slate-400 mono">
              24 路摄像头 · 在线
            </span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/40 border border-slate-700/40">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span className="text-[11px] text-slate-400 mono">
              128 个 Wi-Fi Probe
            </span>
          </div>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 shrink-0 border-b border-mall-border/60 bg-mall-bg/70 backdrop-blur-md flex items-center justify-between px-6">
          <div>
            <h1 className="text-base font-semibold text-slate-100 font-display">
              商场客流热力与动线分析系统
            </h1>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-400 mono">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{timeStr}</span>
            </div>
            <div className="h-4 w-px bg-slate-700/60" />
            <div>运营管理员 · 运营中心</div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-6">
          <Routes>
            <RouterRoute path="/" element={<Dashboard />} />
            <RouterRoute path="/heatmap" element={<HeatmapPage />} />
            <RouterRoute path="/paths" element={<PathPage />} />
            <RouterRoute path="/stores" element={<StorePage />} />
            <RouterRoute path="/compare" element={<ComparePage />} />
            <RouterRoute path="/sim" element={<SimPage />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}
