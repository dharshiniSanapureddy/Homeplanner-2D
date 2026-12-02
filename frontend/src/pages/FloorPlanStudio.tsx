import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BedDouble,
  Box,
  Check,
  Compass,
  DoorOpen,
  Download,
  FileText,
  Grid2x2,
  Layers,
  Maximize2,
  MousePointer,
  Plus,
  Redo2,
  Ruler,
  Save,
  Sparkles,
  Square,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Badge, Button, Card } from "../components/ui/DesignSystem";
import { ROOM_COLORS } from "../services/localFloorplanEngine";
import type {
  AppRoute,
  CustomWall,
  FloorPlanData,
  FurnitureElement,
  OpeningElement,
  Project,
  RoomElement,
} from "../types/homeplanner";

interface FloorPlanStudioProps {
  project: Project;
  onUpdateProject: (updated: Project) => Promise<void>;
  onRegenerateAlternatives: (proj: Project) => Promise<FloorPlanData[]>;
  onNavigate: (route: AppRoute) => void;
}

type ToolMode = "select" | "wall" | "door" | "window" | "measure";
type Selection =
  | { kind: "room"; id: string }
  | { kind: "opening"; id: string }
  | { kind: "furniture"; id: string }
  | { kind: "wall"; id: string }
  | null;

const PX_PER_FT = 16;

const ROOM_TEMPLATES = [
  { type: "bedroom", label: "Bedroom", w: 11, h: 12 },
  { type: "living", label: "Living Room", w: 14, h: 12 },
  { type: "kitchen", label: "Kitchen", w: 10, h: 9 },
  { type: "bathroom", label: "Bathroom", w: 6, h: 7 },
  { type: "dining", label: "Dining", w: 10, h: 10 },
  { type: "balcony", label: "Balcony", w: 10, h: 5 },
  { type: "parking", label: "Parking Bay", w: 10, h: 15 },
  { type: "pooja", label: "Pooja / Study", w: 7, h: 7 },
];

const FURNITURE_TEMPLATES = [
  { kind: "bed", label: "Queen Bed", w: 5.5, h: 6.5 },
  { kind: "sofa", label: "L-Sofa", w: 7.0, h: 3.0 },
  { kind: "dining_table", label: "Dining Set", w: 5.5, h: 3.5 },
  { kind: "kitchen_counter", label: "Counter", w: 7.0, h: 2.2 },
  { kind: "wardrobe", label: "Wardrobe", w: 4.5, h: 1.8 },
  { kind: "car", label: "Car", w: 6.0, h: 12.5 },
];

export function FloorPlanStudio({
  project,
  onUpdateProject,
  onRegenerateAlternatives,
  onNavigate,
}: FloorPlanStudioProps) {
  const [plan, setPlan] = useState<FloorPlanData>(project.floor_plan);
  const [alternatives, setAlternatives] = useState<FloorPlanData[]>(
    project.alternatives?.length ? project.alternatives : [project.floor_plan]
  );
  const [history, setHistory] = useState<FloorPlanData[]>([]);
  const [future, setFuture] = useState<FloorPlanData[]>([]);
  const [activeFloor, setActiveFloor] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1.05);
  const [tool, setTool] = useState<ToolMode>("select");
  const [selection, setSelection] = useState<Selection>(null);
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [generating, setGenerating] = useState(false);

  // Interactive measurement & wall drawing
  const [measureStart, setMeasureStart] = useState<{ x: number; y: number } | null>(null);
  const [measureEnd, setMeasureEnd] = useState<{ x: number; y: number } | null>(null);
  const [wallStart, setWallStart] = useState<{ x: number; y: number } | null>(null);
  const [cursorFt, setCursorFt] = useState<{ x: number; y: number } | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragState = useRef<{
    kind: "move-room" | "resize-room" | "move-furniture" | "move-opening";
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    snapshot: FloorPlanData;
  } | null>(null);

  useEffect(() => {
    setPlan(project.floor_plan);
    setAlternatives(project.alternatives?.length ? project.alternatives : [project.floor_plan]);
    setHistory([]);
    setFuture([]);
    setSelection(null);
    setActiveFloor(1);
  }, [project.id]);

  const snap = (v: number) => Math.round(v * 2) / 2;

  const commitPlan = (next: FloorPlanData, pushHistory = true) => {
    if (pushHistory) {
      setHistory((h) => [...h.slice(-24), plan]);
      setFuture([]);
    }
    const builtUp = Math.round(
      next.rooms.filter((r) => r.type !== "garden").reduce((s, r) => s + r.width * r.height, 0)
    );
    setPlan({ ...next, built_up_sqft: builtUp });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [plan, ...f]);
    setPlan(prev);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, plan]);
    setPlan(next);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdateProject({
        ...project,
        floor_plan: plan,
        alternatives: alternatives.map((a) => (a.id === plan.id ? plan : a)),
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2200);
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerate = async () => {
    setGenerating(true);
    try {
      const nextAlts = await onRegenerateAlternatives(project);
      setAlternatives(nextAlts);
      setShowAlternatives(true);
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectAlternative = (alt: FloorPlanData) => {
    commitPlan(alt, true);
    setSelection(null);
    setShowAlternatives(false);
  };

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.name.toLowerCase().replace(/\s+/g, "-")}-floorplan.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    window.print();
  };

  const clientToFeet = (clientX: number, clientY: number) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const viewW = (plan.plot_width_ft + 6) * PX_PER_FT;
    const viewH = (plan.plot_length_ft + 6) * PX_PER_FT;
    const svgX = ((clientX - rect.left) / rect.width) * viewW;
    const svgY = ((clientY - rect.top) / rect.height) * viewH;
    return {
      x: snap(svgX / PX_PER_FT - 3),
      y: snap(svgY / PX_PER_FT - 3),
    };
  };

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (dragState.current) return;
    const pt = clientToFeet(e.clientX, e.clientY);

    if (tool === "door" || tool === "window") {
      const newOp: OpeningElement = {
        id: `op-${Date.now()}`,
        kind: tool,
        floor: activeFloor,
        x: Math.max(0, Math.min(plan.plot_width_ft - 3, pt.x - 1.5)),
        y: Math.max(0, Math.min(plan.plot_length_ft, pt.y)),
        width: tool === "door" ? 3.2 : 4.2,
        orientation: "horizontal",
        swing: "in-right",
      };
      commitPlan({ ...plan, openings: [...plan.openings, newOp] });
      setSelection({ kind: "opening", id: newOp.id });
      setTool("select");
      return;
    }

    if (tool === "wall") {
      if (!wallStart) {
        setWallStart(pt);
      } else {
        const newWall: CustomWall = {
          id: `wall-${Date.now()}`,
          floor: activeFloor,
          x1: wallStart.x,
          y1: wallStart.y,
          x2: pt.x,
          y2: pt.y,
          thickness: 0.75,
        };
        commitPlan({ ...plan, walls: [...(plan.walls || []), newWall] });
        setWallStart(null);
        setSelection({ kind: "wall", id: newWall.id });
        setTool("select");
      }
      return;
    }

    if (tool === "measure") {
      if (!measureStart || measureEnd) {
        setMeasureStart(pt);
        setMeasureEnd(null);
      } else {
        setMeasureEnd(pt);
      }
      return;
    }

    if (e.target === svgRef.current) {
      setSelection(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = clientToFeet(e.clientX, e.clientY);
    setCursorFt(pt);
    const ds = dragState.current;
    if (!ds) return;

    const dx = snap(pt.x - ds.startX);
    const dy = snap(pt.y - ds.startY);

    if (ds.kind === "move-room") {
      const rooms = ds.snapshot.rooms.map((r) =>
        r.id === ds.id
          ? {
              ...r,
              x: Math.max(0, Math.min(plan.plot_width_ft - r.width, snap(ds.origX + dx))),
              y: Math.max(0, Math.min(plan.plot_length_ft - r.height, snap(ds.origY + dy))),
            }
          : r
      );
      setPlan({ ...ds.snapshot, rooms });
    } else if (ds.kind === "resize-room") {
      const rooms = ds.snapshot.rooms.map((r) =>
        r.id === ds.id
          ? {
              ...r,
              width: Math.max(3, Math.min(plan.plot_width_ft - r.x, snap(ds.origW + dx))),
              height: Math.max(3, Math.min(plan.plot_length_ft - r.y, snap(ds.origH + dy))),
            }
          : r
      );
      setPlan({ ...ds.snapshot, rooms });
    } else if (ds.kind === "move-furniture") {
      const furniture = ds.snapshot.furniture.map((f) =>
        f.id === ds.id ? { ...f, x: snap(ds.origX + dx), y: snap(ds.origY + dy) } : f
      );
      setPlan({ ...ds.snapshot, furniture });
    } else if (ds.kind === "move-opening") {
      const openings = ds.snapshot.openings.map((o) =>
        o.id === ds.id ? { ...o, x: snap(ds.origX + dx), y: snap(ds.origY + dy) } : o
      );
      setPlan({ ...ds.snapshot, openings });
    }
  };

  const handlePointerUp = () => {
    if (!dragState.current) return;
    const snapBefore = dragState.current.snapshot;
    dragState.current = null;
    setHistory((h) => [...h.slice(-24), snapBefore]);
    setFuture([]);
    const builtUp = Math.round(
      plan.rooms.filter((r) => r.type !== "garden").reduce((s, r) => s + r.width * r.height, 0)
    );
    setPlan((p) => ({ ...p, built_up_sqft: builtUp }));
  };

  const addRoom = (tpl: (typeof ROOM_TEMPLATES)[number]) => {
    const newRoom: RoomElement = {
      id: `rm-${Date.now()}`,
      name: tpl.label,
      type: tpl.type,
      floor: activeFloor,
      x: 2,
      y: 2,
      width: Math.min(tpl.w, plan.plot_width_ft - 4),
      height: Math.min(tpl.h, plan.plot_length_ft - 4),
      color: ROOM_COLORS[tpl.type] || "#EEF2F7",
      vastu_zone: "Center",
    };
    commitPlan({ ...plan, rooms: [...plan.rooms, newRoom] });
    setSelection({ kind: "room", id: newRoom.id });
    setTool("select");
  };

  const addFurniture = (tpl: (typeof FURNITURE_TEMPLATES)[number]) => {
    const item: FurnitureElement = {
      id: `fn-${Date.now()}`,
      kind: tpl.kind,
      label: tpl.label,
      floor: activeFloor,
      x: Math.max(2, snap(plan.plot_width_ft / 2 - tpl.w / 2)),
      y: Math.max(2, snap(plan.plot_length_ft / 2 - tpl.h / 2)),
      width: tpl.w,
      height: tpl.h,
    };
    commitPlan({ ...plan, furniture: [...plan.furniture, item] });
    setSelection({ kind: "furniture", id: item.id });
    setTool("select");
  };

  const deleteSelected = () => {
    if (!selection) return;
    if (selection.kind === "room") {
      commitPlan({ ...plan, rooms: plan.rooms.filter((r) => r.id !== selection.id) });
    } else if (selection.kind === "opening") {
      commitPlan({ ...plan, openings: plan.openings.filter((o) => o.id !== selection.id) });
    } else if (selection.kind === "furniture") {
      commitPlan({ ...plan, furniture: plan.furniture.filter((f) => f.id !== selection.id) });
    } else if (selection.kind === "wall") {
      commitPlan({ ...plan, walls: (plan.walls || []).filter((w) => w.id !== selection.id) });
    }
    setSelection(null);
  };

  const floorRooms = useMemo(() => plan.rooms.filter((r) => r.floor === activeFloor), [plan.rooms, activeFloor]);
  const floorOpenings = useMemo(() => plan.openings.filter((o) => o.floor === activeFloor), [plan.openings, activeFloor]);
  const floorFurniture = useMemo(() => plan.furniture.filter((f) => f.floor === activeFloor), [plan.furniture, activeFloor]);
  const floorWalls = useMemo(() => (plan.walls || []).filter((w) => w.floor === activeFloor), [plan.walls, activeFloor]);

  const selectedRoom = selection?.kind === "room" ? plan.rooms.find((r) => r.id === selection.id) : null;
  const selectedOpening = selection?.kind === "opening" ? plan.openings.find((o) => o.id === selection.id) : null;
  const selectedFurniture = selection?.kind === "furniture" ? plan.furniture.find((f) => f.id === selection.id) : null;

  const viewW = (plan.plot_width_ft + 6) * PX_PER_FT;
  const viewH = (plan.plot_length_ft + 6) * PX_PER_FT;

  const measureDist =
    measureStart && measureEnd
      ? Math.round(Math.hypot(measureEnd.x - measureStart.x, measureEnd.y - measureStart.y) * 10) / 10
      : null;

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <Card className="no-print p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="pr-3 border-r border-slate-200 dark:border-slate-700">
            <div className="font-display text-sm font-bold text-[#172B4D] dark:text-white">
              Floor Plan Studio
            </div>
            <div className="text-[11px] text-[#788397] font-mono-arch">
              {project.name} · {plan.plot_width_ft}×{plan.plot_length_ft} ft
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={handleUndo} disabled={history.length === 0} title="Undo">
            <Undo2 className="w-3.5 h-3.5" /> Undo
          </Button>
          <Button variant="outline" size="sm" onClick={handleRedo} disabled={future.length === 0} title="Redo">
            <Redo2 className="w-3.5 h-3.5" /> Redo
          </Button>

          <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-700 rounded-xl px-1.5 py-0.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, Math.round((z - 0.15) * 100) / 100))}
              className="p-1.5 hover:text-[#E89B52] cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono-arch px-1.5">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.0, Math.round((z + 0.15) * 100) / 100))}
              className="p-1.5 hover:text-[#E89B52] cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Floor switcher */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0D1422] p-1 rounded-xl">
            {Array.from({ length: Math.max(1, project.requirements.floors) }, (_, i) => i + 1).map((fl) => (
              <button
                key={fl}
                type="button"
                onClick={() => setActiveFloor(fl)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  activeFloor === fl
                    ? "bg-[#172B4D] text-white dark:bg-[#E89B52] dark:text-[#172B4D]"
                    : "text-[#526B8A] dark:text-slate-400"
                }`}
              >
                {fl === 1 ? "Ground" : `Floor ${fl}`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAlternatives((s) => !s)}
          >
            <Layers className="w-3.5 h-3.5 text-[#E89B52]" />
            Alternatives ({alternatives.length})
          </Button>
          <Button variant="secondary" size="sm" onClick={handleRegenerate} disabled={generating}>
            <Sparkles className="w-3.5 h-3.5" />
            {generating ? "Generating..." : "Generate"}
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>
            {savedNotice ? <Check className="w-3.5 h-3.5 text-[#299D72]" /> : <Save className="w-3.5 h-3.5" />}
            {savedNotice ? "Saved" : saving ? "Saving..." : "Save"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportSvg} title="Download Vector SVG">
            <Download className="w-3.5 h-3.5" /> SVG
          </Button>
          <Button variant="accent" size="sm" onClick={handleExportPdf}>
            <FileText className="w-3.5 h-3.5" /> Export PDF
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate("viewer-3d")}>
            <Box className="w-3.5 h-3.5" /> View 3D
          </Button>
        </div>
      </Card>

      {/* Floor Plan Alternatives Strip */}
      {showAlternatives && (
        <Card className="no-print p-4 border-[#E89B52]/50 bg-[#E89B52]/5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-display text-sm font-bold text-[#172B4D] dark:text-white">
                Generated Floor Plan Alternatives
              </h3>
              <p className="text-xs text-[#788397]">
                Select any layout variation to load into the interactive studio
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAlternatives(false)}
              className="text-xs text-[#526B8A] hover:underline cursor-pointer"
            >
              Hide
            </button>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {alternatives.map((alt) => {
              const isCurrent = alt.id === plan.id;
              return (
                <div
                  key={alt.id}
                  onClick={() => handleSelectAlternative(alt)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer bg-white dark:bg-[#151E30] ${
                    isCurrent
                      ? "border-[#E89B52] ring-2 ring-[#E89B52]/25"
                      : "border-slate-200 dark:border-slate-800 hover:border-[#526B8A]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-display text-xs font-bold text-[#172B4D] dark:text-white">
                      {alt.name}
                    </span>
                    <Badge tone="success">{alt.vastu_score}% Vastu</Badge>
                  </div>
                  <p className="text-[11px] text-[#788397] dark:text-slate-400 mb-2">{alt.subtitle}</p>
                  <div className="flex items-center justify-between text-[11px] font-mono-arch text-[#526B8A] dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span>{alt.built_up_sqft} sq.ft</span>
                    <span>Eff: {alt.efficiency_score}%</span>
                    <span className="text-[#E89B52] font-semibold inline-flex items-center gap-0.5">
                      {isCurrent ? "Active" : "Load"} <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Main 3-Column Studio Workspace */}
      <div className="grid lg:grid-cols-12 gap-4 items-start">
        {/* LEFT SIDEBAR: Tools & Elements */}
        <Card className="no-print lg:col-span-3 p-4 space-y-5 max-h-[78vh] overflow-y-auto">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#788397] mb-2">
              CAD Tools
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "select", label: "Select / Move", icon: MousePointer },
                { id: "wall", label: "Draw Wall", icon: Square },
                { id: "door", label: "Add Door", icon: DoorOpen },
                { id: "window", label: "Add Window", icon: Grid2x2 },
                { id: "measure", label: "Measure", icon: Ruler },
              ].map((t) => {
                const Icon = t.icon;
                const active = tool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTool(t.id as ToolMode);
                      setWallStart(null);
                      if (t.id !== "measure") {
                        setMeasureStart(null);
                        setMeasureEnd(null);
                      }
                    }}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                      active
                        ? "bg-[#172B4D] text-white border-[#172B4D] dark:bg-[#E89B52] dark:text-[#172B4D]"
                        : "border-slate-200 dark:border-slate-700 text-[#526B8A] dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t.label}</span>
                  </button>
                );
              })}
            </div>
            {tool === "wall" && (
              <p className="text-[11px] text-[#E89B52] mt-2">
                {wallStart ? "Click end point to finish wall." : "Click start point on canvas to draw wall."}
              </p>
            )}
            {tool === "measure" && (
              <p className="text-[11px] text-[#E89B52] mt-2">
                {measureDist !== null
                  ? `Measured: ${measureDist} ft`
                  : measureStart
                  ? "Click second point to measure distance."
                  : "Click two points on canvas to measure."}
              </p>
            )}
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#788397] mb-2">
              Room Elements
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {ROOM_TEMPLATES.map((rm) => (
                <button
                  key={rm.type}
                  type="button"
                  onClick={() => addRoom(rm)}
                  className="flex items-center justify-between px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#E89B52] text-left text-xs transition-colors cursor-pointer"
                >
                  <span className="truncate font-medium text-[#202938] dark:text-slate-200">{rm.label}</span>
                  <Plus className="w-3.5 h-3.5 text-[#E89B52] shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#788397] mb-2 flex items-center gap-1.5">
              <BedDouble className="w-3.5 h-3.5" /> Furniture
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {FURNITURE_TEMPLATES.map((fn) => (
                <button
                  key={fn.kind}
                  type="button"
                  onClick={() => addFurniture(fn)}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#526B8A] text-left text-xs transition-colors cursor-pointer"
                >
                  <span className="truncate text-[#526B8A] dark:text-slate-300">{fn.label}</span>
                  <Plus className="w-3 h-3 text-[#526B8A]" />
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-[#788397]">
              <span>Built-Up Area</span>
              <strong className="font-mono-arch text-[#172B4D] dark:text-white">{plan.built_up_sqft} sq.ft</strong>
            </div>
            <div className="flex items-center justify-between text-[#788397]">
              <span>Vastu Score</span>
              <strong className="font-mono-arch text-[#299D72]">{plan.vastu_score}%</strong>
            </div>
          </div>
        </Card>

        {/* CENTER: Interactive SVG Floor Plan Canvas */}
        <Card className="lg:col-span-6 p-4 flex flex-col items-center overflow-auto bg-[#F7F8FA] dark:bg-[#0D1422] min-h-[600px]">
          <div className="w-full flex items-center justify-between text-xs text-[#788397] mb-3 px-1">
            <span className="font-mono-arch">
              {plan.name} · Floor {activeFloor}
            </span>
            <span className="font-mono-arch flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-[#E89B52]" /> Road: {plan.road_facing}
              {cursorFt && ` · (${cursorFt.x}', ${cursorFt.y}')`}
            </span>
          </div>

          <div className="overflow-auto w-full flex justify-center py-2">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${viewW} ${viewH}`}
              style={{
                width: `${Math.round(viewW * zoom)}px`,
                maxWidth: "none",
              }}
              onClick={handleCanvasClick}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="rounded-xl bg-white shadow-inner border border-slate-300 select-none touch-none"
            >
              <defs>
                <pattern id="hp-minor-grid" width={PX_PER_FT} height={PX_PER_FT} patternUnits="userSpaceOnUse">
                  <path d={`M ${PX_PER_FT} 0 L 0 0 0 ${PX_PER_FT}`} fill="none" stroke="#E2E8F0" strokeWidth="0.6" />
                </pattern>
                <pattern id="hp-major-grid" width={PX_PER_FT * 5} height={PX_PER_FT * 5} patternUnits="userSpaceOnUse">
                  <rect width={PX_PER_FT * 5} height={PX_PER_FT * 5} fill="url(#hp-minor-grid)" />
                  <path
                    d={`M ${PX_PER_FT * 5} 0 L 0 0 0 ${PX_PER_FT * 5}`}
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth="1.1"
                  />
                </pattern>
              </defs>

              {/* Architectural Grid */}
              <rect width={viewW} height={viewH} fill="url(#hp-major-grid)" />

              {/* Plot Boundary */}
              <g transform={`translate(${3 * PX_PER_FT}, ${3 * PX_PER_FT})`}>
                <rect
                  x={0}
                  y={0}
                  width={plan.plot_width_ft * PX_PER_FT}
                  height={plan.plot_length_ft * PX_PER_FT}
                  fill="none"
                  stroke="#526B8A"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />

                {/* Top & Left Outer Plot Dimensions */}
                <text
                  x={(plan.plot_width_ft * PX_PER_FT) / 2}
                  y={-12}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#172B4D"
                >
                  {plan.plot_width_ft} ft
                </text>
                <text
                  x={-14}
                  y={(plan.plot_length_ft * PX_PER_FT) / 2}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#172B4D"
                  transform={`rotate(-90 -14 ${(plan.plot_length_ft * PX_PER_FT) / 2})`}
                >
                  {plan.plot_length_ft} ft
                </text>

                {/* Road Frontage Strip */}
                <rect
                  x={0}
                  y={plan.plot_length_ft * PX_PER_FT + 10}
                  width={plan.plot_width_ft * PX_PER_FT}
                  height={20}
                  rx={4}
                  fill="#172B4D"
                  opacity={0.12}
                />
                <text
                  x={(plan.plot_width_ft * PX_PER_FT) / 2}
                  y={plan.plot_length_ft * PX_PER_FT + 24}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="#526B8A"
                >
                  ROAD ({plan.road_facing.toUpperCase()} FACING)
                </text>

                {/* Rooms */}
                {floorRooms.map((room) => {
                  const rx = room.x * PX_PER_FT;
                  const ry = room.y * PX_PER_FT;
                  const rw = room.width * PX_PER_FT;
                  const rh = room.height * PX_PER_FT;
                  const isSel = selection?.kind === "room" && selection.id === room.id;

                  return (
                    <g
                      key={room.id}
                      onPointerDown={(e) => {
                        if (tool !== "select") return;
                        e.stopPropagation();
                        setSelection({ kind: "room", id: room.id });
                        const pt = clientToFeet(e.clientX, e.clientY);
                        dragState.current = {
                          kind: "move-room",
                          id: room.id,
                          startX: pt.x,
                          startY: pt.y,
                          origX: room.x,
                          origY: room.y,
                          origW: room.width,
                          origH: room.height,
                          snapshot: plan,
                        };
                      }}
                      className="cursor-move"
                    >
                      <rect
                        x={rx}
                        y={ry}
                        width={rw}
                        height={rh}
                        fill={room.color || ROOM_COLORS[room.type] || "#EEF2F7"}
                        stroke={isSel ? "#E89B52" : "#172B4D"}
                        strokeWidth={isSel ? 3.5 : room.type === "garden" ? 1.2 : 4}
                        strokeDasharray={room.type === "garden" ? "4 3" : undefined}
                      />
                      <text
                        x={rx + rw / 2}
                        y={ry + rh / 2 - 4}
                        textAnchor="middle"
                        fontSize={Math.max(8, Math.min(11.5, rw / 9))}
                        fontWeight="700"
                        fill="#172B4D"
                        pointerEvents="none"
                      >
                        {room.name}
                      </text>
                      <text
                        x={rx + rw / 2}
                        y={ry + rh / 2 + 10}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontFamily="JetBrains Mono, monospace"
                        fill="#526B8A"
                        pointerEvents="none"
                      >
                        {room.width}' × {room.height}'
                      </text>

                      {/* Resize handle */}
                      {isSel && (
                        <rect
                          x={rx + rw - 7}
                          y={ry + rh - 7}
                          width={12}
                          height={12}
                          rx={2}
                          fill="#E89B52"
                          stroke="#FFFFFF"
                          strokeWidth={1.5}
                          className="cursor-nwse-resize"
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            const pt = clientToFeet(e.clientX, e.clientY);
                            dragState.current = {
                              kind: "resize-room",
                              id: room.id,
                              startX: pt.x,
                              startY: pt.y,
                              origX: room.x,
                              origY: room.y,
                              origW: room.width,
                              origH: room.height,
                              snapshot: plan,
                            };
                          }}
                        />
                      )}
                    </g>
                  );
                })}

                {/* Furniture Footprints */}
                {floorFurniture.map((fn) => {
                  const fx = fn.x * PX_PER_FT;
                  const fy = fn.y * PX_PER_FT;
                  const fw = fn.width * PX_PER_FT;
                  const fh = fn.height * PX_PER_FT;
                  const isSel = selection?.kind === "furniture" && selection.id === fn.id;
                  return (
                    <g
                      key={fn.id}
                      onPointerDown={(e) => {
                        if (tool !== "select") return;
                        e.stopPropagation();
                        setSelection({ kind: "furniture", id: fn.id });
                        const pt = clientToFeet(e.clientX, e.clientY);
                        dragState.current = {
                          kind: "move-furniture",
                          id: fn.id,
                          startX: pt.x,
                          startY: pt.y,
                          origX: fn.x,
                          origY: fn.y,
                          origW: fn.width,
                          origH: fn.height,
                          snapshot: plan,
                        };
                      }}
                      className="cursor-move"
                    >
                      <rect
                        x={fx}
                        y={fy}
                        width={fw}
                        height={fh}
                        rx={3}
                        fill="rgba(255,255,255,0.78)"
                        stroke={isSel ? "#E89B52" : "#788397"}
                        strokeWidth={isSel ? 2 : 1.1}
                      />
                      {fn.kind === "bed" && (
                        <>
                          <rect x={fx + 3} y={fy + 3} width={fw / 2 - 5} height={10} rx={2} fill="#CBD5E1" />
                          <rect x={fx + fw / 2 + 2} y={fy + 3} width={fw / 2 - 5} height={10} rx={2} fill="#CBD5E1" />
                        </>
                      )}
                      {fn.kind === "car" && (
                        <rect x={fx + 6} y={fy + 16} width={fw - 12} height={fh - 34} rx={5} fill="none" stroke="#94A3B8" strokeWidth={1} />
                      )}
                    </g>
                  );
                })}

                {/* Doors & Windows */}
                {floorOpenings.map((op) => {
                  const ox = op.x * PX_PER_FT;
                  const oy = op.y * PX_PER_FT;
                  const ow = op.width * PX_PER_FT;
                  const isSel = selection?.kind === "opening" && selection.id === op.id;

                  return (
                    <g
                      key={op.id}
                      onPointerDown={(e) => {
                        if (tool !== "select") return;
                        e.stopPropagation();
                        setSelection({ kind: "opening", id: op.id });
                        const pt = clientToFeet(e.clientX, e.clientY);
                        dragState.current = {
                          kind: "move-opening",
                          id: op.id,
                          startX: pt.x,
                          startY: pt.y,
                          origX: op.x,
                          origY: op.y,
                          origW: op.width,
                          origH: 1,
                          snapshot: plan,
                        };
                      }}
                      className="cursor-pointer"
                    >
                      {op.kind === "door" ? (
                        op.orientation === "horizontal" ? (
                          <>
                            <line x1={ox} y1={oy} x2={ox + ow} y2={oy} stroke="#FFFFFF" strokeWidth="5" />
                            <line x1={ox} y1={oy} x2={ox} y2={oy - ow * 0.75} stroke={isSel ? "#DC5656" : "#E89B52"} strokeWidth="2" />
                            <path
                              d={`M ${ox} ${oy - ow * 0.75} A ${ow * 0.75} ${ow * 0.75} 0 0 1 ${ox + ow * 0.75} ${oy}`}
                              fill="none"
                              stroke={isSel ? "#DC5656" : "#E89B52"}
                              strokeWidth="1.3"
                              strokeDasharray="3 2"
                            />
                          </>
                        ) : (
                          <>
                            <line x1={ox} y1={oy} x2={ox} y2={oy + ow} stroke="#FFFFFF" strokeWidth="5" />
                            <line x1={ox} y1={oy} x2={ox + ow * 0.75} y2={oy} stroke={isSel ? "#DC5656" : "#E89B52"} strokeWidth="2" />
                          </>
                        )
                      ) : op.orientation === "horizontal" ? (
                        <>
                          <line x1={ox} y1={oy} x2={ox + ow} y2={oy} stroke="#FFFFFF" strokeWidth="5" />
                          <line x1={ox} y1={oy - 2} x2={ox + ow} y2={oy - 2} stroke="#299D72" strokeWidth="1.6" />
                          <line x1={ox} y1={oy + 2} x2={ox + ow} y2={oy + 2} stroke="#299D72" strokeWidth="1.6" />
                        </>
                      ) : (
                        <>
                          <line x1={ox} y1={oy} x2={ox} y2={oy + ow} stroke="#FFFFFF" strokeWidth="5" />
                          <line x1={ox - 2} y1={oy} x2={ox - 2} y2={oy + ow} stroke="#299D72" strokeWidth="1.6" />
                          <line x1={ox + 2} y1={oy} x2={ox + 2} y2={oy + ow} stroke="#299D72" strokeWidth="1.6" />
                        </>
                      )}
                    </g>
                  );
                })}

                {/* Custom Walls */}
                {floorWalls.map((w) => {
                  const isSel = selection?.kind === "wall" && selection.id === w.id;
                  return (
                    <line
                      key={w.id}
                      x1={w.x1 * PX_PER_FT}
                      y1={w.y1 * PX_PER_FT}
                      x2={w.x2 * PX_PER_FT}
                      y2={w.y2 * PX_PER_FT}
                      stroke={isSel ? "#E89B52" : "#172B4D"}
                      strokeWidth={5}
                      strokeLinecap="square"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelection({ kind: "wall", id: w.id });
                      }}
                      className="cursor-pointer"
                    />
                  );
                })}

                {/* Active Wall Preview */}
                {tool === "wall" && wallStart && cursorFt && (
                  <line
                    x1={wallStart.x * PX_PER_FT}
                    y1={wallStart.y * PX_PER_FT}
                    x2={cursorFt.x * PX_PER_FT}
                    y2={cursorFt.y * PX_PER_FT}
                    stroke="#E89B52"
                    strokeWidth={3}
                    strokeDasharray="4 3"
                  />
                )}

                {/* Measurement Overlay */}
                {measureStart && (measureEnd || cursorFt) && (
                  <g pointerEvents="none">
                    <line
                      x1={measureStart.x * PX_PER_FT}
                      y1={measureStart.y * PX_PER_FT}
                      x2={(measureEnd || cursorFt)!.x * PX_PER_FT}
                      y2={(measureEnd || cursorFt)!.y * PX_PER_FT}
                      stroke="#DC5656"
                      strokeWidth={2}
                      strokeDasharray="4 2"
                    />
                    <circle cx={measureStart.x * PX_PER_FT} cy={measureStart.y * PX_PER_FT} r={4} fill="#DC5656" />
                    <circle
                      cx={(measureEnd || cursorFt)!.x * PX_PER_FT}
                      cy={(measureEnd || cursorFt)!.y * PX_PER_FT}
                      r={4}
                      fill="#DC5656"
                    />
                    <text
                      x={((measureStart.x + (measureEnd || cursorFt)!.x) / 2) * PX_PER_FT}
                      y={((measureStart.y + (measureEnd || cursorFt)!.y) / 2) * PX_PER_FT - 8}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#DC5656"
                    >
                      {Math.round(
                        Math.hypot(
                          (measureEnd || cursorFt)!.x - measureStart.x,
                          (measureEnd || cursorFt)!.y - measureStart.y
                        ) * 10
                      ) / 10}{" "}
                      ft
                    </text>
                  </g>
                )}

                {/* North Compass Badge */}
                <g transform={`translate(${plan.plot_width_ft * PX_PER_FT - 18}, 18)`}>
                  <circle r="13" fill="#FFFFFF" stroke="#172B4D" strokeWidth="1.2" opacity={0.92} />
                  <path d="M 0 -9 L 4 4 L 0 1 L -4 4 Z" fill="#E89B52" />
                  <text y="-15" textAnchor="middle" fontSize="8" fontWeight="700" fill="#172B4D">
                    N
                  </text>
                </g>
              </g>
            </svg>
          </div>
        </Card>

        {/* RIGHT SIDEBAR: Properties Inspector */}
        <Card className="no-print lg:col-span-3 p-4 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="font-display text-sm font-bold text-[#172B4D] dark:text-white flex items-center gap-1.5">
              <Maximize2 className="w-4 h-4 text-[#E89B52]" /> Properties
            </div>
            {selection && (
              <button
                type="button"
                onClick={deleteSelected}
                className="text-xs text-[#DC5656] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            )}
          </div>

          {selectedRoom ? (
            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-[#526B8A] dark:text-slate-300 mb-1">Room Name</label>
                <input
                  type="text"
                  value={selectedRoom.name}
                  onChange={(e) => {
                    const rooms = plan.rooms.map((r) =>
                      r.id === selectedRoom.id ? { ...r, name: e.target.value } : r
                    );
                    commitPlan({ ...plan, rooms });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#526B8A] dark:text-slate-300 mb-1">Room Type</label>
                <select
                  value={selectedRoom.type}
                  onChange={(e) => {
                    const type = e.target.value;
                    const rooms = plan.rooms.map((r) =>
                      r.id === selectedRoom.id ? { ...r, type, color: ROOM_COLORS[type] || r.color } : r
                    );
                    commitPlan({ ...plan, rooms });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] text-sm"
                >
                  <option value="living">Living Room</option>
                  <option value="master_bedroom">Master Bedroom</option>
                  <option value="bedroom">Bedroom</option>
                  <option value="kitchen">Kitchen</option>
                  <option value="dining">Dining</option>
                  <option value="bathroom">Bathroom</option>
                  <option value="parking">Parking</option>
                  <option value="balcony">Balcony</option>
                  <option value="garden">Garden</option>
                  <option value="staircase">Staircase</option>
                  <option value="pooja">Pooja / Study</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#526B8A] dark:text-slate-300 mb-1">Width (ft)</label>
                  <input
                    type="number"
                    step={0.5}
                    min={3}
                    value={selectedRoom.width}
                    onChange={(e) => {
                      const w = Math.max(3, Number(e.target.value) || 3);
                      const rooms = plan.rooms.map((r) => (r.id === selectedRoom.id ? { ...r, width: w } : r));
                      commitPlan({ ...plan, rooms });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] font-mono-arch text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#526B8A] dark:text-slate-300 mb-1">Height (ft)</label>
                  <input
                    type="number"
                    step={0.5}
                    min={3}
                    value={selectedRoom.height}
                    onChange={(e) => {
                      const h = Math.max(3, Number(e.target.value) || 3);
                      const rooms = plan.rooms.map((r) => (r.id === selectedRoom.id ? { ...r, height: h } : r));
                      commitPlan({ ...plan, rooms });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] font-mono-arch text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#526B8A] dark:text-slate-300 mb-1">Position X (ft)</label>
                  <input
                    type="number"
                    step={0.5}
                    value={selectedRoom.x}
                    onChange={(e) => {
                      const x = Math.max(0, Number(e.target.value) || 0);
                      const rooms = plan.rooms.map((r) => (r.id === selectedRoom.id ? { ...r, x } : r));
                      commitPlan({ ...plan, rooms });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] font-mono-arch text-sm"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#526B8A] dark:text-slate-300 mb-1">Position Y (ft)</label>
                  <input
                    type="number"
                    step={0.5}
                    value={selectedRoom.y}
                    onChange={(e) => {
                      const y = Math.max(0, Number(e.target.value) || 0);
                      const rooms = plan.rooms.map((r) => (r.id === selectedRoom.id ? { ...r, y } : r));
                      commitPlan({ ...plan, rooms });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#0D1422] font-mono-arch text-sm"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0D1422] space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#788397]">Room Area</span>
                  <strong className="font-mono-arch text-[#172B4D] dark:text-white">
                    {Math.round(selectedRoom.width * selectedRoom.height)} sq.ft
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#788397]">Vastu Zone</span>
                  <strong className="text-[#299D72]">{selectedRoom.vastu_zone || "Balanced"}</strong>
                </div>
              </div>
            </div>
          ) : selectedOpening ? (
            <div className="space-y-3 text-xs">
              <div className="font-bold text-[#172B4D] dark:text-white capitalize">
                {selectedOpening.kind} Properties
              </div>
              <div>
                <label className="block font-semibold text-[#526B8A] mb-1">Opening Width (ft)</label>
                <input
                  type="number"
                  step={0.2}
                  min={2}
                  max={12}
                  value={selectedOpening.width}
                  onChange={(e) => {
                    const width = Math.max(2, Number(e.target.value) || 3);
                    commitPlan({
                      ...plan,
                      openings: plan.openings.map((o) =>
                        o.id === selectedOpening.id ? { ...o, width } : o
                      ),
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-mono-arch text-sm"
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => {
                  commitPlan({
                    ...plan,
                    openings: plan.openings.map((o) =>
                      o.id === selectedOpening.id
                        ? { ...o, orientation: o.orientation === "horizontal" ? "vertical" : "horizontal" }
                        : o
                    ),
                  });
                }}
              >
                Rotate 90° ({selectedOpening.orientation})
              </Button>
            </div>
          ) : selectedFurniture ? (
            <div className="space-y-3 text-xs">
              <div className="font-bold text-[#172B4D] dark:text-white">{selectedFurniture.label}</div>
              <div className="text-[#788397] font-mono-arch">
                Size: {selectedFurniture.width}' × {selectedFurniture.height}'
              </div>
              <p className="text-[#788397]">Drag on the canvas to reposition inside any room.</p>
            </div>
          ) : (
            <div className="space-y-3 text-xs text-[#788397] dark:text-slate-400">
              <p>Click any room, door, window, or furniture piece on the canvas to inspect or edit its exact dimensions.</p>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0D1422] space-y-1.5">
                <div className="font-semibold text-[#172B4D] dark:text-white">Active Layout Notes</div>
                {plan.notes.map((n, idx) => (
                  <div key={idx} className="leading-relaxed">• {n}</div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
