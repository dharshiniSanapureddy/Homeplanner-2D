import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Box, Eye, EyeOff, Grid2x2, Layers, RotateCcw, Sun } from "lucide-react";
import { Badge, Button, Card } from "../components/ui/DesignSystem";
import type { AppRoute, Project } from "../types/homeplanner";

interface Viewer3DPageProps {
  project: Project;
  onNavigate: (route: AppRoute) => void;
}

type RoofMode = "flat" | "sloped" | "cutaway";
type FacadePalette = "modern" | "cedar" | "terracotta";

const FACADE_COLORS: Record<FacadePalette, { wall: number; accent: number; roof: number }> = {
  modern: { wall: 0xf4f6f9, accent: 0x172b4d, roof: 0x334155 },
  cedar: { wall: 0xede6dc, accent: 0x9a643b, roof: 0x2a3441 },
  terracotta: { wall: 0xf6efe6, accent: 0xb85c38, roof: 0x8f3f26 },
};

export function Viewer3DPage({ project, onNavigate }: Viewer3DPageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const sunRef = useRef<THREE.DirectionalLight | null>(null);

  const [roofMode, setRoofMode] = useState<RoofMode>("cutaway");
  const [palette, setPalette] = useState<FacadePalette>("modern");
  const [sunHour, setSunHour] = useState<number>(11);
  const [showFurniture, setShowFurniture] = useState<boolean>(true);

  const plan = project.floor_plan;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xeef3f8);
    scene.fog = new THREE.Fog(0xeef3f8, 65, 160);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 300);
    const cx = plan.plot_width_ft / 2;
    const cz = plan.plot_length_ft / 2;
    camera.position.set(cx + 34, 30, cz + 38);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(cx, 3, cz);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controlsRef.current = controls;

    // Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x8da2b8, 0.72);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff4e0, 1.35);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 140;
    const d = 55;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    scene.add(sun);
    sunRef.current = sun;

    // Ground & Plot Site
    const groundGeo = new THREE.PlaneGeometry(240, 240);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0xdbe5ee, roughness: 0.95 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    ground.receiveShadow = true;
    scene.add(ground);

    const plotGeo = new THREE.BoxGeometry(plan.plot_width_ft, 0.2, plan.plot_length_ft);
    const plotMat = new THREE.MeshStandardMaterial({ color: 0xcbe0cb, roughness: 0.9 });
    const plotMesh = new THREE.Mesh(plotGeo, plotMat);
    plotMesh.position.set(cx, 0.05, cz);
    plotMesh.receiveShadow = true;
    scene.add(plotMesh);

    // Road strip along front
    const roadMesh = new THREE.Mesh(
      new THREE.BoxGeometry(plan.plot_width_ft + 16, 0.12, 8),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 })
    );
    roadMesh.position.set(cx, 0.02, plan.plot_length_ft + 5);
    roadMesh.receiveShadow = true;
    scene.add(roadMesh);

    const colors = FACADE_COLORS[palette];
    const wallMat = new THREE.MeshStandardMaterial({ color: colors.wall, roughness: 0.7 });
    const accentMat = new THREE.MeshStandardMaterial({ color: colors.accent, roughness: 0.55 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.45,
      roughness: 0.15,
      metalness: 0.2,
    });

    const floorHeight = 9.5;
    const wallThickness = 0.55;
    const maxFloor = Math.max(...plan.rooms.map((r) => r.floor), 1);

    // Build each floor's slabs, walls, and furniture
    plan.rooms.forEach((rm) => {
      const baseY = (rm.floor - 1) * floorHeight;
      const rcx = rm.x + rm.width / 2;
      const rcz = rm.y + rm.height / 2;

      if (rm.type === "garden") {
        const lawn = new THREE.Mesh(
          new THREE.BoxGeometry(rm.width, 0.25, rm.height),
          new THREE.MeshStandardMaterial({ color: 0x6ab07c, roughness: 0.9 })
        );
        lawn.position.set(rcx, 0.15, rcz);
        lawn.receiveShadow = true;
        scene.add(lawn);
        return;
      }

      // Floor slab
      const floorColor = rm.type === "bathroom" ? 0xe2e8f0 : rm.type === "balcony" ? 0xd6d3d1 : 0xf2ece1;
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(rm.width, 0.35, rm.height),
        new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.75 })
      );
      slab.position.set(rcx, baseY + 0.22, rcz);
      slab.receiveShadow = true;
      slab.castShadow = true;
      scene.add(slab);

      if (rm.type === "parking") {
        // Open carport pillars
        const pillarMat = accentMat;
        [
          [rm.x + 0.4, rm.y + 0.4],
          [rm.x + rm.width - 0.4, rm.y + 0.4],
          [rm.x + 0.4, rm.y + rm.height - 0.4],
          [rm.x + rm.width - 0.4, rm.y + rm.height - 0.4],
        ].forEach(([px, pz]) => {
          const p = new THREE.Mesh(new THREE.BoxGeometry(0.6, floorHeight, 0.6), pillarMat);
          p.position.set(px, baseY + floorHeight / 2, pz);
          p.castShadow = true;
          scene.add(p);
        });
        return;
      }

      const h = rm.type === "balcony" ? 3.5 : roofMode === "cutaway" && rm.floor === maxFloor ? 6.2 : floorHeight;
      const wallY = baseY + h / 2 + 0.3;
      const mat = rm.type === "living" ? wallMat : wallMat;

      // 4 perimeter walls
      const northWall = new THREE.Mesh(new THREE.BoxGeometry(rm.width, h, wallThickness), mat);
      northWall.position.set(rcx, wallY, rm.y);
      northWall.castShadow = true;
      northWall.receiveShadow = true;

      const southWall = new THREE.Mesh(new THREE.BoxGeometry(rm.width, h, wallThickness), mat);
      southWall.position.set(rcx, wallY, rm.y + rm.height);
      southWall.castShadow = true;
      southWall.receiveShadow = true;

      const westWall = new THREE.Mesh(new THREE.BoxGeometry(wallThickness, h, rm.height), mat);
      westWall.position.set(rm.x, wallY, rcz);
      westWall.castShadow = true;
      westWall.receiveShadow = true;

      const eastWall = new THREE.Mesh(new THREE.BoxGeometry(wallThickness, h, rm.height), mat);
      eastWall.position.set(rm.x + rm.width, wallY, rcz);
      eastWall.castShadow = true;
      eastWall.receiveShadow = true;

      scene.add(northWall, southWall, westWall, eastWall);
    });

    // Windows as architectural glass bands
    plan.openings
      .filter((o) => o.kind === "window")
      .forEach((op) => {
        const baseY = (op.floor - 1) * floorHeight;
        const wGeo =
          op.orientation === "horizontal"
            ? new THREE.BoxGeometry(op.width, 3.6, 0.7)
            : new THREE.BoxGeometry(0.7, 3.6, op.width);
        const winMesh = new THREE.Mesh(wGeo, glassMat);
        winMesh.position.set(
          op.orientation === "horizontal" ? op.x + op.width / 2 : op.x,
          baseY + 4.5,
          op.orientation === "horizontal" ? op.y : op.y + op.width / 2
        );
        scene.add(winMesh);
      });

    // Furniture 3D blocks
    if (showFurniture) {
      plan.furniture.forEach((fn) => {
        const baseY = (fn.floor - 1) * floorHeight;
        const fh = fn.kind === "car" ? 4.2 : fn.kind === "wardrobe" ? 6.5 : fn.kind === "bed" ? 1.8 : 2.6;
        const fColor =
          fn.kind === "car"
            ? 0x526b8a
            : fn.kind === "bed"
            ? 0xe89b52
            : fn.kind === "sofa"
            ? 0x64748b
            : 0xcbd5e1;
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(fn.width, fh, fn.height),
          new THREE.MeshStandardMaterial({ color: fColor, roughness: 0.65 })
        );
        mesh.position.set(fn.x + fn.width / 2, baseY + fh / 2 + 0.4, fn.y + fn.height / 2);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
      });
    }

    // Roof when not in Cutaway mode
    if (roofMode !== "cutaway") {
      const buildingRooms = plan.rooms.filter((r) => r.type !== "garden" && r.floor === maxFloor);
      if (buildingRooms.length > 0) {
        const minX = Math.min(...buildingRooms.map((r) => r.x));
        const maxX = Math.max(...buildingRooms.map((r) => r.x + r.width));
        const minZ = Math.min(...buildingRooms.map((r) => r.y));
        const maxZ = Math.max(...buildingRooms.map((r) => r.y + r.height));
        const rw = maxX - minX + 2;
        const rd = maxZ - minZ + 2;
        const roofY = maxFloor * floorHeight + 0.5;
        const roofMat = new THREE.MeshStandardMaterial({ color: colors.roof, roughness: 0.7 });

        if (roofMode === "flat") {
          const roof = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.8, rd), roofMat);
          roof.position.set((minX + maxX) / 2, roofY, (minZ + maxZ) / 2);
          roof.castShadow = true;
          scene.add(roof);

          // Parapet accent trim
          const trim = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.3, 0.35, rd + 0.3), accentMat);
          trim.position.set((minX + maxX) / 2, roofY + 0.5, (minZ + maxZ) / 2);
          scene.add(trim);
        } else {
          // Sloped hip/pyramid architectural roof
          const cone = new THREE.Mesh(new THREE.ConeGeometry(Math.max(rw, rd) * 0.72, 5.5, 4), roofMat);
          cone.rotation.y = Math.PI / 4;
          cone.position.set((minX + maxX) / 2, roofY + 2.75, (minZ + maxZ) / 2);
          cone.castShadow = true;
          scene.add(cone);
        }
      }
    }

    // Update sun position initially
    const angle = ((sunHour - 6) / 12) * Math.PI;
    sun.position.set(cx + Math.cos(angle) * 45, Math.max(10, Math.sin(angle) * 50), cz + 22);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
    };
  }, [plan, roofMode, palette, showFurniture]);

  useEffect(() => {
    if (!sunRef.current) return;
    const cx = plan.plot_width_ft / 2;
    const cz = plan.plot_length_ft / 2;
    const angle = ((sunHour - 6) / 12) * Math.PI;
    sunRef.current.position.set(cx + Math.cos(angle) * 45, Math.max(10, Math.sin(angle) * 50), cz + 22);
  }, [sunHour, plan.plot_width_ft, plan.plot_length_ft]);

  const setCameraPreset = (preset: "iso" | "front" | "top" | "eye") => {
    if (!cameraRef.current || !controlsRef.current) return;
    const cx = plan.plot_width_ft / 2;
    const cz = plan.plot_length_ft / 2;
    controlsRef.current.target.set(cx, 3, cz);
    if (preset === "iso") cameraRef.current.position.set(cx + 34, 30, cz + 38);
    if (preset === "front") cameraRef.current.position.set(cx, 12, cz + 46);
    if (preset === "top") cameraRef.current.position.set(cx, 58, cz + 0.1);
    if (preset === "eye") cameraRef.current.position.set(cx - 18, 6, cz + 32);
    controlsRef.current.update();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-[#172B4D] dark:text-white">
              3D Visualization
            </h1>
            <Badge tone="accent">Three.js Live Sync</Badge>
          </div>
          <p className="text-xs text-[#788397] dark:text-slate-400">
            Generated directly from {project.name} ({plan.plot_width_ft}×{plan.plot_length_ft} ft · {project.requirements.floors} Floor{project.requirements.floors > 1 ? "s" : ""})
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => onNavigate("studio")}>
            <Grid2x2 className="w-3.5 h-3.5" /> Edit 2D Plan
          </Button>
          <Button variant="primary" size="sm" onClick={() => onNavigate("cost-estimator")}>
            Estimate Cost
          </Button>
        </div>
      </div>

      {/* Controls Bar */}
      <Card className="p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#526B8A] dark:text-slate-300 mr-1">Camera:</span>
          <Button variant="outline" size="sm" onClick={() => setCameraPreset("iso")}>Isometric</Button>
          <Button variant="outline" size="sm" onClick={() => setCameraPreset("front")}>Front Elevation</Button>
          <Button variant="outline" size="sm" onClick={() => setCameraPreset("top")}>Top View</Button>
          <Button variant="outline" size="sm" onClick={() => setCameraPreset("eye")}>Eye Level</Button>
          <Button variant="ghost" size="sm" onClick={() => setCameraPreset("iso")} title="Reset camera">
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0D1422] p-1 rounded-xl">
            {(
              [
                ["cutaway", "Cutaway"],
                ["flat", "Flat Roof"],
                ["sloped", "Pitched Roof"],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setRoofMode(m)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                  roofMode === m
                    ? "bg-[#172B4D] text-white dark:bg-[#E89B52] dark:text-[#172B4D]"
                    : "text-[#526B8A] dark:text-slate-400"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(["modern", "cedar", "terracotta"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPalette(p)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border capitalize cursor-pointer ${
                  palette === p
                    ? "border-[#E89B52] bg-[#E89B52]/15 text-[#172B4D] dark:text-white"
                    : "border-slate-200 dark:border-slate-700 text-[#788397]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowFurniture((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
          >
            {showFurniture ? <Eye className="w-3.5 h-3.5 text-[#299D72]" /> : <EyeOff className="w-3.5 h-3.5" />}
            Furniture
          </button>

          <div className="flex items-center gap-2 text-xs text-[#526B8A] dark:text-slate-300">
            <Sun className="w-4 h-4 text-[#E89B52]" />
            <input
              type="range"
              min={7}
              max={18}
              step={0.5}
              value={sunHour}
              onChange={(e) => setSunHour(Number(e.target.value))}
              className="w-24 accent-[#E89B52]"
            />
            <span className="font-mono-arch w-11">{Math.floor(sunHour)}:00</span>
          </div>
        </div>
      </Card>

      {/* Three.js Canvas Container */}
      <Card className="overflow-hidden relative">
        <div ref={mountRef} className="w-full h-[540px] cursor-grab active:cursor-grabbing" />
        <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-[#151E30]/90 backdrop-blur-sm border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs flex items-center gap-4 shadow-md">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#172B4D] dark:text-white">
            <Box className="w-3.5 h-3.5 text-[#E89B52]" /> Drag to orbit · Scroll to zoom
          </span>
          <span className="inline-flex items-center gap-1 text-[#788397]">
            <Layers className="w-3.5 h-3.5" /> {plan.rooms.length} Rooms Rendered
          </span>
        </div>
      </Card>
    </div>
  );
}
