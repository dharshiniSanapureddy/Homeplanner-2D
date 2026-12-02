import { useEffect, useState } from "react";
import { Calculator, Check, Clock, DollarSign, Layers } from "lucide-react";
import { Badge, Button, Card } from "../components/ui/DesignSystem";
import { api } from "../services/api";
import type { CostEstimateResult, Project } from "../types/homeplanner";

interface CostEstimatorPageProps {
  project: Project;
  onUpdateProject: (proj: Project) => Promise<void>;
}

export function CostEstimatorPage({ project, onUpdateProject }: CostEstimatorPageProps) {
  const [areaSqft, setAreaSqft] = useState<number>(
    Math.max(400, project.floor_plan?.built_up_sqft || 1200)
  );
  const [floors, setFloors] = useState<number>(project.requirements.floors || 1);
  const [finishTier, setFinishTier] = useState<"Economy" | "Standard" | "Premium" | "Luxury">("Standard");
  const [cityTier, setCityTier] = useState<"Tier 1 Metro" | "Tier 2 City" | "Suburban / Town">("Tier 2 City");
  const [includeInterior, setIncludeInterior] = useState<boolean>(true);
  const [currency, setCurrency] = useState<"USD" | "INR">("USD");
  const [result, setResult] = useState<CostEstimateResult | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setAreaSqft(Math.max(400, project.floor_plan?.built_up_sqft || 1200));
    setFloors(project.requirements.floors || 1);
  }, [project.id]);

  useEffect(() => {
    let cancelled = false;
    api
      .estimateCost({
        built_up_sqft: areaSqft,
        floors,
        finish_tier: finishTier,
        city_tier: cityTier,
        include_interior: includeInterior,
        currency,
      })
      .then((res) => {
        if (!cancelled) setResult(res);
      });
    return () => {
      cancelled = true;
    };
  }, [areaSqft, floors, finishTier, cityTier, includeInterior, currency]);

  const fmt = (val: number) =>
    currency === "INR"
      ? `₹${Math.round(val).toLocaleString("en-IN")}`
      : `$${Math.round(val).toLocaleString("en-US")}`;

  const handleSaveToProject = async () => {
    if (!result) return;
    await onUpdateProject({
      ...project,
      estimated_cost: result.total_estimated_cost,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172B4D] dark:text-white">
            Construction Cost Estimator
          </h1>
          <p className="text-sm text-[#788397] dark:text-slate-400">
            Trade-by-trade budget modeling for <strong className="text-[#172B4D] dark:text-white">{project.name}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-white dark:bg-[#151E30] border border-slate-200 dark:border-slate-700">
            {(["USD", "INR"] as const).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setCurrency(cur)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  currency === cur
                    ? "bg-[#172B4D] text-white dark:bg-[#E89B52] dark:text-[#172B4D]"
                    : "text-[#526B8A]"
                }`}
              >
                {cur}
              </button>
            ))}
          </div>
          <Button variant="primary" size="sm" onClick={handleSaveToProject}>
            {saved ? <Check className="w-3.5 h-3.5 text-[#299D72]" /> : <Calculator className="w-3.5 h-3.5" />}
            {saved ? "Saved to Project" : "Save Estimate"}
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Controls Panel */}
        <Card className="lg:col-span-4 p-6 space-y-5">
          <div>
            <div className="flex justify-between text-xs font-semibold text-[#526B8A] dark:text-slate-300 mb-1.5">
              <span>Built-Up Area per Floor</span>
              <span className="font-mono-arch text-[#172B4D] dark:text-white">{areaSqft} sq.ft</span>
            </div>
            <input
              type="range"
              min={450}
              max={5000}
              step={50}
              value={areaSqft}
              onChange={(e) => setAreaSqft(Number(e.target.value))}
              className="w-full accent-[#E89B52]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
              Number of Floors
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((fl) => (
                <button
                  key={fl}
                  type="button"
                  onClick={() => setFloors(fl)}
                  className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    floors === fl
                      ? "bg-[#172B4D] text-white border-[#172B4D] dark:bg-[#E89B52] dark:text-[#172B4D]"
                      : "border-slate-200 dark:border-slate-700 text-[#526B8A]"
                  }`}
                >
                  {fl}F
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
              Specification & Finish Quality
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["Economy", "Standard", "Premium", "Luxury"] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setFinishTier(tier)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                    finishTier === tier
                      ? "border-[#E89B52] bg-[#E89B52]/12 text-[#172B4D] dark:text-white"
                      : "border-slate-200 dark:border-slate-700 text-[#788397]"
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#526B8A] dark:text-slate-300 mb-1.5">
              Location Cost Tier
            </label>
            <select
              value={cityTier}
              onChange={(e) => setCityTier(e.target.value as typeof cityTier)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm"
            >
              <option value="Tier 1 Metro">Tier 1 Metro</option>
              <option value="Tier 2 City">Tier 2 City</option>
              <option value="Suburban / Town">Suburban / Town</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setIncludeInterior(!includeInterior)}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl border cursor-pointer ${
              includeInterior
                ? "border-[#299D72] bg-[#299D72]/10"
                : "border-slate-200 dark:border-slate-700"
            }`}
          >
            <span className="text-xs font-semibold text-[#172B4D] dark:text-white">
              Include Modular Interior Finishes
            </span>
            <Badge tone={includeInterior ? "success" : "neutral"}>
              {includeInterior ? "+16% Included" : "Shell Only"}
            </Badge>
          </button>
        </Card>

        {/* Results & Breakdown */}
        <div className="lg:col-span-8 space-y-5">
          {result && (
            <>
              <div className="grid sm:grid-cols-3 gap-4">
                <Card className="p-5 border-l-4 border-l-[#E89B52]">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#788397]">
                    Estimated Total
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#172B4D] dark:text-white mt-1">
                    {fmt(result.total_estimated_cost)}
                  </div>
                  <div className="text-[11px] text-[#788397] mt-1 font-mono-arch">
                    Range: {fmt(result.min_range)} – {fmt(result.max_range)}
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#788397] flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-[#299D72]" /> Unit Rate
                  </div>
                  <div className="font-display text-2xl font-bold text-[#299D72] mt-1">
                    {fmt(result.cost_per_sqft)}
                    <span className="text-xs font-normal text-[#788397]"> / sq.ft</span>
                  </div>
                  <div className="text-[11px] text-[#788397] mt-1 font-mono-arch flex items-center gap-1">
                    <Layers className="w-3 h-3" /> {result.total_built_up_sqft.toLocaleString()} sq.ft total
                  </div>
                </Card>

                <Card className="p-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#788397] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#526B8A]" /> Timeline
                  </div>
                  <div className="font-display text-2xl font-bold text-[#172B4D] dark:text-white mt-1">
                    {result.estimated_months} Months
                  </div>
                  <div className="text-[11px] text-[#788397] mt-1">
                    Excavation to turnkey handover
                  </div>
                </Card>
              </div>

              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#172B4D] dark:text-white">
                    Trade-by-Trade Cost Breakdown
                  </h2>
                  <span className="text-xs text-[#788397]">Industry-benchmark allocation</span>
                </div>

                <div className="space-y-3.5">
                  {result.breakdown.map((item) => (
                    <div key={item.category} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <span className="font-semibold text-[#172B4D] dark:text-white">{item.category}</span>
                          <span className="text-[#788397] ml-2 hidden sm:inline">· {item.description}</span>
                        </div>
                        <div className="font-mono-arch font-semibold text-[#172B4D] dark:text-white shrink-0">
                          {fmt(item.amount)} <span className="text-[#788397] font-normal">({item.percentage}%)</span>
                        </div>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#172B4D] to-[#E89B52] dark:from-[#526B8A] dark:to-[#E89B52]"
                          style={{ width: `${Math.min(100, item.percentage * 3.1)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
