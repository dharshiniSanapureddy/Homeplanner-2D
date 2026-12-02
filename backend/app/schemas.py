from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class AuthRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=4, max_length=160)
    password: str = Field(..., min_length=6, max_length=128)


class AuthLoginRequest(BaseModel):
    email: str
    password: str
    remember_me: bool = False


class AuthUserResponse(BaseModel):
    id: str
    full_name: str
    email: str
    role: str = "Homeowner"


class AuthResponse(BaseModel):
    token: str
    user: AuthUserResponse


class PlotDetails(BaseModel):
    plot_length: float = Field(40.0, gt=10, le=500)
    plot_width: float = Field(30.0, gt=10, le=500)
    unit: Literal["ft", "m"] = "ft"
    plot_shape: str = "Rectangular"
    plot_orientation: str = "North"
    road_facing: str = "East"


class HouseRequirements(BaseModel):
    floors: int = Field(1, ge=1, le=4)
    bedrooms: int = Field(3, ge=1, le=8)
    bathrooms: int = Field(2, ge=1, le=8)
    kitchen: int = Field(1, ge=1, le=3)
    living_room: int = Field(1, ge=0, le=3)
    dining_room: int = Field(1, ge=0, le=2)
    parking_spaces: int = Field(1, ge=0, le=4)
    balconies: int = Field(1, ge=0, le=6)
    garden: bool = True


class DesignPreferences(BaseModel):
    style: str = "Modern"
    vastu_enabled: bool = True
    budget_range: str = "Standard ($120k - $180k)"
    natural_lighting: str = "High"
    ventilation: str = "Cross-Ventilation"
    open_kitchen: bool = True


class RoomElement(BaseModel):
    id: str
    name: str
    type: str
    floor: int = 1
    x: float
    y: float
    width: float
    height: float
    color: Optional[str] = None
    vastu_zone: Optional[str] = None


class OpeningElement(BaseModel):
    id: str
    kind: Literal["door", "window"]
    floor: int = 1
    x: float
    y: float
    width: float
    orientation: Literal["horizontal", "vertical"] = "horizontal"
    swing: Optional[str] = "in-right"


class FurnitureElement(BaseModel):
    id: str
    kind: str
    label: str
    floor: int = 1
    x: float
    y: float
    width: float
    height: float
    rotation: float = 0


class CustomWall(BaseModel):
    id: str
    floor: int = 1
    x1: float
    y1: float
    x2: float
    y2: float
    thickness: float = 0.75


class FloorPlanAlternative(BaseModel):
    id: str
    name: str
    subtitle: str
    style_tag: str
    vastu_score: int
    efficiency_score: int
    built_up_sqft: float
    plot_width_ft: float
    plot_length_ft: float
    road_facing: str
    notes: List[str]
    rooms: List[RoomElement]
    openings: List[OpeningElement]
    furniture: List[FurnitureElement]
    walls: List[CustomWall] = []


class FloorPlanGenerateRequest(BaseModel):
    plot: PlotDetails
    requirements: HouseRequirements
    preferences: DesignPreferences


class ProjectCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    status: str = "In Design"
    thumbnail: str = "/images/style-contemporary.png"
    plot: PlotDetails
    requirements: HouseRequirements
    preferences: DesignPreferences
    floor_plan: Optional[Dict[str, Any]] = None
    alternatives: Optional[List[Dict[str, Any]]] = None


class ProjectUpdateRequest(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    floor_plan: Optional[Dict[str, Any]] = None
    requirements: Optional[Dict[str, Any]] = None
    preferences: Optional[Dict[str, Any]] = None
    estimated_cost: Optional[float] = None


class CostEstimateRequest(BaseModel):
    built_up_sqft: float = Field(1200.0, gt=100)
    floors: int = Field(1, ge=1, le=5)
    finish_tier: Literal["Economy", "Standard", "Premium", "Luxury"] = "Standard"
    city_tier: Literal["Tier 1 Metro", "Tier 2 City", "Suburban / Town"] = "Tier 2 City"
    include_interior: bool = True
    currency: Literal["USD", "INR"] = "USD"


class OllamaBriefRequest(BaseModel):
    project_name: str
    plot_width_ft: float
    plot_length_ft: float
    style: str
    bedrooms: int
    vastu_enabled: bool = True
