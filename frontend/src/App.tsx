import { useEffect, useState } from "react";
import { DashboardShell } from "./components/layout/DashboardShell";
import { api } from "./services/api";
import { generateFloorPlansLocally, LOCAL_DESIGNS } from "./services/localFloorplanEngine";
import type {
  AppRoute,
  DesignPreferences,
  DesignTemplate,
  FloorPlanData,
  HouseRequirements,
  PlotDetails,
  Project,
  User,
} from "./types/homeplanner";
import { LandingPage } from "./pages/LandingPage";
import { AuthPage } from "./pages/AuthPages";
import { DashboardPage } from "./pages/DashboardPage";
import { MyProjectsPage } from "./pages/MyProjectsPage";
import { CreateProjectWizard } from "./pages/CreateProjectWizard";
import { FloorPlanStudio } from "./pages/FloorPlanStudio";
import { Viewer3DPage } from "./pages/Viewer3DPage";
import { InteriorDesignPage } from "./pages/InteriorDesignPage";
import { CostEstimatorPage } from "./pages/CostEstimatorPage";
import { ExploreDesignsPage, SettingsPage } from "./pages/ExploreAndSettingsPages";

export function App() {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem("hp_theme") === "dark";
    } catch {
      return false;
    }
  });

  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem("hp_user");
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  });

  const [route, setRoute] = useState<AppRoute>(() => (user ? "dashboard" : "landing"));
  const [projects, setProjects] = useState<Project[]>([]);
  const [designs, setDesigns] = useState<DesignTemplate[]>(LOCAL_DESIGNS);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [defaultUnit, setDefaultUnit] = useState<"ft" | "m">("ft");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("hp_theme", dark ? "dark" : "light");
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    api.listDesigns().then(setDesigns);
    api.listProjects().then((list) => {
      setProjects(list);
      if (list.length > 0 && !activeProjectId) {
        setActiveProjectId(list[0].id);
      }
    });
  }, []);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  const handleAuthSuccess = (loggedUser: User) => {
    setUser(loggedUser);
    try {
      localStorage.setItem("hp_user", JSON.stringify(loggedUser));
    } catch {
      // ignore
    }
    setRoute("dashboard");
  };

  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem("hp_user");
    } catch {
      // ignore
    }
    setRoute("landing");
  };

  const handleOpenProject = (proj: Project, nextRoute: AppRoute = "studio") => {
    setActiveProjectId(proj.id);
    setRoute(nextRoute);
  };

  const handleCreateAndGenerate = async (payload: {
    name: string;
    plot: PlotDetails;
    requirements: HouseRequirements;
    preferences: DesignPreferences;
  }) => {
    const alts = await api.generateFloorPlans(
      payload.plot,
      payload.requirements,
      payload.preferences
    );
    const created = await api.createProject({
      name: payload.name,
      status: "In Studio",
      thumbnail:
        payload.preferences.style === "Traditional"
          ? "/images/style-traditional-indian.png"
          : payload.preferences.style === "Minimalist"
          ? "/images/style-minimalist.png"
          : payload.preferences.style === "Luxury"
          ? "/images/style-luxury-villa.png"
          : "/images/style-contemporary.png",
      plot: payload.plot,
      requirements: payload.requirements,
      preferences: payload.preferences,
      floor_plan: alts[0],
      alternatives: alts,
    });
    setProjects((prev) => [created, ...prev]);
    setActiveProjectId(created.id);
    setRoute("studio");
  };

  const handleUseDesignTemplate = async (tpl: DesignTemplate) => {
    // Ensure user enters workspace seamlessly if triggered from landing page
    if (!user) {
      const guestUser: User = {
        id: "user-demo-1",
        full_name: "Arjun Mehta",
        email: "arjun@homeplanner.io",
        role: "Lead Homeowner",
      };
      setUser(guestUser);
    }
    const alts = generateFloorPlansLocally(
      tpl.spec.plot,
      tpl.spec.requirements,
      tpl.spec.preferences
    );
    const created = await api.createProject({
      name: tpl.title,
      status: "In Studio",
      thumbnail: tpl.thumbnail,
      plot: tpl.spec.plot,
      requirements: tpl.spec.requirements,
      preferences: tpl.spec.preferences,
      floor_plan: alts[0],
      alternatives: alts,
    });
    setProjects((prev) => [created, ...prev]);
    setActiveProjectId(created.id);
    setRoute("studio");
  };

  const handleUpdateProject = async (updated: Project) => {
    const saved = await api.updateProject(updated.id, updated);
    const finalProj = saved || updated;
    setProjects((prev) => prev.map((p) => (p.id === finalProj.id ? finalProj : p)));
  };

  const handleDeleteProject = async (id: string) => {
    await api.deleteProject(id);
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (activeProjectId === id) {
        setActiveProjectId(next[0]?.id || null);
      }
      return next;
    });
  };

  const handleRegenerateAlternatives = async (proj: Project): Promise<FloorPlanData[]> => {
    const alts = await api.generateFloorPlans(proj.plot, proj.requirements, proj.preferences);
    await handleUpdateProject({ ...proj, alternatives: alts });
    return alts;
  };

  if (route === "landing") {
    return (
      <LandingPage
        dark={dark}
        onToggleTheme={() => setDark((d) => !d)}
        onNavigate={setRoute}
        designs={designs}
        onUseDesign={handleUseDesignTemplate}
      />
    );
  }

  if (route === "login" || route === "register") {
    return (
      <AuthPage
        mode={route}
        onNavigate={setRoute}
        onSuccess={handleAuthSuccess}
      />
    );
  }

  const currentUser: User = user || {
    id: "user-demo-1",
    full_name: "Arjun Mehta",
    email: "arjun@homeplanner.io",
    role: "Lead Homeowner",
  };

  return (
    <DashboardShell
      activeRoute={route}
      onNavigate={setRoute}
      user={currentUser}
      onLogout={handleLogout}
      dark={dark}
      onToggleTheme={() => setDark((d) => !d)}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      activeProject={activeProject}
    >
      {route === "dashboard" && (
        <DashboardPage
          projects={projects}
          designs={designs}
          searchQuery={searchQuery}
          onNavigate={setRoute}
          onOpenProject={handleOpenProject}
          onUseDesign={handleUseDesignTemplate}
        />
      )}

      {route === "projects" && (
        <MyProjectsPage
          projects={projects}
          searchQuery={searchQuery}
          onNavigate={setRoute}
          onOpenProject={handleOpenProject}
          onDeleteProject={handleDeleteProject}
        />
      )}

      {route === "create-project" && (
        <CreateProjectWizard
          defaultUnit={defaultUnit}
          onCreateAndGenerate={handleCreateAndGenerate}
        />
      )}

      {route === "studio" && activeProject && (
        <FloorPlanStudio
          project={activeProject}
          onUpdateProject={handleUpdateProject}
          onRegenerateAlternatives={handleRegenerateAlternatives}
          onNavigate={setRoute}
        />
      )}

      {route === "viewer-3d" && activeProject && (
        <Viewer3DPage project={activeProject} onNavigate={setRoute} />
      )}

      {route === "interiors" && activeProject && (
        <InteriorDesignPage
          project={activeProject}
          onUpdateProject={handleUpdateProject}
        />
      )}

      {route === "cost-estimator" && activeProject && (
        <CostEstimatorPage
          project={activeProject}
          onUpdateProject={handleUpdateProject}
        />
      )}

      {route === "explore" && (
        <ExploreDesignsPage
          designs={designs}
          onUseDesign={handleUseDesignTemplate}
        />
      )}

      {route === "settings" && (
        <SettingsPage
          user={currentUser}
          dark={dark}
          onToggleTheme={() => setDark((d) => !d)}
          defaultUnit={defaultUnit}
          onChangeDefaultUnit={setDefaultUnit}
        />
      )}
    </DashboardShell>
  );
}

export default App;
