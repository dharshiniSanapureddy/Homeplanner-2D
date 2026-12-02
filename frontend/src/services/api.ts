import type {
  CostEstimateResult,
  DesignPreferences,
  DesignTemplate,
  FloorPlanData,
  HouseRequirements,
  PlotDetails,
  Project,
  User,
} from "../types/homeplanner";
import {
  computeCostLocally,
  createInitialSeedProjects,
  generateFloorPlansLocally,
  LOCAL_DESIGNS,
} from "./localFloorplanEngine";

const API_BASE = "/api";
const LOCAL_PROJECTS_KEY = "homeplanner_projects_cache";

async function safeFetch<T>(url: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${url}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function getCachedProjects(): Project[] {
  try {
    const raw = localStorage.getItem(LOCAL_PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Project[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  const seeded = createInitialSeedProjects();
  localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(seeded));
  return seeded;
}

function setCachedProjects(projects: Project[]) {
  try {
    localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(projects));
  } catch {
    // ignore storage errors
  }
}

export const api = {
  async login(email: string, password: string, remember_me: boolean): Promise<{ user: User; token: string; error?: string }> {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember_me }),
      });
      if (res.ok) {
        return await res.json();
      }
      if (res.status === 401) {
        return { user: null as unknown as User, token: "", error: "Invalid email or password." };
      }
    } catch {
      // backend offline -> local demo auth fallback
    }
    return {
      token: "hp-local-demo",
      user: {
        id: "user-demo-1",
        full_name: email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "Arjun Mehta",
        email,
        role: "Lead Homeowner",
      },
    };
  },

  async register(full_name: string, email: string, password: string): Promise<{ user: User; token: string; error?: string }> {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name, email, password }),
      });
      if (res.ok) return await res.json();
      const body = await res.json().catch(() => ({}));
      if (res.status === 400 && body.detail) {
        return { user: null as unknown as User, token: "", error: body.detail };
      }
    } catch {
      // local fallback
    }
    return {
      token: `hp-local-${Date.now()}`,
      user: {
        id: `user-${Date.now()}`,
        full_name,
        email,
        role: "Homeowner",
      },
    };
  },

  async listProjects(): Promise<Project[]> {
    const remote = await safeFetch<Project[]>("/projects");
    if (remote && remote.length > 0) {
      setCachedProjects(remote);
      return remote;
    }
    return getCachedProjects();
  },

  async createProject(payload: {
    name: string;
    status?: string;
    thumbnail?: string;
    plot: PlotDetails;
    requirements: HouseRequirements;
    preferences: DesignPreferences;
    floor_plan?: FloorPlanData;
    alternatives?: FloorPlanData[];
  }): Promise<Project> {
    const remote = await safeFetch<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (remote) {
      const cur = getCachedProjects();
      setCachedProjects([remote, ...cur.filter((p) => p.id !== remote.id)]);
      return remote;
    }
    const alts =
      payload.alternatives && payload.alternatives.length > 0
        ? payload.alternatives
        : generateFloorPlansLocally(payload.plot, payload.requirements, payload.preferences);
    const active = payload.floor_plan || alts[0];
    const cost = computeCostLocally({
      built_up_sqft: active.built_up_sqft || 1200,
      floors: payload.requirements.floors,
      finish_tier: "Standard",
      city_tier: "Tier 2 City",
      include_interior: true,
      currency: "USD",
    }).total_estimated_cost;
    const localProj: Project = {
      id: `proj-${Date.now().toString(36)}`,
      name: payload.name,
      status: payload.status || "In Studio",
      thumbnail: payload.thumbnail || "/images/style-contemporary.png",
      plot: payload.plot,
      requirements: payload.requirements,
      preferences: payload.preferences,
      floor_plan: active,
      alternatives: alts,
      estimated_cost: cost,
      updated_at: new Date().toISOString(),
    };
    const cur = getCachedProjects();
    setCachedProjects([localProj, ...cur]);
    return localProj;
  },

  async updateProject(projectId: string, patch: Partial<Project>): Promise<Project | null> {
    const remote = await safeFetch<Project>(`/projects/${projectId}`, {
      method: "PUT",
      body: JSON.stringify(patch),
    });
    const cur = getCachedProjects();
    const updated =
      remote ||
      (() => {
        const existing = cur.find((p) => p.id === projectId);
        if (!existing) return null;
        return { ...existing, ...patch, updated_at: new Date().toISOString() };
      })();
    if (updated) {
      setCachedProjects(cur.map((p) => (p.id === projectId ? updated : p)));
    }
    return updated;
  },

  async deleteProject(projectId: string): Promise<void> {
    await safeFetch(`/projects/${projectId}`, { method: "DELETE" });
    const cur = getCachedProjects();
    setCachedProjects(cur.filter((p) => p.id !== projectId));
  },

  async generateFloorPlans(
    plot: PlotDetails,
    requirements: HouseRequirements,
    preferences: DesignPreferences
  ): Promise<FloorPlanData[]> {
    const remote = await safeFetch<{ alternatives: FloorPlanData[] }>("/floorplans/generate", {
      method: "POST",
      body: JSON.stringify({ plot, requirements, preferences }),
    });
    if (remote?.alternatives?.length) return remote.alternatives;
    return generateFloorPlansLocally(plot, requirements, preferences);
  },

  async estimateCost(params: {
    built_up_sqft: number;
    floors: number;
    finish_tier: "Economy" | "Standard" | "Premium" | "Luxury";
    city_tier: "Tier 1 Metro" | "Tier 2 City" | "Suburban / Town";
    include_interior: boolean;
    currency: "USD" | "INR";
  }): Promise<CostEstimateResult> {
    const remote = await safeFetch<CostEstimateResult>("/cost-estimate", {
      method: "POST",
      body: JSON.stringify(params),
    });
    if (remote) return remote;
    return computeCostLocally(params);
  },

  async listDesigns(): Promise<DesignTemplate[]> {
    const remote = await safeFetch<DesignTemplate[]>("/designs");
    if (remote?.length) return remote;
    return LOCAL_DESIGNS;
  },

  async getOllamaStatus(): Promise<{
    connected: boolean;
    endpoint: string;
    configured_model: string;
    available_models: string[];
    mode: string;
  }> {
    const remote = await safeFetch<{
      connected: boolean;
      endpoint: string;
      configured_model: string;
      available_models: string[];
      mode: string;
    }>("/ai/status");
    if (remote) return remote;
    return {
      connected: false,
      endpoint: "http://localhost:11434",
      configured_model: "qwen2.5:7b",
      available_models: ["qwen2.5:7b", "llama3.1:8b"],
      mode: "Offline Parametric Engine (Ollama Standby)",
    };
  },
};
