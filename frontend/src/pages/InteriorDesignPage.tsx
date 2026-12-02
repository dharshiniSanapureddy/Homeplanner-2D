import { useState } from "react";
import { Check, Palette, Sparkles } from "lucide-react";
import { Badge, Button, Card } from "../components/ui/DesignSystem";
import type { Project } from "../types/homeplanner";

interface InteriorDesignPageProps {
  project: Project;
  onUpdateProject: (proj: Project) => Promise<void>;
}

const INTERIOR_SCHEMES = [
  {
    id: "int-nordic",
    name: "Warm Nordic Minimalist",
    style: "Minimalist",
    room: "Living & Dining",
    image: "/images/style-minimalist.png",
    swatches: ["#F7F8FA", "#D9C5B2", "#788397", "#172B4D"],
    materials: ["White Oak Engineered Wood", "Matte Limewash Plaster", "Brushed Brass Hardware"],
    estAddon: "$18,500",
  },
  {
    id: "int-modern-luxe",
    name: "Architectural Slate & Cedar",
    style: "Modern",
    room: "Great Room & Kitchen",
    image: "/images/hero-modern-house.png",
    swatches: ["#172B4D", "#E89B52", "#FFFFFF", "#526B8A"],
    materials: ["Quartz Waterfall Island", "Fluted Cedar Wall Panels", "Recessed Linear LEDs"],
    estAddon: "$26,000",
  },
  {
    id: "int-contemporary",
    name: "Urban Travertine Suite",
    style: "Contemporary",
    room: "Master Bedroom",
    image: "/images/style-contemporary.png",
    swatches: ["#EFECE6", "#B69D82", "#3A4759", "#E89B52"],
    materials: ["Honed Travertine Tile", "Upholstered Linen Headboard", "Smoked Glass Wardrobes"],
    estAddon: "$14,200",
  },
  {
    id: "int-heritage",
    name: "Teak & Terracotta Courtyard",
    style: "Traditional",
    room: "Verandah & Pooja",
    image: "/images/style-traditional-indian.png",
    swatches: ["#8F3F26", "#D9A86C", "#F6EFE6", "#299D72"],
    materials: ["Seasoned Burma Teak", "Athangudi Patterned Tiles", "Brass Hanging Lamps"],
    estAddon: "$21,000",
  },
  {
    id: "int-villa",
    name: "Mediterranean Limestone Resort",
    style: "Luxury",
    room: "Living & Pool Terrace",
    image: "/images/style-luxury-villa.png",
    swatches: ["#F4EFE8", "#C8B8A2", "#526B8A", "#299D72"],
    materials: ["Natural Limestone Slabs", "Custom Walnut Millwork", "Acoustic Timber Ceilings"],
    estAddon: "$39,000",
  },
  {
    id: "int-smart",
    name: "Smart Budget Crisp Studio",
    style: "Modern",
    room: "Whole-Home Package",
    image: "/images/style-budget-friendly.png",
    swatches: ["#FFFFFF", "#E2E8F0", "#E89B52", "#202938"],
    materials: ["Vitrified Matte Flooring", "Modular HDHMR Cabinetry", "Warm 3000K Spotlights"],
    estAddon: "$12,800",
  },
];

export function InteriorDesignPage({ project, onUpdateProject }: InteriorDesignPageProps) {
  const [filterStyle, setFilterStyle] = useState<string>("All");
  const [appliedId, setAppliedId] = useState<string | null>(null);

  const styles = ["All", "Modern", "Contemporary", "Minimalist", "Traditional", "Luxury"];
  const visible =
    filterStyle === "All"
      ? INTERIOR_SCHEMES
      : INTERIOR_SCHEMES.filter((s) => s.style === filterStyle);

  const handleApply = async (scheme: (typeof INTERIOR_SCHEMES)[number]) => {
    await onUpdateProject({
      ...project,
      preferences: { ...project.preferences, style: scheme.style },
    });
    setAppliedId(scheme.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#172B4D] dark:text-white">
            Interior Design Inspiration
          </h1>
          <p className="text-sm text-[#788397] dark:text-slate-400">
            Curated material palettes and finish packages for <strong className="text-[#172B4D] dark:text-white">{project.name}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {styles.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStyle(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                filterStyle === st
                  ? "bg-[#172B4D] text-white border-[#172B4D] dark:bg-[#E89B52] dark:text-[#172B4D]"
                  : "border-slate-200 dark:border-slate-700 text-[#526B8A] dark:text-slate-300"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {visible.map((scheme) => {
          const isApplied = appliedId === scheme.id;
          return (
            <Card key={scheme.id} className="overflow-hidden flex flex-col">
              <div className="relative h-44">
                <img src={scheme.image} alt={scheme.name} className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3">
                  <Badge tone="primary" className="bg-white/95 dark:bg-[#151E30]/95">
                    {scheme.room}
                  </Badge>
                </div>
                <div className="absolute top-3 right-3">
                  <Badge tone="accent" className="bg-white/95 dark:bg-[#151E30]/95">
                    Est. {scheme.estAddon}
                  </Badge>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#172B4D] dark:text-white">
                      {scheme.name}
                    </h3>
                    <span className="text-[11px] font-semibold text-[#526B8A]">{scheme.style}</span>
                  </div>

                  {/* Color Swatches */}
                  <div className="flex items-center gap-2 mt-3">
                    <Palette className="w-3.5 h-3.5 text-[#788397]" />
                    {scheme.swatches.map((hex) => (
                      <span
                        key={hex}
                        title={hex}
                        className="w-6 h-6 rounded-full border border-slate-200 dark:border-slate-700 shadow-xs"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>

                  <ul className="mt-3 space-y-1 text-xs text-[#788397] dark:text-slate-400">
                    {scheme.materials.map((m) => (
                      <li key={m}>• {m}</li>
                    ))}
                  </ul>
                </div>

                <Button
                  variant={isApplied ? "secondary" : "primary"}
                  size="sm"
                  className="w-full"
                  onClick={() => handleApply(scheme)}
                >
                  {isApplied ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Applied to {project.name}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" /> Apply Style to Project
                    </>
                  )}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
