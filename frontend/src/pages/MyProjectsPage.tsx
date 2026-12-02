import { BedDouble, Box, Calculator, Grid2x2, Layers, PlusCircle, Trash2 } from "lucide-react";
import { Badge, Button, Card } from "../components/ui/DesignSystem";
import type { AppRoute, Project } from "../types/homeplanner";

interface MyProjectsPageProps {
  projects: Project[];
  searchQuery: string;
  onNavigate: (route: AppRoute) => void;
  onOpenProject: (proj: Project, route?: AppRoute) => void;
  onDeleteProject: (id: string) => void;
}

export function MyProjectsPage({
  projects,
  searchQuery,
  onNavigate,
  onOpenProject,
  onDeleteProject,
}: MyProjectsPageProps) {
  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.preferences.style.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.status.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172B4D] dark:text-white">
            My Projects
          </h1>
          <p className="text-sm text-[#788397] dark:text-slate-400">
            Manage all your residential floor plans, 3D models, and cost estimates.
          </p>
        </div>
        <Button variant="accent" onClick={() => onNavigate("create-project")}>
          <PlusCircle className="w-4 h-4" /> Create New Project
        </Button>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-12 text-center space-y-3">
          <div className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
            No matching projects found
          </div>
          <p className="text-sm text-[#788397]">
            Create a new architectural project or clear your search filter.
          </p>
          <Button variant="primary" onClick={() => onNavigate("create-project")}>
            Start New Project
          </Button>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((proj) => (
            <Card key={proj.id} className="overflow-hidden flex flex-col">
              <div className="relative h-44 bg-slate-200 dark:bg-slate-800">
                <img src={proj.thumbnail} alt={proj.name} className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3">
                  <Badge tone="primary" className="bg-white/95 dark:bg-[#151E30]/95">
                    {proj.preferences.style}
                  </Badge>
                </div>
                <div className="absolute top-3 right-3">
                  <Badge
                    tone={proj.status === "Approved Plan" ? "success" : "accent"}
                    className="bg-white/95 dark:bg-[#151E30]/95"
                  >
                    {proj.status}
                  </Badge>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[#172B4D] dark:text-white">
                    {proj.name}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-[#526B8A] dark:text-slate-300">
                    <span className="font-mono-arch font-semibold">
                      {proj.plot.plot_width}×{proj.plot.plot_length} {proj.plot.unit}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-[#E89B52]" /> {proj.requirements.floors} Floors
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BedDouble className="w-3.5 h-3.5" /> {proj.requirements.bedrooms} Beds
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-[#788397] dark:text-slate-400">
                    Est. Cost: <span className="font-semibold text-[#299D72]">${Math.round(proj.estimated_cost).toLocaleString()}</span> · Updated {new Date(proj.updated_at).toLocaleDateString()}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Button variant="primary" size="sm" onClick={() => onOpenProject(proj, "studio")}>
                      <Grid2x2 className="w-3.5 h-3.5" /> Studio
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => onOpenProject(proj, "viewer-3d")}>
                      <Box className="w-3.5 h-3.5" /> 3D
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => onOpenProject(proj, "cost-estimator")}>
                      <Calculator className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(proj.id)}
                    title="Delete project"
                    className="p-2 rounded-lg text-[#788397] hover:text-[#DC5656] hover:bg-[#DC5656]/10 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
