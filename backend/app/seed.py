import hashlib
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from .models import DesignTemplate, Project, User
from .schemas import DesignPreferences, HouseRequirements, PlotDetails
from .services.floorplan_generator import generate_floor_plan_alternatives


def hash_password(password: str) -> str:
    return hashlib.sha256(f"homeplanner-salt::{password}".encode("utf-8")).hexdigest()


DESIGN_TEMPLATES = [
    {
        "id": "tpl-modern-pavilion",
        "title": "The Horizon Glass Pavilion",
        "category": "Modern Houses",
        "style": "Modern",
        "plot_label": "40 × 60 ft",
        "area_sqft": 2400,
        "floors": 2,
        "bedrooms": 4,
        "bathrooms": 3,
        "vastu_score": 92,
        "thumbnail": "/images/hero-modern-house.png",
        "summary": "Cantilevered concrete planes with floor-to-ceiling glazing, open-plan living, and landscaped courtyard.",
        "spec": {
            "plot": {"plot_length": 60, "plot_width": 40, "unit": "ft", "plot_shape": "Rectangular", "plot_orientation": "North", "road_facing": "East"},
            "requirements": {"floors": 2, "bedrooms": 4, "bathrooms": 3, "kitchen": 1, "living_room": 1, "dining_room": 1, "parking_spaces": 2, "balconies": 2, "garden": True},
            "preferences": {"style": "Modern", "vastu_enabled": True, "budget_range": "Premium ($180k - $280k)", "natural_lighting": "High", "ventilation": "Cross-Ventilation", "open_kitchen": True},
        },
    },
    {
        "id": "tpl-contemporary-ridge",
        "title": "Cedar & Stone Ridge",
        "category": "Contemporary Houses",
        "style": "Contemporary",
        "plot_label": "35 × 50 ft",
        "area_sqft": 1750,
        "floors": 2,
        "bedrooms": 3,
        "bathrooms": 3,
        "vastu_score": 90,
        "thumbnail": "/images/style-contemporary.png",
        "summary": "Warm timber soffits balanced with stone cladding, double-height foyer, and sunlit terrace deck.",
        "spec": {
            "plot": {"plot_length": 50, "plot_width": 35, "unit": "ft", "plot_shape": "Rectangular", "plot_orientation": "North", "road_facing": "North"},
            "requirements": {"floors": 2, "bedrooms": 3, "bathrooms": 3, "kitchen": 1, "living_room": 1, "dining_room": 1, "parking_spaces": 1, "balconies": 2, "garden": True},
            "preferences": {"style": "Contemporary", "vastu_enabled": True, "budget_range": "Standard ($120k - $180k)", "natural_lighting": "High", "ventilation": "Cross-Ventilation", "open_kitchen": True},
        },
    },
    {
        "id": "tpl-luxury-villa",
        "title": "Aurelia Courtyard Villa",
        "category": "Luxury Villas",
        "style": "Luxury",
        "plot_label": "50 × 80 ft",
        "area_sqft": 3800,
        "floors": 2,
        "bedrooms": 5,
        "bathrooms": 5,
        "vastu_score": 94,
        "thumbnail": "/images/style-luxury-villa.png",
        "summary": "Resort-inspired villa featuring central water court, guest pavilion, and expansive wraparound terrace.",
        "spec": {
            "plot": {"plot_length": 80, "plot_width": 50, "unit": "ft", "plot_shape": "Rectangular", "plot_orientation": "North", "road_facing": "East"},
            "requirements": {"floors": 2, "bedrooms": 5, "bathrooms": 5, "kitchen": 1, "living_room": 2, "dining_room": 1, "parking_spaces": 2, "balconies": 3, "garden": True},
            "preferences": {"style": "Luxury", "vastu_enabled": True, "budget_range": "Luxury ($300k+)", "natural_lighting": "High", "ventilation": "Courtyard Stack", "open_kitchen": True},
        },
    },
    {
        "id": "tpl-indian-courtyard",
        "title": "Nalukettu Heritage Retreat",
        "category": "Traditional Indian Houses",
        "style": "Traditional",
        "plot_label": "40 × 50 ft",
        "area_sqft": 1950,
        "floors": 1,
        "bedrooms": 3,
        "bathrooms": 3,
        "vastu_score": 98,
        "thumbnail": "/images/style-traditional-indian.png",
        "summary": "100% Vastu-aligned courtyard residence with terracotta Mangalore roof, teak verandah, and jaali breeze walls.",
        "spec": {
            "plot": {"plot_length": 50, "plot_width": 40, "unit": "ft", "plot_shape": "Rectangular", "plot_orientation": "North", "road_facing": "East"},
            "requirements": {"floors": 1, "bedrooms": 3, "bathrooms": 3, "kitchen": 1, "living_room": 1, "dining_room": 1, "parking_spaces": 1, "balconies": 1, "garden": True},
            "preferences": {"style": "Traditional", "vastu_enabled": True, "budget_range": "Standard ($120k - $180k)", "natural_lighting": "High", "ventilation": "Courtyard Stack", "open_kitchen": False},
        },
    },
    {
        "id": "tpl-minimalist-zen",
        "title": "Kanso Minimalist Residence",
        "category": "Minimalist Homes",
        "style": "Minimalist",
        "plot_label": "30 × 45 ft",
        "area_sqft": 1350,
        "floors": 1,
        "bedrooms": 3,
        "bathrooms": 2,
        "vastu_score": 89,
        "thumbnail": "/images/style-minimalist.png",
        "summary": "Calm Scandinavian-Japanese lines, clutter-free built-in storage, and serene gravel pocket garden.",
        "spec": {
            "plot": {"plot_length": 45, "plot_width": 30, "unit": "ft", "plot_shape": "Rectangular", "plot_orientation": "North", "road_facing": "North"},
            "requirements": {"floors": 1, "bedrooms": 3, "bathrooms": 2, "kitchen": 1, "living_room": 1, "dining_room": 1, "parking_spaces": 1, "balconies": 0, "garden": True},
            "preferences": {"style": "Minimalist", "vastu_enabled": True, "budget_range": "Standard ($120k - $180k)", "natural_lighting": "High", "ventilation": "Cross-Ventilation", "open_kitchen": True},
        },
    },
    {
        "id": "tpl-budget-smart",
        "title": "Smart 30×40 Starter Home",
        "category": "Budget-Friendly Homes",
        "style": "Modern",
        "plot_label": "30 × 40 ft",
        "area_sqft": 1080,
        "floors": 1,
        "bedrooms": 3,
        "bathrooms": 2,
        "vastu_score": 91,
        "thumbnail": "/images/style-budget-friendly.png",
        "summary": "Cost-engineered 3BHK layout maximizing usable carpet area with zero wasted corridor space.",
        "spec": {
            "plot": {"plot_length": 40, "plot_width": 30, "unit": "ft", "plot_shape": "Rectangular", "plot_orientation": "North", "road_facing": "East"},
            "requirements": {"floors": 1, "bedrooms": 3, "bathrooms": 2, "kitchen": 1, "living_room": 1, "dining_room": 1, "parking_spaces": 1, "balconies": 0, "garden": True},
            "preferences": {"style": "Modern", "vastu_enabled": True, "budget_range": "Budget ($75k - $120k)", "natural_lighting": "Balanced", "ventilation": "Cross-Ventilation", "open_kitchen": True},
        },
    },
]


def seed_database(db: Session) -> None:
    # Seed demo user
    demo_user = db.query(User).filter(User.email == "arjun@homeplanner.io").first()
    if not demo_user:
        demo_user = User(
            id="user-demo-1",
            full_name="Arjun Mehta",
            email="arjun@homeplanner.io",
            password_hash=hash_password("HomePlanner123!"),
            role="Lead Homeowner",
        )
        db.add(demo_user)
        db.flush()

    # Seed design templates
    for tpl in DESIGN_TEMPLATES:
        if not db.query(DesignTemplate).filter(DesignTemplate.id == tpl["id"]).first():
            db.add(DesignTemplate(**tpl))

    # Seed initial sample projects if user has none
    if db.query(Project).count() == 0:
        now = datetime.now(timezone.utc)
        samples = [
            ("proj-horizon-3040", "Oakridge 30×40 Family Residence", "Approved Plan", "/images/style-budget-friendly.png", 40, 30, 1, 3, 2, "Modern", True, 148500, now - timedelta(hours=3)),
            ("proj-cedar-duplex", "Cedar Ridge Duplex", "In Studio", "/images/style-contemporary.png", 50, 35, 2, 4, 3, "Contemporary", True, 245000, now - timedelta(days=2)),
            ("proj-nalukettu", "East-Facing Vastu Courtyard", "3D Review", "/images/style-traditional-indian.png", 50, 40, 1, 3, 3, "Traditional", True, 198000, now - timedelta(days=5)),
            ("proj-kanso-min", "Kanso Minimalist Villa", "Draft", "/images/style-minimalist.png", 45, 30, 1, 2, 2, "Minimalist", False, 132000, now - timedelta(days=9)),
        ]
        for pid, name, status, thumb, plen, pw, floors, beds, baths, style, vastu, cost, updated in samples:
            plot = PlotDetails(plot_length=plen, plot_width=pw, unit="ft", plot_shape="Rectangular", plot_orientation="North", road_facing="East")
            req = HouseRequirements(floors=floors, bedrooms=beds, bathrooms=baths, kitchen=1, living_room=1, dining_room=1, parking_spaces=1, balconies=1 if floors > 1 else 0, garden=True)
            pref = DesignPreferences(style=style, vastu_enabled=vastu, open_kitchen=True)
            alts = [a.model_dump() for a in generate_floor_plan_alternatives(plot, req, pref)]
            db.add(
                Project(
                    id=pid,
                    user_id=demo_user.id,
                    name=name,
                    status=status,
                    thumbnail=thumb,
                    plot_length=plen,
                    plot_width=pw,
                    unit="ft",
                    plot_shape="Rectangular",
                    plot_orientation="North",
                    road_facing="East",
                    requirements=req.model_dump(),
                    preferences=pref.model_dump(),
                    floor_plan=alts[0],
                    alternatives=alts,
                    estimated_cost=cost,
                    created_at=updated - timedelta(days=3),
                    updated_at=updated,
                )
            )
    db.commit()
