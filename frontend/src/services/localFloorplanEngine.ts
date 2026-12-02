import type {
  CostEstimateResult,
  DesignPreferences,
  DesignTemplate,
  FloorPlanData,
  FurnitureElement,
  HouseRequirements,
  OpeningElement,
  PlotDetails,
  Project,
  RoomElement,
} from "../types/homeplanner";

export const ROOM_COLORS: Record<string, string> = {
  living: "#E8F0FA",
  dining: "#FFF4E5",
  kitchen: "#FCEADE",
  bedroom: "#EAF5EE",
  master_bedroom: "#DFF2E8",
  bathroom: "#EDF2F7",
  parking: "#E4E8EE",
  garden: "#E2F2E6",
  balcony: "#F2F7FB",
  hallway: "#F4F5F7",
  staircase: "#EFE9FB",
  pooja: "#FFF8E1",
};

const M_TO_FT = 3.28084;

function toFeet(val: number, unit: "ft" | "m"): number {
  return unit === "m" ? Math.round(val * M_TO_FT * 10) / 10 : Math.round(val * 10) / 10;
}

function vastuZone(x: number, y: number, w: number, h: number, pw: number, pl: number): string {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const horiz = cx < pw / 3 ? "West" : cx > (2 * pw) / 3 ? "East" : "Center";
  const vert = cy < pl / 3 ? "North" : cy > (2 * pl) / 3 ? "South" : "Center";
  if (vert === "Center" && horiz === "Center") return "Brahmasthan (Center)";
  if (vert === "Center") return horiz;
  if (horiz === "Center") return vert;
  return `${vert}-${horiz}`;
}

function buildFurniture(room: RoomElement, prefix: string): FurnitureElement[] {
  const items: FurnitureElement[] = [];
  const { x, y, width: rw, height: rh, type, floor } = room;
  const r = (n: number) => Math.round(n * 100) / 100;

  if (type === "bedroom" || type === "master_bedroom") {
    const bw = Math.min(6.2, Math.max(4.2, rw * 0.48));
    const bh = Math.min(6.8, Math.max(5.0, rh * 0.52));
    items.push({
      id: `${prefix}-bed`,
      kind: "bed",
      label: type === "bedroom" ? "Queen Bed" : "King Bed",
      floor,
      x: r(x + (rw - bw) / 2),
      y: r(y + 0.8),
      width: r(bw),
      height: r(bh),
    });
    if (rw >= 10) {
      items.push({
        id: `${prefix}-wardrobe`,
        kind: "wardrobe",
        label: "Wardrobe",
        floor,
        x: r(x + 0.5),
        y: r(y + rh - 2.3),
        width: r(Math.min(5.0, rw * 0.42)),
        height: 1.8,
      });
    }
  } else if (type === "living") {
    const sw = Math.min(8.0, Math.max(5.0, rw * 0.52));
    items.push({
      id: `${prefix}-sofa`,
      kind: "sofa",
      label: "L-Sofa",
      floor,
      x: r(x + 1.0),
      y: r(y + rh * 0.35),
      width: r(sw),
      height: 3.0,
    });
    items.push({
      id: `${prefix}-table`,
      kind: "coffee_table",
      label: "Coffee Table",
      floor,
      x: r(x + 1.8),
      y: r(y + rh * 0.35 + 3.5),
      width: r(Math.min(4.0, sw * 0.6)),
      height: 2.0,
    });
  } else if (type === "dining") {
    const tw = Math.min(6.0, Math.max(3.6, rw * 0.55));
    const th = Math.min(3.8, Math.max(2.8, rh * 0.45));
    items.push({
      id: `${prefix}-dining`,
      kind: "dining_table",
      label: "Dining Table",
      floor,
      x: r(x + (rw - tw) / 2),
      y: r(y + (rh - th) / 2),
      width: r(tw),
      height: r(th),
    });
  } else if (type === "kitchen") {
    items.push({
      id: `${prefix}-counter`,
      kind: "kitchen_counter",
      label: "Kitchen Counter",
      floor,
      x: r(x + 0.4),
      y: r(y + 0.4),
      width: r(Math.max(4.0, rw - 0.8)),
      height: 2.2,
    });
  } else if (type === "bathroom") {
    items.push({
      id: `${prefix}-wc`,
      kind: "bath_fixture",
      label: "Vanity & WC",
      floor,
      x: r(x + 0.5),
      y: r(y + 0.5),
      width: r(Math.min(3.5, rw - 1.0)),
      height: 2.0,
    });
  } else if (type === "parking") {
    items.push({
      id: `${prefix}-car`,
      kind: "car",
      label: "Car Bay",
      floor,
      x: r(x + Math.max(0.8, (rw - 6.2) / 2)),
      y: r(y + Math.max(1.0, (rh - 13.0) / 2)),
      width: r(Math.min(6.2, rw - 1.2)),
      height: r(Math.min(13.0, rh - 1.8)),
    });
  }
  return items;
}

function generateOpenings(rooms: RoomElement[], bx: number, by: number, bw: number, _bh: number): OpeningElement[] {
  const ops: OpeningElement[] = [];
  let idx = 1;
  const r = (n: number) => Math.round(n * 100) / 100;

  for (const rm of rooms) {
    if (rm.type === "garden" || rm.type === "hallway") continue;
    const dw = rm.type === "parking" ? Math.min(8.5, rm.width * 0.65) : rm.type === "bathroom" ? 2.6 : 3.2;
    ops.push({
      id: `op-${idx++}`,
      kind: "door",
      floor: rm.floor,
      x: r(rm.x + Math.min(1.5, rm.width * 0.25)),
      y: r(rm.y + rm.height),
      width: r(Math.min(dw, rm.width * 0.55)),
      orientation: "horizontal",
      swing: "in-right",
    });

    if (Math.abs(rm.y - by) < 0.6 && rm.width >= 6) {
      ops.push({
        id: `op-${idx++}`,
        kind: "window",
        floor: rm.floor,
        x: r(rm.x + rm.width * 0.3),
        y: r(rm.y),
        width: r(Math.min(4.5, rm.width * 0.4)),
        orientation: "horizontal",
      });
    } else if (Math.abs(rm.x - bx) < 0.6 && rm.height >= 6) {
      ops.push({
        id: `op-${idx++}`,
        kind: "window",
        floor: rm.floor,
        x: r(rm.x),
        y: r(rm.y + rm.height * 0.3),
        width: r(Math.min(4.5, rm.height * 0.4)),
        orientation: "vertical",
      });
    } else if (Math.abs(rm.x + rm.width - (bx + bw)) < 0.6 && rm.height >= 6) {
      ops.push({
        id: `op-${idx++}`,
        kind: "window",
        floor: rm.floor,
        x: r(rm.x + rm.width),
        y: r(rm.y + rm.height * 0.3),
        width: r(Math.min(4.5, rm.height * 0.4)),
        orientation: "vertical",
      });
    }
  }
  return ops;
}

function packVariant(
  variant: "A" | "B" | "C",
  plotW: number,
  plotL: number,
  req: HouseRequirements,
  pref: DesignPreferences,
  roadFacing: string
): FloorPlanData {
  const rd = (n: number) => Math.round(n * 10) / 10;
  const mx = plotW >= 26 ? 1.5 : 1.0;
  const mt = req.garden ? 2.5 : 1.5;
  const mb = req.parking_spaces > 0 ? 3.0 : 1.5;
  const bx = mx;
  const by = mt;
  const bw = rd(plotW - 2 * mx);
  const bh = rd(plotL - mt - mb);

  const rooms: RoomElement[] = [];
  if (req.garden) {
    rooms.push({
      id: "rm-garden-1",
      name: "Landscaped Lawn",
      type: "garden",
      floor: 1,
      x: bx,
      y: 0.5,
      width: bw,
      height: rd(mt - 0.5),
      color: ROOM_COLORS.garden,
      vastu_zone: "North",
    });
  }

  const floors = Math.max(1, req.floors);
  for (let floor = 1; floor <= floors; floor++) {
    const floorBeds =
      floors === 1
        ? Math.max(1, req.bedrooms)
        : floor === 1
        ? Math.max(1, Math.floor(req.bedrooms / floors))
        : Math.max(1, req.bedrooms - Math.floor(req.bedrooms / floors) * (floor - 1));
    const floorBaths =
      floors === 1
        ? Math.max(1, req.bathrooms)
        : floor === 1
        ? Math.max(1, Math.floor(req.bathrooms / floors))
        : Math.max(1, req.bathrooms - Math.floor(req.bathrooms / floors) * (floor - 1));

    if (variant === "A") {
      const frontH = rd(bh * 0.44);
      const rearH = rd(bh - frontH);
      if (floor === 1) {
        if (req.parking_spaces > 0) {
          const parkW = rd(Math.min(11.5, bw * 0.36));
          const livW = rd((bw - parkW) * 0.62);
          const kitW = rd(bw - parkW - livW);
          rooms.push(
            {
              id: `rm-f${floor}-park`,
              name: "Covered Parking",
              type: "parking",
              floor,
              x: bx,
              y: rd(by + bh - frontH),
              width: parkW,
              height: frontH,
              color: ROOM_COLORS.parking,
              vastu_zone: vastuZone(bx, by + bh - frontH, parkW, frontH, plotW, plotL),
            },
            {
              id: `rm-f${floor}-liv`,
              name: "Living Room",
              type: "living",
              floor,
              x: rd(bx + parkW),
              y: rd(by + bh - frontH),
              width: livW,
              height: frontH,
              color: ROOM_COLORS.living,
              vastu_zone: vastuZone(bx + parkW, by + bh - frontH, livW, frontH, plotW, plotL),
            },
            {
              id: `rm-f${floor}-kit`,
              name: pref.open_kitchen ? "Open Kitchen" : "Kitchen",
              type: "kitchen",
              floor,
              x: rd(bx + parkW + livW),
              y: rd(by + bh - frontH),
              width: kitW,
              height: frontH,
              color: ROOM_COLORS.kitchen,
              vastu_zone: vastuZone(bx + parkW + livW, by + bh - frontH, kitW, frontH, plotW, plotL),
            }
          );
        } else {
          const livW = rd(bw * 0.58);
          const kitW = rd(bw - livW);
          rooms.push(
            {
              id: `rm-f${floor}-liv`,
              name: "Living & Dining",
              type: "living",
              floor,
              x: bx,
              y: rd(by + bh - frontH),
              width: livW,
              height: frontH,
              color: ROOM_COLORS.living,
              vastu_zone: vastuZone(bx, by + bh - frontH, livW, frontH, plotW, plotL),
            },
            {
              id: `rm-f${floor}-kit`,
              name: pref.open_kitchen ? "Open Kitchen" : "Kitchen",
              type: "kitchen",
              floor,
              x: rd(bx + livW),
              y: rd(by + bh - frontH),
              width: kitW,
              height: frontH,
              color: ROOM_COLORS.kitchen,
              vastu_zone: vastuZone(bx + livW, by + bh - frontH, kitW, frontH, plotW, plotL),
            }
          );
        }
      } else {
        const loungeW = rd(bw * 0.65);
        rooms.push(
          {
            id: `rm-f${floor}-lounge`,
            name: "Family Lounge",
            type: "living",
            floor,
            x: bx,
            y: rd(by + bh - frontH),
            width: loungeW,
            height: frontH,
            color: ROOM_COLORS.living,
            vastu_zone: "North-West",
          },
          {
            id: `rm-f${floor}-balc`,
            name: "Front Terrace Balcony",
            type: "balcony",
            floor,
            x: rd(bx + loungeW),
            y: rd(by + bh - frontH),
            width: rd(bw - loungeW),
            height: frontH,
            color: ROOM_COLORS.balcony,
            vastu_zone: "North-East",
          }
        );
      }

      const bedZoneW = rd(bw * 0.76);
      const bathZoneW = rd(bw - bedZoneW);
      const singleBedW = rd(bedZoneW / Math.max(1, floorBeds));
      for (let i = 0; i < floorBeds; i++) {
        const isMaster = floor === 1 && i === 0;
        rooms.push({
          id: `rm-f${floor}-bed${i + 1}`,
          name: isMaster ? "Master Bedroom" : `Bedroom ${i + 1}`,
          type: isMaster ? "master_bedroom" : "bedroom",
          floor,
          x: rd(bx + i * singleBedW),
          y: by,
          width: singleBedW,
          height: rearH,
          color: isMaster ? ROOM_COLORS.master_bedroom : ROOM_COLORS.bedroom,
          vastu_zone: vastuZone(bx + i * singleBedW, by, singleBedW, rearH, plotW, plotL),
        });
      }
      const bathSlots = floorBaths + (floors > 1 ? 1 : 0);
      const bathH = rd(rearH / Math.max(1, bathSlots));
      for (let i = 0; i < floorBaths; i++) {
        rooms.push({
          id: `rm-f${floor}-bath${i + 1}`,
          name: `Bathroom ${i + 1}`,
          type: "bathroom",
          floor,
          x: rd(bx + bedZoneW),
          y: rd(by + i * bathH),
          width: bathZoneW,
          height: bathH,
          color: ROOM_COLORS.bathroom,
          vastu_zone: "North-West",
        });
      }
      if (floors > 1) {
        rooms.push({
          id: `rm-f${floor}-stair`,
          name: "Staircase",
          type: "staircase",
          floor,
          x: rd(bx + bedZoneW),
          y: rd(by + floorBaths * bathH),
          width: bathZoneW,
          height: rd(rearH - floorBaths * bathH),
          color: ROOM_COLORS.staircase,
          vastu_zone: "South-West",
        });
      }
    } else if (variant === "B") {
      const leftW = rd(bw * 0.48);
      const rightW = rd(bw - leftW);
      if (floor === 1) {
        const topH = rd(bh * 0.52);
        const botH = rd(bh - topH);
        rooms.push({
          id: `rm-f${floor}-bed1`,
          name: "Master Bedroom (SW)",
          type: "master_bedroom",
          floor,
          x: bx,
          y: rd(by + topH),
          width: leftW,
          height: botH,
          color: ROOM_COLORS.master_bedroom,
          vastu_zone: "South-West",
        });
        const subBeds = Math.max(1, floorBeds - 1);
        const subW = rd(leftW / (subBeds + 0.5));
        for (let i = 0; i < subBeds; i++) {
          rooms.push({
            id: `rm-f${floor}-bed${i + 2}`,
            name: `Bedroom ${i + 2}`,
            type: "bedroom",
            floor,
            x: rd(bx + i * subW),
            y: by,
            width: subW,
            height: topH,
            color: ROOM_COLORS.bedroom,
            vastu_zone: "North-West",
          });
        }
        const bathX = rd(bx + subBeds * subW);
        const bathW = rd(leftW - subBeds * subW);
        const bathH = rd(topH / Math.max(1, floorBaths));
        for (let i = 0; i < floorBaths; i++) {
          rooms.push({
            id: `rm-f${floor}-bath${i + 1}`,
            name: `Bath ${i + 1}`,
            type: "bathroom",
            floor,
            x: bathX,
            y: rd(by + i * bathH),
            width: bathW,
            height: bathH,
            color: ROOM_COLORS.bathroom,
            vastu_zone: "West",
          });
        }
        const livH = rd(bh * 0.42);
        const dinH = rd(bh * 0.28);
        const kitH = rd(bh - livH - dinH);
        rooms.push(
          {
            id: `rm-f${floor}-liv`,
            name: "Living Hall (NE)",
            type: "living",
            floor,
            x: rd(bx + leftW),
            y: by,
            width: rightW,
            height: livH,
            color: ROOM_COLORS.living,
            vastu_zone: "North-East",
          },
          {
            id: `rm-f${floor}-din`,
            name: "Dining & Courtyard",
            type: "dining",
            floor,
            x: rd(bx + leftW),
            y: rd(by + livH),
            width: rightW,
            height: dinH,
            color: ROOM_COLORS.dining,
            vastu_zone: "East",
          },
          {
            id: `rm-f${floor}-kit`,
            name: "Agni Kitchen (SE)",
            type: "kitchen",
            floor,
            x: rd(bx + leftW),
            y: rd(by + livH + dinH),
            width: rightW,
            height: kitH,
            color: ROOM_COLORS.kitchen,
            vastu_zone: "South-East",
          }
        );
      } else {
        const bH = rd(bh / Math.max(1, floorBeds));
        for (let i = 0; i < floorBeds; i++) {
          rooms.push({
            id: `rm-f${floor}-bed${i + 1}`,
            name: `Upper Bedroom ${i + 1}`,
            type: "bedroom",
            floor,
            x: bx,
            y: rd(by + i * bH),
            width: leftW,
            height: bH,
            color: ROOM_COLORS.bedroom,
            vastu_zone: "West",
          });
        }
        rooms.push(
          {
            id: `rm-f${floor}-balc`,
            name: "East Sit-Out Terrace",
            type: "balcony",
            floor,
            x: rd(bx + leftW),
            y: by,
            width: rightW,
            height: rd(bh * 0.55),
            color: ROOM_COLORS.balcony,
            vastu_zone: "North-East",
          },
          {
            id: `rm-f${floor}-bath1`,
            name: "Upper Bath",
            type: "bathroom",
            floor,
            x: rd(bx + leftW),
            y: rd(by + bh * 0.55),
            width: rightW,
            height: rd(bh * 0.45),
            color: ROOM_COLORS.bathroom,
            vastu_zone: "South-East",
          }
        );
      }
    } else {
      const greatH = rd(bh * 0.48);
      const suiteH = rd(bh - greatH);
      if (floor === 1) {
        const livW = rd(bw * 0.44);
        const dinW = rd(bw * 0.28);
        const kitW = rd(bw - livW - dinW);
        rooms.push(
          {
            id: `rm-f${floor}-liv`,
            name: "Great Living Pavilion",
            type: "living",
            floor,
            x: bx,
            y: by,
            width: livW,
            height: greatH,
            color: ROOM_COLORS.living,
            vastu_zone: "North-West",
          },
          {
            id: `rm-f${floor}-din`,
            name: "Central Dining",
            type: "dining",
            floor,
            x: rd(bx + livW),
            y: by,
            width: dinW,
            height: greatH,
            color: ROOM_COLORS.dining,
            vastu_zone: "North",
          },
          {
            id: `rm-f${floor}-kit`,
            name: "Island Kitchen",
            type: "kitchen",
            floor,
            x: rd(bx + livW + dinW),
            y: by,
            width: kitW,
            height: greatH,
            color: ROOM_COLORS.kitchen,
            vastu_zone: "North-East",
          }
        );
      } else {
        rooms.push({
          id: `rm-f${floor}-balc`,
          name: "Sky Deck & Study",
          type: "balcony",
          floor,
          x: bx,
          y: by,
          width: bw,
          height: greatH,
          color: ROOM_COLORS.balcony,
          vastu_zone: "North",
        });
      }
      const cols = floorBeds + floorBaths;
      const unitW = rd(bw / Math.max(1, cols));
      for (let i = 0; i < floorBeds; i++) {
        const isMaster = i === 0 && floor === 1;
        rooms.push({
          id: `rm-f${floor}-bed${i + 1}`,
          name: isMaster ? "Primary Suite" : `Suite ${i + 1}`,
          type: isMaster ? "master_bedroom" : "bedroom",
          floor,
          x: rd(bx + i * unitW),
          y: rd(by + greatH),
          width: unitW,
          height: suiteH,
          color: isMaster ? ROOM_COLORS.master_bedroom : ROOM_COLORS.bedroom,
          vastu_zone: isMaster ? "South-West" : "South",
        });
      }
      for (let i = 0; i < floorBaths; i++) {
        rooms.push({
          id: `rm-f${floor}-bath${i + 1}`,
          name: `Ensuite Bath ${i + 1}`,
          type: "bathroom",
          floor,
          x: rd(bx + (floorBeds + i) * unitW),
          y: rd(by + greatH),
          width: i < floorBaths - 1 ? unitW : rd(bw - (floorBeds + i) * unitW),
          height: suiteH,
          color: ROOM_COLORS.bathroom,
          vastu_zone: "South-East",
        });
      }
    }
  }

  const furniture = rooms.flatMap((rm, idx) => buildFurniture(rm, `fn-${variant}-${idx}`));
  const openings = generateOpenings(rooms, bx, by, bw, bh);
  const builtUp = Math.round(rooms.filter((r) => r.type !== "garden").reduce((acc, r) => acc + r.width * r.height, 0));

  const meta =
    variant === "A"
      ? {
          name: "Option A · Balanced Spine Layout",
          subtitle: "Clean circulation separating public living zone from private sleeping quarters",
          vastu: pref.vastu_enabled ? 88 : 82,
          eff: 92,
          notes: [
            "Dedicated entry foyer and covered parking along road frontage",
            "Cross-ventilated rear bedrooms with grouped wet-wall plumbing",
            `Optimized for ${pref.style} architectural massing`,
          ],
        }
      : variant === "B"
      ? {
          name: "Option B · Vastu-Aligned Dual Wing",
          subtitle: "South-East Agni kitchen, North-East living hall, and South-West master suite",
          vastu: pref.vastu_enabled ? 96 : 89,
          eff: 88,
          notes: [
            "96% Vastu compliance: NE morning light in living & dining zones",
            "Private sleeping wing buffered from street noise",
            "Ideal daylight penetration across East and North walls",
          ],
        }
      : {
          name: "Option C · Open-Concept Pavilion",
          subtitle: "Expansive social pavilion with seamless living-dining-kitchen flow",
          vastu: pref.vastu_enabled ? 84 : 80,
          eff: 94,
          notes: [
            "Wide unobstructed span for modern open-concept entertaining",
            "High spatial efficiency with minimal corridor loss",
            "Flexible suite partitions ready for customization in Studio",
          ],
        };

  return {
    id: `alt-${variant.toLowerCase()}`,
    name: meta.name,
    subtitle: meta.subtitle,
    style_tag: pref.style,
    vastu_score: meta.vastu,
    efficiency_score: meta.eff,
    built_up_sqft: builtUp,
    plot_width_ft: plotW,
    plot_length_ft: plotL,
    road_facing: roadFacing,
    notes: meta.notes,
    rooms,
    openings,
    furniture,
    walls: [],
  };
}

export function generateFloorPlansLocally(
  plot: PlotDetails,
  requirements: HouseRequirements,
  preferences: DesignPreferences
): FloorPlanData[] {
  const pw = toFeet(plot.plot_width, plot.unit);
  const pl = toFeet(plot.plot_length, plot.unit);
  return [
    packVariant("A", pw, pl, requirements, preferences, plot.road_facing),
    packVariant("B", pw, pl, requirements, preferences, plot.road_facing),
    packVariant("C", pw, pl, requirements, preferences, plot.road_facing),
  ];
}

export function computeCostLocally(params: {
  built_up_sqft: number;
  floors: number;
  finish_tier: "Economy" | "Standard" | "Premium" | "Luxury";
  city_tier: "Tier 1 Metro" | "Tier 2 City" | "Suburban / Town";
  include_interior: boolean;
  currency: "USD" | "INR";
}): CostEstimateResult {
  const baseUsd = { Economy: 105, Standard: 142, Premium: 195, Luxury: 265 }[params.finish_tier];
  const baseInr = { Economy: 1750, Standard: 2250, Premium: 3050, Luxury: 4150 }[params.finish_tier];
  const mult = { "Tier 1 Metro": 1.18, "Tier 2 City": 1.0, "Suburban / Town": 0.88 }[params.city_tier];
  const totalArea = params.built_up_sqft * params.floors;
  const rate =
    (params.currency === "INR" ? baseInr : baseUsd) * mult * (params.include_interior ? 1.16 : 1.0);
  const total = Math.round(totalArea * rate);

  const weights = [
    ["Excavation & Foundation", 0.12, "Footings, plinth beam, waterproofing & soil treatment"],
    ["RCC Structure & Masonry", 0.28, "Columns, slabs, brickwork/blocks & structural steel"],
    ["Roofing & Waterproofing", 0.08, "Terrace slab insulation, screed & exterior weathercoat"],
    ["Doors, Windows & Glazing", 0.1, "Main timber/steel doors, UPVC/aluminum double-glazed windows"],
    ["Flooring, Wall Tiling & Stone", 0.14, "Vitrified/hardwood flooring, bathroom tiles & granite counters"],
    ["Electrical & Plumbing (MEP)", 0.13, "Concealed wiring, switchgear, CPVC piping & sanitaryware"],
    ["Painting & Exterior Facade", 0.07, "Interior emulsion, cladding accents & architectural lighting"],
    ["Design, Permits & Contingency", 0.08, "Architectural drawings, municipal approvals & 5% buffer"],
  ] as const;

  return {
    currency: params.currency,
    total_built_up_sqft: Math.round(totalArea),
    cost_per_sqft: Math.round(rate * 100) / 100,
    total_estimated_cost: total,
    min_range: Math.round(total * 0.92),
    max_range: Math.round(total * 1.09),
    estimated_months: Math.max(6, Math.min(22, Math.round(6 + totalArea / 650 + (params.floors - 1) * 2.5))),
    breakdown: weights.map(([category, w, description]) => ({
      category,
      percentage: Math.round(w * 100),
      amount: Math.round(total * w),
      description,
    })),
  };
}

export const LOCAL_DESIGNS: DesignTemplate[] = [
  {
    id: "tpl-modern-pavilion",
    title: "The Horizon Glass Pavilion",
    category: "Modern Houses",
    style: "Modern",
    plot_label: "40 × 60 ft",
    area_sqft: 2400,
    floors: 2,
    bedrooms: 4,
    bathrooms: 3,
    vastu_score: 92,
    thumbnail: "/images/hero-modern-house.png",
    summary: "Cantilevered concrete planes with floor-to-ceiling glazing, open-plan living, and landscaped courtyard.",
    spec: {
      plot: { plot_length: 60, plot_width: 40, unit: "ft", plot_shape: "Rectangular", plot_orientation: "North", road_facing: "East" },
      requirements: { floors: 2, bedrooms: 4, bathrooms: 3, kitchen: 1, living_room: 1, dining_room: 1, parking_spaces: 2, balconies: 2, garden: true },
      preferences: { style: "Modern", vastu_enabled: true, budget_range: "Premium ($180k - $280k)", natural_lighting: "High", ventilation: "Cross-Ventilation", open_kitchen: true },
    },
  },
  {
    id: "tpl-contemporary-ridge",
    title: "Cedar & Stone Ridge",
    category: "Contemporary Houses",
    style: "Contemporary",
    plot_label: "35 × 50 ft",
    area_sqft: 1750,
    floors: 2,
    bedrooms: 3,
    bathrooms: 3,
    vastu_score: 90,
    thumbnail: "/images/style-contemporary.png",
    summary: "Warm timber soffits balanced with stone cladding, double-height foyer, and sunlit terrace deck.",
    spec: {
      plot: { plot_length: 50, plot_width: 35, unit: "ft", plot_shape: "Rectangular", plot_orientation: "North", road_facing: "North" },
      requirements: { floors: 2, bedrooms: 3, bathrooms: 3, kitchen: 1, living_room: 1, dining_room: 1, parking_spaces: 1, balconies: 2, garden: true },
      preferences: { style: "Contemporary", vastu_enabled: true, budget_range: "Standard ($120k - $180k)", natural_lighting: "High", ventilation: "Cross-Ventilation", open_kitchen: true },
    },
  },
  {
    id: "tpl-luxury-villa",
    title: "Aurelia Courtyard Villa",
    category: "Luxury Villas",
    style: "Luxury",
    plot_label: "50 × 80 ft",
    area_sqft: 3800,
    floors: 2,
    bedrooms: 5,
    bathrooms: 5,
    vastu_score: 94,
    thumbnail: "/images/style-luxury-villa.png",
    summary: "Resort-inspired villa featuring central water court, guest pavilion, and expansive wraparound terrace.",
    spec: {
      plot: { plot_length: 80, plot_width: 50, unit: "ft", plot_shape: "Rectangular", plot_orientation: "North", road_facing: "East" },
      requirements: { floors: 2, bedrooms: 5, bathrooms: 5, kitchen: 1, living_room: 2, dining_room: 1, parking_spaces: 2, balconies: 3, garden: true },
      preferences: { style: "Luxury", vastu_enabled: true, budget_range: "Luxury ($300k+)", natural_lighting: "High", ventilation: "Courtyard Stack", open_kitchen: true },
    },
  },
  {
    id: "tpl-indian-courtyard",
    title: "Nalukettu Heritage Retreat",
    category: "Traditional Indian Houses",
    style: "Traditional",
    plot_label: "40 × 50 ft",
    area_sqft: 1950,
    floors: 1,
    bedrooms: 3,
    bathrooms: 3,
    vastu_score: 98,
    thumbnail: "/images/style-traditional-indian.png",
    summary: "100% Vastu-aligned courtyard residence with terracotta Mangalore roof, teak verandah, and jaali breeze walls.",
    spec: {
      plot: { plot_length: 50, plot_width: 40, unit: "ft", plot_shape: "Rectangular", plot_orientation: "North", road_facing: "East" },
      requirements: { floors: 1, bedrooms: 3, bathrooms: 3, kitchen: 1, living_room: 1, dining_room: 1, parking_spaces: 1, balconies: 1, garden: true },
      preferences: { style: "Traditional", vastu_enabled: true, budget_range: "Standard ($120k - $180k)", natural_lighting: "High", ventilation: "Courtyard Stack", open_kitchen: false },
    },
  },
  {
    id: "tpl-minimalist-zen",
    title: "Kanso Minimalist Residence",
    category: "Minimalist Homes",
    style: "Minimalist",
    plot_label: "30 × 45 ft",
    area_sqft: 1350,
    floors: 1,
    bedrooms: 3,
    bathrooms: 2,
    vastu_score: 89,
    thumbnail: "/images/style-minimalist.png",
    summary: "Calm Scandinavian-Japanese lines, clutter-free built-in storage, and serene gravel pocket garden.",
    spec: {
      plot: { plot_length: 45, plot_width: 30, unit: "ft", plot_shape: "Rectangular", plot_orientation: "North", road_facing: "North" },
      requirements: { floors: 1, bedrooms: 3, bathrooms: 2, kitchen: 1, living_room: 1, dining_room: 1, parking_spaces: 1, balconies: 0, garden: true },
      preferences: { style: "Minimalist", vastu_enabled: true, budget_range: "Standard ($120k - $180k)", natural_lighting: "High", ventilation: "Cross-Ventilation", open_kitchen: true },
    },
  },
  {
    id: "tpl-budget-smart",
    title: "Smart 30×40 Starter Home",
    category: "Budget-Friendly Homes",
    style: "Modern",
    plot_label: "30 × 40 ft",
    area_sqft: 1080,
    floors: 1,
    bedrooms: 3,
    bathrooms: 2,
    vastu_score: 91,
    thumbnail: "/images/style-budget-friendly.png",
    summary: "Cost-engineered 3BHK layout maximizing usable carpet area with zero wasted corridor space.",
    spec: {
      plot: { plot_length: 40, plot_width: 30, unit: "ft", plot_shape: "Rectangular", plot_orientation: "North", road_facing: "East" },
      requirements: { floors: 1, bedrooms: 3, bathrooms: 2, kitchen: 1, living_room: 1, dining_room: 1, parking_spaces: 1, balconies: 0, garden: true },
      preferences: { style: "Modern", vastu_enabled: true, budget_range: "Budget ($75k - $120k)", natural_lighting: "Balanced", ventilation: "Cross-Ventilation", open_kitchen: true },
    },
  },
];

export function createInitialSeedProjects(): Project[] {
  const makeProject = (
    id: string,
    name: string,
    status: string,
    thumbnail: string,
    plot: PlotDetails,
    requirements: HouseRequirements,
    preferences: DesignPreferences,
    estimated_cost: number,
    updated_at: string
  ): Project => {
    const alts = generateFloorPlansLocally(plot, requirements, preferences);
    return {
      id,
      name,
      status,
      thumbnail,
      plot,
      requirements,
      preferences,
      floor_plan: alts[0],
      alternatives: alts,
      estimated_cost,
      updated_at,
    };
  };

  return [
    makeProject(
      "proj-horizon-3040",
      "Oakridge 30×40 Family Residence",
      "Approved Plan",
      "/images/style-budget-friendly.png",
      { plot_length: 40, plot_width: 30, unit: "ft", plot_shape: "Rectangular", plot_orientation: "North", road_facing: "East" },
      { floors: 1, bedrooms: 3, bathrooms: 2, kitchen: 1, living_room: 1, dining_room: 1, parking_spaces: 1, balconies: 0, garden: true },
      { style: "Modern", vastu_enabled: true, budget_range: "Standard ($120k - $180k)", natural_lighting: "High", ventilation: "Cross-Ventilation", open_kitchen: true },
      148500,
      new Date(Date.now() - 3 * 3600 * 1000).toISOString()
    ),
    makeProject(
      "proj-cedar-duplex",
      "Cedar Ridge Duplex",
      "In Studio",
      "/images/style-contemporary.png",
      { plot_length: 50, plot_width: 35, unit: "ft", plot_shape: "Rectangular", plot_orientation: "North", road_facing: "East" },
      { floors: 2, bedrooms: 4, bathrooms: 3, kitchen: 1, living_room: 1, dining_room: 1, parking_spaces: 1, balconies: 1, garden: true },
      { style: "Contemporary", vastu_enabled: true, budget_range: "Premium ($180k - $280k)", natural_lighting: "High", ventilation: "Cross-Ventilation", open_kitchen: true },
      245000,
      new Date(Date.now() - 2 * 86400 * 1000).toISOString()
    ),
    makeProject(
      "proj-nalukettu",
      "East-Facing Vastu Courtyard",
      "3D Review",
      "/images/style-traditional-indian.png",
      { plot_length: 50, plot_width: 40, unit: "ft", plot_shape: "Rectangular", plot_orientation: "North", road_facing: "East" },
      { floors: 1, bedrooms: 3, bathrooms: 3, kitchen: 1, living_room: 1, dining_room: 1, parking_spaces: 1, balconies: 0, garden: true },
      { style: "Traditional", vastu_enabled: true, budget_range: "Standard ($120k - $180k)", natural_lighting: "High", ventilation: "Courtyard Stack", open_kitchen: false },
      198000,
      new Date(Date.now() - 5 * 86400 * 1000).toISOString()
    ),
    makeProject(
      "proj-kanso-min",
      "Kanso Minimalist Villa",
      "Draft",
      "/images/style-minimalist.png",
      { plot_length: 45, plot_width: 30, unit: "ft", plot_shape: "Rectangular", plot_orientation: "North", road_facing: "North" },
      { floors: 1, bedrooms: 2, bathrooms: 2, kitchen: 1, living_room: 1, dining_room: 1, parking_spaces: 1, balconies: 0, garden: true },
      { style: "Minimalist", vastu_enabled: false, budget_range: "Standard ($120k - $180k)", natural_lighting: "High", ventilation: "Cross-Ventilation", open_kitchen: true },
      132000,
      new Date(Date.now() - 9 * 86400 * 1000).toISOString()
    ),
  ];
}
