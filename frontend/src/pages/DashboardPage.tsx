import { motion } from "framer-motion";
import {
  ArrowRight,
  BedDouble,
  Box,
  Calculator,
  Clock,
  Compass,
  Grid2x2,
  Layers,
  PlusCircle,
} from "lucide-react";
import { Badge, Button, Card } from "../components/ui/DesignSystem";
import type { AppRoute, DesignTemplate, Project } from "../types/homeplanner";

interface DashboardPageProps {
  projects: Project[];
  designs: DesignTemplate[];
  searchQuery: string;
  onNavigate: (route: AppRoute) => void;
  onOpenProject: (proj: Project, route?: AppRoute) => void;
  onUseDesign: (tpl: DesignTemplate) => void;
}

export function DashboardPage({
  projects,
  designs,
  searchQuery,
  onNavigate,
  onOpenProject,
  onUseDesign,
}: DashboardPageProps) {
  const filteredProjects = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.preferences.style.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const quickActions = [
    {
      title: "Create New Project",
      desc: "Start a guided 4-step plot & house brief",
      icon: PlusCircle,
      accent: "bg-[#E89B52] text-white",
      onClick: () => onNavigate("create-project"),
    },
    {
      title: "Generate Floor Plan",
      desc: "Compare 3 smart 2D layout alternatives",
      icon: Grid2x2,
      accent: "bg-[#172B4D] text-white dark:bg-[#E89B52] dark:text-[#172B4D]",
      onClick: () => onNavigate("studio"),
    },
    {
      title: "Explore 3D Designs",
      desc: "Inspect live Three.js architectural massing",
      icon: Box,
      accent: "bg-[#526B8A] text-white",
      onClick: () => onNavigate("viewer-3d"),
    },
    {
      title: "Estimate Construction Cost",
      desc: "Calculate trade-by-trade project budgets",
      icon: Calculator,
      accent: "bg-[#299D72] text-white",
      onClick: () => onNavigate("cost-estimator"),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Quick Actions */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
            Quick Actions
          </h2>
          <span className="text-xs text-[#788397] dark:text-slate-400">
            {projects.length} Active Architectural Projects
          </span>
        </div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <motion.div key={qa.title} whileHover={{ y: -3 }}>
                <Card
                  onClick={qa.onClick}
                  className="p-5 hover:border-[#E89B52]/70 transition-all h-full flex items-start gap-4"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${qa.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-[#172B4D] dark:text-white">
                      {qa.title}
                    </h3>
                    <p className="text-xs text-[#788397] dark:text-slate-400 mt-1 leading-relaxed">
                      {qa.desc}
                    </p>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Recent Projects */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              Recent Projects
            </h2>
            <p className="text-xs text-[#788397] dark:text-slate-400">
              Click any project to resume editing in Floor Plan Studio or preview in 3D
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onNavigate("projects")}>
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {filteredProjects.slice(0, 4).map((proj) => (
            <Card key={proj.id} className="overflow-hidden flex flex-col">
              <div className="relative h-36 bg-slate-200 dark:bg-slate-800">
                <img
                  src={proj.thumbnail}
                  alt={proj.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2.5 right-2.5">
                  <Badge
                    tone={
                      proj.status === "Approved Plan"
                        ? "success"
                        : proj.status === "In Studio"
                        ? "accent"
                        : "primary"
                    }
                    className="bg-white/95 dark:bg-[#151E30]/95 shadow-sm"
                  >
                    {proj.status}
                  </Badge>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="font-display font-bold text-sm text-[#172B4D] dark:text-white truncate">
                    {proj.name}
                  </h3>
                  <div className="mt-2 grid grid-cols-2 gap-y-1.5 text-xs text-[#526B8A] dark:text-slate-300">
                    <span className="font-mono-arch">
                      {proj.plot.plot_width}×{proj.plot.plot_length} {proj.plot.unit}
                    </span>
                    <span className="inline-flex items-center gap-1 justify-end">
                      <Layers className="w-3.5 h-3.5 text-[#E89B52]" /> {proj.requirements.floors} Floor{proj.requirements.floors > 1 ? "s" : ""}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BedDouble className="w-3.5 h-3.5 text-[#526B8A]" /> {proj.requirements.bedrooms} Beds
                    </span>
                    <span className="inline-flex items-center gap-1 justify-end text-[#788397]">
                      <Clock className="w-3 h-3" /> {new Date(proj.updated_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1"
                    onClick={() => onOpenProject(proj, "studio")}
                  >
                    2D Studio
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenProject(proj, "viewer-3d")}
                  >
                    3D
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Recommended Design Inspiration */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
              Design Inspiration
            </h2>
            <p className="text-xs text-[#788397] dark:text-slate-400">
              Recommended architectural templates ready to customize
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onNavigate("explore")}>
            Explore Library <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {designs.slice(0, 3).map((tpl) => (
            <Card key={tpl.id} className="overflow-hidden flex flex-col">
              <div className="relative h-40">
                <img src={tpl.thumbnail} alt={tpl.title} className="w-full h-full object-cover" />
                <div className="absolute bottom-2.5 left-2.5">
                  <Badge tone="primary" className="bg-white/95 dark:bg-[#151E30]/95">
                    {tpl.category}
                  </Badge>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-[#172B4D] dark:text-white truncate">
                    {tpl.title}
                  </div>
                  <div className="text-xs text-[#788397] dark:text-slate-400 mt-0.5 flex items-center gap-2">
                    <span className="font-mono-arch">{tpl.plot_label}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-[#299D72] font-medium">
                      <Compass className="w-3 h-3" /> {tpl.vastu_score}% Vastu
                    </span>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => onUseDesign(tpl)}>
                  Use Plan
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
