import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  Car,
  Check,
  Compass,
  Edit3,
  Layers,
  Sparkles,
  Sun,
  Trees,
  Utensils,
  Wind,
} from "lucide-react";
import { Badge, Button, Card, StepperCounter } from "../components/ui/DesignSystem";
import type { DesignPreferences, HouseRequirements, PlotDetails } from "../types/homeplanner";

interface CreateProjectWizardProps {
  defaultUnit?: "ft" | "m";
  onCreateAndGenerate: (payload: {
    name: string;
    plot: PlotDetails;
    requirements: HouseRequirements;
    preferences: DesignPreferences;
  }) => Promise<void>;
}

const STYLES = [
  { id: "Modern", desc: "Clean geometry, flat roofs & expansive glass", img: "/images/hero-modern-house.png" },
  { id: "Contemporary", desc: "Warm timber soffits, stone & cantilevered planes", img: "/images/style-contemporary.png" },
  { id: "Traditional", desc: "Heritage courtyard, pitched roof & Vastu warmth", img: "/images/style-traditional-indian.png" },
  { id: "Minimalist", desc: "Serene Japandi lines, natural wood & calm tones", img: "/images/style-minimalist.png" },
  { id: "Luxury", desc: "Resort-scale villa, double height & pool terrace", img: "/images/style-luxury-villa.png" },
  { id: "Industrial", desc: "Exposed steel, brick textures & loft glazing", img: "/images/style-budget-friendly.png" },
];

const DIRECTIONS = ["North", "East", "South", "West"];

export function CreateProjectWizard({
  defaultUnit = "ft",
  onCreateAndGenerate,
}: CreateProjectWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [generating, setGenerating] = useState(false);

  const [projectName, setProjectName] = useState("My Dream Residence");
  const [plot, setPlot] = useState<PlotDetails>({
    plot_length: defaultUnit === "m" ? 12.2 : 40,
    plot_width: defaultUnit === "m" ? 9.1 : 30,
    unit: defaultUnit,
    plot_shape: "Rectangular",
    plot_orientation: "North",
    road_facing: "East",
  });

  const [requirements, setRequirements] = useState<HouseRequirements>({
    floors: 1,
    bedrooms: 3,
    bathrooms: 2,
    kitchen: 1,
    living_room: 1,
    dining_room: 1,
    parking_spaces: 1,
    balconies: 1,
    garden: true,
  });

  const [preferences, setPreferences] = useState<DesignPreferences>({
    style: "Modern",
    vastu_enabled: true,
    budget_range: "Standard ($120k - $180k)",
    natural_lighting: "High",
    ventilation: "Cross-Ventilation",
    open_kitchen: true,
  });

  const area = Math.round(plot.plot_length * plot.plot_width * 10) / 10;
  const areaSqft = plot.unit === "m" ? Math.round(area * 10.7639) : Math.round(area);

  // Live SVG plot scaling
  const maxDim = Math.max(plot.plot_width, plot.plot_length, 10);
  const svgW = (plot.plot_width / maxDim) * 180;
  const svgH = (plot.plot_length / maxDim) * 180;
  const rectX = (260 - svgW) / 2;
  const rectY = (240 - svgH) / 2;

  const stepsMeta = [
    { id: 1, label: "Plot Details" },
    { id: 2, label: "House Requirements" },
    { id: 3, label: "Design Preferences" },
    { id: 4, label: "Review & Generate" },
  ] as const;

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await onCreateAndGenerate({
        name: projectName.trim() || "Custom Residence Plan",
        plot,
        requirements,
        preferences,
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#172B4D] dark:text-white">
          Create New Project
        </h1>
        <p className="text-sm text-[#788397] dark:text-slate-400 mt-1">
          Specify your site geometry and living brief to synthesize tailored architectural floor plans.
        </p>
      </div>

      {/* Progress Stepper */}
      <Card className="p-4 sm:p-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stepsMeta.map((s) => {
            const done = step > s.id;
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? "border-[#E89B52] bg-[#E89B52]/10"
                    : done
                    ? "border-[#299D72]/40 bg-[#299D72]/8"
                    : "border-slate-200 dark:border-slate-800 opacity-75"
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    done
                      ? "bg-[#299D72] text-white"
                      : active
                      ? "bg-[#172B4D] text-white dark:bg-[#E89B52] dark:text-[#172B4D]"
                      : "bg-slate-200 dark:bg-slate-700 text-[#526B8A] dark:text-slate-300"
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : s.id}
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-[#788397] font-semibold">
                    Step {s.id}
                  </div>
                  <div className="text-xs font-bold text-[#172B4D] dark:text-white truncate">
                    {s.label}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Step 1: Plot Details */}
      {step === 1 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 p-6 space-y-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
                Project Name
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g., Oakridge 30×40 Residence"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm focus:outline-none focus:ring-2 focus:ring-[#E89B52]"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
                  Plot Width ({plot.unit})
                </label>
                <input
                  type="number"
                  min={12}
                  max={400}
                  value={plot.plot_width}
                  onChange={(e) => setPlot({ ...plot, plot_width: Math.max(10, Number(e.target.value) || 10) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm font-mono-arch focus:outline-none focus:ring-2 focus:ring-[#E89B52]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
                  Plot Length ({plot.unit})
                </label>
                <input
                  type="number"
                  min={12}
                  max={400}
                  value={plot.plot_length}
                  onChange={(e) => setPlot({ ...plot, plot_length: Math.max(10, Number(e.target.value) || 10) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm font-mono-arch focus:outline-none focus:ring-2 focus:ring-[#E89B52]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
                  Measurement Unit
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#0D1422] border border-slate-200 dark:border-slate-700">
                  {(["ft", "m"] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => {
                        if (plot.unit === u) return;
                        const factor = u === "m" ? 0.3048 : 3.28084;
                        setPlot({
                          ...plot,
                          unit: u,
                          plot_width: Math.round(plot.plot_width * factor * 10) / 10,
                          plot_length: Math.round(plot.plot_length * factor * 10) / 10,
                        });
                      }}
                      className={`py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        plot.unit === u
                          ? "bg-[#172B4D] text-white dark:bg-[#E89B52] dark:text-[#172B4D]"
                          : "text-[#526B8A] dark:text-slate-400"
                      }`}
                    >
                      {u === "ft" ? "Feet (ft)" : "Metres (m)"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
                  Plot Shape
                </label>
                <select
                  value={plot.plot_shape}
                  onChange={(e) => setPlot({ ...plot, plot_shape: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm"
                >
                  <option>Rectangular</option>
                  <option>Square</option>
                  <option>Corner Plot</option>
                  <option>L-Shaped</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
                  Plot Orientation
                </label>
                <select
                  value={plot.plot_orientation}
                  onChange={(e) => setPlot({ ...plot, plot_orientation: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm"
                >
                  {DIRECTIONS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
                  Road-Facing Direction
                </label>
                <select
                  value={plot.road_facing}
                  onChange={(e) => setPlot({ ...plot, road_facing: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm"
                >
                  {DIRECTIONS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* Live Plot Boundary Preview */}
          <Card className="lg:col-span-5 p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#788397]">
                  Live Plot Preview
                </div>
                <div className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
                  {area} {plot.unit}² <span className="text-xs font-normal text-[#788397]">({areaSqft} sq.ft)</span>
                </div>
              </div>
              <Badge tone="accent">
                <Compass className="w-3.5 h-3.5" /> {plot.road_facing} Road
              </Badge>
            </div>

            <div className="rounded-2xl bg-[#F7F8FA] dark:bg-[#0D1422] border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-center">
              <svg viewBox="0 0 260 255" className="w-full max-w-[260px] h-auto">
                {/* Road strip along bottom/edge */}
                <rect x="20" y={rectY + svgH + 8} width="220" height="16" rx="4" fill="#526B8A" opacity="0.22" />
                <text x="130" y={rectY + svgH + 19} textAnchor="middle" fontSize="8" fill="#526B8A" fontWeight="700">
                  ACCESS ROAD ({plot.road_facing.toUpperCase()} FACING)
                </text>

                {/* Plot rectangle */}
                <rect
                  x={rectX}
                  y={rectY}
                  width={svgW}
                  height={svgH}
                  rx={plot.plot_shape === "Corner Plot" ? 10 : 2}
                  fill="#E8F0FA"
                  stroke="#172B4D"
                  strokeWidth="2.5"
                />
                {/* Setback dashed zone */}
                <rect
                  x={rectX + 8}
                  y={rectY + 8}
                  width={Math.max(10, svgW - 16)}
                  height={Math.max(10, svgH - 16)}
                  fill="none"
                  stroke="#E89B52"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                />
                {/* Dimension labels */}
                <text x="130" y={rectY - 6} textAnchor="middle" fontSize="10" fill="#172B4D" fontWeight="700">
                  {plot.plot_width} {plot.unit}
                </text>
                <text
                  x={rectX - 10}
                  y="120"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#172B4D"
                  fontWeight="700"
                  transform={`rotate(-90 ${rectX - 10} 120)`}
                >
                  {plot.plot_length} {plot.unit}
                </text>
                <text x="130" y="122" textAnchor="middle" fontSize="9.5" fill="#526B8A" fontWeight="600">
                  {plot.plot_shape}
                </text>
              </svg>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Step 2: House Requirements */}
      {step === 2 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6 space-y-6">
            <div>
              <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
                Configure Rooms & Spatial Program
              </h2>
              <p className="text-xs text-[#788397] dark:text-slate-400">
                Adjust room counts to match your family size and lifestyle needs.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <StepperCounter
                label="Number of Floors"
                value={requirements.floors}
                min={1}
                max={4}
                onChange={(v) => setRequirements({ ...requirements, floors: v })}
                icon={<Layers className="w-4 h-4" />}
              />
              <StepperCounter
                label="Bedrooms"
                value={requirements.bedrooms}
                min={1}
                max={8}
                onChange={(v) => setRequirements({ ...requirements, bedrooms: v })}
                icon={<BedDouble className="w-4 h-4" />}
              />
              <StepperCounter
                label="Bathrooms"
                value={requirements.bathrooms}
                min={1}
                max={8}
                onChange={(v) => setRequirements({ ...requirements, bathrooms: v })}
                icon={<Bath className="w-4 h-4" />}
              />
              <StepperCounter
                label="Kitchens"
                value={requirements.kitchen}
                min={1}
                max={3}
                onChange={(v) => setRequirements({ ...requirements, kitchen: v })}
                icon={<Utensils className="w-4 h-4" />}
              />
              <StepperCounter
                label="Living Rooms"
                value={requirements.living_room}
                min={1}
                max={3}
                onChange={(v) => setRequirements({ ...requirements, living_room: v })}
              />
              <StepperCounter
                label="Dining Rooms"
                value={requirements.dining_room}
                min={0}
                max={2}
                onChange={(v) => setRequirements({ ...requirements, dining_room: v })}
              />
              <StepperCounter
                label="Parking Spaces"
                value={requirements.parking_spaces}
                min={0}
                max={4}
                onChange={(v) => setRequirements({ ...requirements, parking_spaces: v })}
                icon={<Car className="w-4 h-4" />}
              />
              <StepperCounter
                label="Balconies"
                value={requirements.balconies}
                min={0}
                max={6}
                onChange={(v) => setRequirements({ ...requirements, balconies: v })}
              />

              <button
                type="button"
                onClick={() => setRequirements({ ...requirements, garden: !requirements.garden })}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                  requirements.garden
                    ? "border-[#299D72] bg-[#299D72]/10"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#1B273D]/60"
                }`}
              >
                <span className="flex items-center gap-2.5 text-sm font-medium text-[#202938] dark:text-slate-100">
                  <Trees className="w-4 h-4 text-[#299D72]" />
                  Front / Pocket Garden
                </span>
                <Badge tone={requirements.garden ? "success" : "neutral"}>
                  {requirements.garden ? "Included" : "None"}
                </Badge>
              </button>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Step 3: Design Preferences */}
      {step === 3 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <Card className="p-6 space-y-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#172B4D] dark:text-white">
                Select Architectural Style
              </h2>
              <p className="text-xs text-[#788397] dark:text-slate-400">
                Choose the aesthetic language for your 2D spatial proportions and 3D massing.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {STYLES.map((st) => {
                const selected = preferences.style === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setPreferences({ ...preferences, style: st.id })}
                    className={`rounded-2xl overflow-hidden border text-left transition-all cursor-pointer ${
                      selected
                        ? "border-[#E89B52] ring-2 ring-[#E89B52]/30"
                        : "border-slate-200 dark:border-slate-800 hover:border-slate-300"
                    }`}
                  >
                    <div className="relative h-28">
                      <img src={st.img} alt={st.id} className="w-full h-full object-cover" />
                      {selected && (
                        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#E89B52] text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                    <div className="p-3.5 bg-white dark:bg-[#151E30]">
                      <div className="font-display font-bold text-sm text-[#172B4D] dark:text-white">
                        {st.id}
                      </div>
                      <div className="text-xs text-[#788397] dark:text-slate-400 mt-0.5">{st.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
                Budget Range
              </label>
              <select
                value={preferences.budget_range}
                onChange={(e) => setPreferences({ ...preferences, budget_range: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm"
              >
                <option>Budget ($75k - $120k)</option>
                <option>Standard ($120k - $180k)</option>
                <option>Premium ($180k - $280k)</option>
                <option>Luxury ($300k+)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <Sun className="w-3.5 h-3.5 text-[#E89B52]" /> Natural Lighting
              </label>
              <select
                value={preferences.natural_lighting}
                onChange={(e) => setPreferences({ ...preferences, natural_lighting: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm"
              >
                <option>High</option>
                <option>Balanced</option>
                <option>Shaded / Thermal</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5 flex items-center gap-1">
                <Wind className="w-3.5 h-3.5 text-[#526B8A]" /> Ventilation
              </label>
              <select
                value={preferences.ventilation}
                onChange={(e) => setPreferences({ ...preferences, ventilation: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm"
              >
                <option>Cross-Ventilation</option>
                <option>Courtyard Stack</option>
                <option>Mechanical + Natural</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setPreferences({ ...preferences, vastu_enabled: !preferences.vastu_enabled })}
              className={`sm:col-span-1 flex items-center justify-between p-3.5 rounded-xl border cursor-pointer ${
                preferences.vastu_enabled
                  ? "border-[#299D72] bg-[#299D72]/10"
                  : "border-slate-200 dark:border-slate-800"
              }`}
            >
              <span className="text-sm font-medium flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#299D72]" /> Vastu Preferences
              </span>
              <Badge tone={preferences.vastu_enabled ? "success" : "neutral"}>
                {preferences.vastu_enabled ? "Enabled" : "Off"}
              </Badge>
            </button>

            <button
              type="button"
              onClick={() => setPreferences({ ...preferences, open_kitchen: !preferences.open_kitchen })}
              className={`sm:col-span-1 flex items-center justify-between p-3.5 rounded-xl border cursor-pointer ${
                preferences.open_kitchen
                  ? "border-[#E89B52] bg-[#E89B52]/10"
                  : "border-slate-200 dark:border-slate-800"
              }`}
            >
              <span className="text-sm font-medium flex items-center gap-2">
                <Utensils className="w-4 h-4 text-[#E89B52]" /> Open Kitchen Plan
              </span>
              <Badge tone={preferences.open_kitchen ? "accent" : "neutral"}>
                {preferences.open_kitchen ? "Open" : "Closed"}
              </Badge>
            </button>
          </Card>
        </motion.div>
      )}

      {/* Step 4: Review */}
      {step === 4 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <Badge tone="accent" className="mb-2">Project Summary</Badge>
                <h2 className="font-display text-2xl font-bold text-[#172B4D] dark:text-white">
                  {projectName || "Custom Residence"}
                </h2>
              </div>
              <Button variant="accent" size="lg" onClick={handleGenerate} disabled={generating}>
                <Sparkles className="w-4 h-4" />
                {generating ? "Generating Floor Plans..." : "Generate Design"}
              </Button>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              <div className="p-4 rounded-2xl bg-[#F7F8FA] dark:bg-[#0D1422] border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#526B8A]">Plot Details</span>
                  <button type="button" onClick={() => setStep(1)} className="text-xs text-[#E89B52] font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                </div>
                <div className="text-sm space-y-1">
                  <div>Dimensions: <strong className="font-mono-arch">{plot.plot_width} × {plot.plot_length} {plot.unit}</strong></div>
                  <div>Area: <strong>{areaSqft} sq.ft</strong></div>
                  <div>Shape: <strong>{plot.plot_shape}</strong></div>
                  <div>Road Facing: <strong>{plot.road_facing}</strong> ({plot.plot_orientation} Orient.)</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F7F8FA] dark:bg-[#0D1422] border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#526B8A]">House Requirements</span>
                  <button type="button" onClick={() => setStep(2)} className="text-xs text-[#E89B52] font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                </div>
                <div className="text-sm space-y-1">
                  <div>Floors: <strong>{requirements.floors}</strong> · Bedrooms: <strong>{requirements.bedrooms}</strong></div>
                  <div>Bathrooms: <strong>{requirements.bathrooms}</strong> · Kitchens: <strong>{requirements.kitchen}</strong></div>
                  <div>Living: <strong>{requirements.living_room}</strong> · Dining: <strong>{requirements.dining_room}</strong></div>
                  <div>Parking: <strong>{requirements.parking_spaces}</strong> · Balconies: <strong>{requirements.balconies}</strong> · Garden: <strong>{requirements.garden ? "Yes" : "No"}</strong></div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#F7F8FA] dark:bg-[#0D1422] border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#526B8A]">Design Preferences</span>
                  <button type="button" onClick={() => setStep(3)} className="text-xs text-[#E89B52] font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                </div>
                <div className="text-sm space-y-1">
                  <div>Style: <strong>{preferences.style}</strong></div>
                  <div>Vastu: <strong>{preferences.vastu_enabled ? "Vastu Aligned" : "Standard"}</strong></div>
                  <div>Budget: <strong>{preferences.budget_range}</strong></div>
                  <div>Kitchen: <strong>{preferences.open_kitchen ? "Open Concept" : "Closed"}</strong> · Light: <strong>{preferences.natural_lighting}</strong></div>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="outline"
          onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : 1))}
          disabled={step === 1}
        >
          <ArrowLeft className="w-4 h-4" /> Previous
        </Button>

        {step < 4 ? (
          <Button
            variant="primary"
            onClick={() => setStep((s) => ((s + 1) as 1 | 2 | 3 | 4))}
          >
            Continue <ArrowRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button variant="accent" size="lg" onClick={handleGenerate} disabled={generating}>
            <Sparkles className="w-4 h-4" />
            {generating ? "Synthesizing 3 Plans..." : "Generate Design"}
          </Button>
        )}
      </div>
    </div>
  );
}
