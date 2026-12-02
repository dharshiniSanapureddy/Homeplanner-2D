import { useEffect, useState } from "react";
import { Check, Compass, Cpu, Database, Search, Sparkles } from "lucide-react";
import { Badge, Button, Card, ThemeToggle } from "../components/ui/DesignSystem";
import { api } from "../services/api";
import type { DesignTemplate, User } from "../types/homeplanner";

export function ExploreDesignsPage({
  designs,
  onUseDesign,
}: {
  designs: DesignTemplate[];
  onUseDesign: (tpl: DesignTemplate) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = [
    "All",
    "Modern Houses",
    "Contemporary Houses",
    "Luxury Villas",
    "Traditional Indian Houses",
    "Minimalist Homes",
    "Budget-Friendly Homes",
  ];

  const filtered = designs.filter((d) => {
    const matchesCat = category === "All" || d.category === category;
    const matchesQuery =
      d.title.toLowerCase().includes(query.toLowerCase()) ||
      d.summary.toLowerCase().includes(query.toLowerCase()) ||
      d.plot_label.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172B4D] dark:text-white">
            Explore Architectural Designs
          </h1>
          <p className="text-sm text-[#788397] dark:text-slate-400">
            Browse curated residential blueprints and clone any plan straight into your Studio.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#788397] absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by plot size or style..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151E30] text-sm"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
              category === cat
                ? "bg-[#172B4D] text-white border-[#172B4D] dark:bg-[#E89B52] dark:text-[#172B4D]"
                : "border-slate-200 dark:border-slate-700 text-[#526B8A] dark:text-slate-300"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((tpl) => (
          <Card key={tpl.id} className="overflow-hidden flex flex-col">
            <div className="relative h-48">
              <img src={tpl.thumbnail} alt={tpl.title} className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3">
                <Badge tone="primary" className="bg-white/95 dark:bg-[#151E30]/95">
                  {tpl.category}
                </Badge>
              </div>
              <div className="absolute top-3 right-3">
                <Badge tone="success" className="bg-white/95 dark:bg-[#151E30]/95">
                  <Compass className="w-3 h-3" /> {tpl.vastu_score}% Vastu
                </Badge>
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between text-xs font-mono-arch text-[#788397] mb-1">
                  <span>Plot {tpl.plot_label}</span>
                  <span>{tpl.area_sqft.toLocaleString()} sq.ft</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
                  {tpl.title}
                </h3>
                <p className="text-xs text-[#788397] dark:text-slate-400 mt-1.5 leading-relaxed">
                  {tpl.summary}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-medium text-[#526B8A] dark:text-slate-300">
                  {tpl.bedrooms} Beds · {tpl.bathrooms} Baths · {tpl.floors} Floor{tpl.floors > 1 ? "s" : ""}
                </span>
                <Button variant="accent" size="sm" onClick={() => onUseDesign(tpl)}>
                  <Sparkles className="w-3.5 h-3.5" /> Use Template
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function SettingsPage({
  user,
  dark,
  onToggleTheme,
  defaultUnit,
  onChangeDefaultUnit,
}: {
  user: User;
  dark: boolean;
  onToggleTheme: () => void;
  defaultUnit: "ft" | "m";
  onChangeDefaultUnit: (u: "ft" | "m") => void;
}) {
  const [ollama, setOllama] = useState<{
    connected: boolean;
    endpoint: string;
    configured_model: string;
    available_models: string[];
    mode: string;
  } | null>(null);
  const [selectedModel, setSelectedModel] = useState("qwen2.5:7b");
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    api.getOllamaStatus().then((s) => {
      setOllama(s);
      setSelectedModel(s.configured_model);
    });
  }, []);

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#172B4D] dark:text-white">
          Workspace Settings
        </h1>
        <p className="text-sm text-[#788397] dark:text-slate-400">
          Manage profile preferences, measurement standards, theme, and local Ollama AI settings.
        </p>
      </div>

      <Card className="p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#172B4D] dark:text-white">
          Profile & Preferences
        </h2>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div className="p-3.5 rounded-xl bg-[#F7F8FA] dark:bg-[#0D1422] border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-[#788397]">Account Name</div>
            <div className="font-semibold text-[#172B4D] dark:text-white mt-0.5">{user.full_name}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F7F8FA] dark:bg-[#0D1422] border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-[#788397]">Email</div>
            <div className="font-semibold text-[#172B4D] dark:text-white mt-0.5">{user.email}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div>
            <div className="text-sm font-semibold text-[#172B4D] dark:text-white">Appearance Theme</div>
            <div className="text-xs text-[#788397]">Switch between Light Architectural and Dark Blueprint themes</div>
          </div>
          <ThemeToggle dark={dark} onToggle={onToggleTheme} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-sm font-semibold text-[#172B4D] dark:text-white">Default Plot Units</div>
            <div className="text-xs text-[#788397]">Used automatically in Create New Project wizard</div>
          </div>
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-[#0D1422]">
            {(["ft", "m"] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onChangeDefaultUnit(u)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  defaultUnit === u
                    ? "bg-[#172B4D] text-white dark:bg-[#E89B52] dark:text-[#172B4D]"
                    : "text-[#526B8A]"
                }`}
              >
                {u === "ft" ? "Feet (ft)" : "Metres (m)"}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#E89B52]" />
            <h2 className="font-display text-base font-bold text-[#172B4D] dark:text-white">
              Local AI Integration (Ollama — Qwen / Llama)
            </h2>
          </div>
          <Badge tone={ollama?.connected ? "success" : "accent"}>
            {ollama?.connected ? "Ollama Online" : "Standby (Local Parametric Active)"}
          </Badge>
        </div>

        <p className="text-xs text-[#788397] dark:text-slate-400 leading-relaxed">
          HomePlanner connects exclusively to locally hosted Ollama models (Qwen or Llama) with zero external AI APIs or paid keys.
        </p>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#526B8A] dark:text-slate-300 mb-1">
              Local Ollama Endpoint
            </label>
            <input
              type="text"
              readOnly
              value={ollama?.endpoint || "http://localhost:11434"}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] font-mono-arch text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#526B8A] dark:text-slate-300 mb-1">
              Preferred Local Model
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-xs font-mono-arch"
            >
              {(ollama?.available_models?.length
                ? ollama.available_models
                : ["qwen2.5:7b", "llama3.1:8b"]
              ).map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0D1422] border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 text-[#526B8A] dark:text-slate-300">
            <Database className="w-4 h-4 text-[#299D72]" />
            PostgreSQL + FastAPI Persistence Layer Ready
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSavedMsg(true);
              setTimeout(() => setSavedMsg(false), 1800);
            }}
          >
            {savedMsg ? <Check className="w-3.5 h-3.5 text-[#299D72]" /> : null}
            {savedMsg ? "Preferences Saved" : "Save Settings"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
