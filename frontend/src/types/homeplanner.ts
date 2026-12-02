export type AppRoute =
  | "landing"
  | "login"
  | "register"
  | "dashboard"
  | "projects"
  | "create-project"
  | "studio"
  | "viewer-3d"
  | "interiors"
  | "cost-estimator"
  | "explore"
  | "settings";

export interface User {
  id: string;
  full_name: string;
  email: string;
  role: string;
}

export interface PlotDetails {
  plot_length: number;
  plot_width: number;
  unit: "ft" | "m";
  plot_shape: string;
  plot_orientation: string;
  road_facing: string;
}

export interface HouseRequirements {
  floors: number;
  bedrooms: number;
  bathrooms: number;
  kitchen: number;
  living_room: number;
  dining_room: number;
  parking_spaces: number;
  balconies: number;
  garden: boolean;
}

export interface DesignPreferences {
  style: string;
  vastu_enabled: boolean;
  budget_range: string;
  natural_lighting: string;
  ventilation: string;
  open_kitchen: boolean;
}

export interface RoomElement {
  id: string;
  name: string;
  type: string;
  floor: number;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  vastu_zone?: string;
}

export interface OpeningElement {
  id: string;
  kind: "door" | "window";
  floor: number;
  x: number;
  y: number;
  width: number;
  orientation: "horizontal" | "vertical";
  swing?: string;
}

export interface FurnitureElement {
  id: string;
  kind: string;
  label: string;
  floor: number;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
}

export interface CustomWall {
  id: string;
  floor: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness: number;
}

export interface FloorPlanData {
  id: string;
  name: string;
  subtitle: string;
  style_tag: string;
  vastu_score: number;
  efficiency_score: number;
  built_up_sqft: number;
  plot_width_ft: number;
  plot_length_ft: number;
  road_facing: string;
  notes: string[];
  rooms: RoomElement[];
  openings: OpeningElement[];
  furniture: FurnitureElement[];
  walls: CustomWall[];
}

export interface Project {
  id: string;
  name: string;
  status: string;
  thumbnail: string;
  plot: PlotDetails;
  requirements: HouseRequirements;
  preferences: DesignPreferences;
  floor_plan: FloorPlanData;
  alternatives: FloorPlanData[];
  estimated_cost: number;
  updated_at: string;
}

export interface DesignTemplate {
  id: string;
  title: string;
  category: string;
  style: string;
  plot_label: string;
  area_sqft: number;
  floors: number;
  bedrooms: number;
  bathrooms: number;
  vastu_score: number;
  thumbnail: string;
  summary: string;
  spec: {
    plot: PlotDetails;
    requirements: HouseRequirements;
    preferences: DesignPreferences;
  };
}

export interface CostBreakdownItem {
  category: string;
  percentage: number;
  amount: number;
  description: string;
}

export interface CostEstimateResult {
  currency: "USD" | "INR";
  total_built_up_sqft: number;
  cost_per_sqft: number;
  total_estimated_cost: number;
  min_range: number;
  max_range: number;
  estimated_months: number;
  breakdown: CostBreakdownItem[];
}
