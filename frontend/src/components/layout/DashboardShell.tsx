import React, { useState } from "react";
import {
  Bell,
  Box,
  Calculator,
  Compass,
  FolderKanban,
  Grid2x2,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  PlusCircle,
  Search,
  Settings,
  X,
} from "lucide-react";
import { BrandLogo, Button, ThemeToggle } from "../ui/DesignSystem";
import type { AppRoute, Project, User } from "../../types/homeplanner";

interface DashboardShellProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  user: User;
  onLogout: () => void;
  dark: boolean;
  onToggleTheme: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeProject: Project | null;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AppRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "projects", label: "My Projects", icon: FolderKanban },
  { id: "create-project", label: "Create New Project", icon: PlusCircle },
  { id: "studio", label: "Floor Plan Studio", icon: Grid2x2 },
  { id: "viewer-3d", label: "3D Visualization", icon: Box },
  { id: "interiors", label: "Interior Design", icon: Palette },
  { id: "cost-estimator", label: "Cost Estimator", icon: Calculator },
  { id: "explore", label: "Explore Designs", icon: Compass },
  { id: "settings", label: "Settings", icon: Settings },
];

export function DashboardShell({
  activeRoute,
  onNavigate,
  user,
  onLogout,
  dark,
  onToggleTheme,
  searchQuery,
  onSearchChange,
  activeProject,
  children,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800">
        <button type="button" onClick={() => onNavigate("dashboard")} className="cursor-pointer">
          <BrandLogo size="sm" />
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#526B8A]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {activeProject && (
        <div className="mx-3 mt-4 p-3 rounded-xl bg-[#172B4D]/6 dark:bg-[#1B273D] border border-slate-200/80 dark:border-slate-700/70">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#788397] dark:text-slate-400">
            Active Project
          </div>
          <div className="text-xs font-bold text-[#172B4D] dark:text-white truncate mt-0.5">
            {activeProject.name}
          </div>
          <div className="text-[11px] font-mono-arch text-[#E89B52] mt-0.5">
            {activeProject.plot.plot_width}×{activeProject.plot.plot_length} {activeProject.plot.unit} · {activeProject.requirements.floors}F
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? "bg-[#172B4D] text-white shadow-sm dark:bg-[#E89B52] dark:text-[#172B4D] font-semibold"
                  : "text-[#526B8A] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-[#172B4D] dark:hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#1B273D]/60 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#172B4D] dark:bg-[#E89B52] text-white dark:text-[#172B4D] flex items-center justify-center text-xs font-bold shrink-0">
            {user.full_name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-[#202938] dark:text-white truncate">{user.full_name}</div>
            <div className="text-[11px] text-[#788397] dark:text-slate-400 truncate">{user.email}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#788397] hover:text-[#DC5656] hover:bg-[#DC5656]/8 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F8FA] dark:bg-[#0D1422] text-[#202938] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:block w-64 shrink-0 bg-white dark:bg-[#151E30] border-r border-slate-200/80 dark:border-slate-800 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 max-w-[82vw] bg-white dark:bg-[#151E30] h-full shadow-2xl z-10">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="no-print sticky top-0 z-30 h-16 bg-white/90 dark:bg-[#151E30]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block truncate">
              <div className="font-display text-sm md:text-base font-bold text-[#172B4D] dark:text-white truncate">
                Welcome Back! Let's Build Something Beautiful.
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="relative hidden md:block w-60">
              <Search className="w-4 h-4 text-[#788397] absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search projects or designs..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-xs focus:outline-none focus:ring-2 focus:ring-[#E89B52]"
              />
            </div>

            <Button variant="accent" size="sm" onClick={() => onNavigate("create-project")} className="hidden sm:inline-flex">
              <PlusCircle className="w-3.5 h-3.5" />
              New Project
            </Button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151E30] text-[#526B8A] dark:text-slate-300 hover:text-[#172B4D] relative cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="w-2 h-2 rounded-full bg-[#E89B52] absolute top-1.5 right-1.5" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-[#151E30] border border-slate-200 dark:border-slate-700 shadow-xl p-4 z-50 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#172B4D] dark:text-white">Studio Activity</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-[#788397] hover:text-[#172B4D]"
                    >
                      Close
                    </button>
                  </div>
                  <div className="text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-[#1B273D]">
                    <div className="font-semibold text-[#172B4D] dark:text-white">3 Layout Variants Ready</div>
                    <div className="text-[#788397] dark:text-slate-400 mt-0.5">
                      Open Floor Plan Studio to compare Option A, B, and C.
                    </div>
                  </div>
                  <div className="text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-[#1B273D]">
                    <div className="font-semibold text-[#299D72]">Local Engine Connected</div>
                    <div className="text-[#788397] dark:text-slate-400 mt-0.5">
                      PostgreSQL & Ollama integration configured with zero external API keys.
                    </div>
                  </div>
                </div>
              )}
            </div>

            <ThemeToggle dark={dark} onToggle={onToggleTheme} />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
