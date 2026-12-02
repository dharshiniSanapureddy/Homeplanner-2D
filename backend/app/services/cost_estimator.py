from ..schemas import CostEstimateRequest


BASE_RATE_USD = {
    "Economy": 105.0,
    "Standard": 142.0,
    "Premium": 195.0,
    "Luxury": 265.0,
}

CITY_MULTIPLIER = {
    "Tier 1 Metro": 1.18,
    "Tier 2 City": 1.0,
    "Suburban / Town": 0.88,
}

TRADE_WEIGHTS = [
    ("Excavation & Foundation", 0.12, "Footings, plinth beam, waterproofing & soil treatment"),
    ("RCC Structure & Masonry", 0.28, "Columns, slabs, brickwork/blocks & structural steel"),
    ("Roofing & Waterproofing", 0.08, "Terrace slab insulation, screed & exterior weathercoat"),
    ("Doors, Windows & Glazing", 0.10, "Main timber/steel doors, UPVC/aluminum double-glazed windows"),
    ("Flooring, Wall Tiling & Stone", 0.14, "Vitrified/hardwood flooring, bathroom tiles & granite counters"),
    ("Electrical & Plumbing (MEP)", 0.13, "Concealed wiring, switchgear, CPVC piping & sanitaryware"),
    ("Painting & Exterior Facade", 0.07, "Interior emulsion, cladding accents & architectural lighting"),
    ("Design, Permits & Contingency", 0.08, "Architectural drawings, municipal approvals & 5% buffer"),
]


def compute_cost_estimate(req: CostEstimateRequest) -> dict:
    total_area = req.built_up_sqft * req.floors
    rate_usd = BASE_RATE_USD[req.finish_tier] * CITY_MULTIPLIER[req.city_tier]
    if req.include_interior:
        rate_usd *= 1.16

    fx = 83.5 if req.currency == "INR" else 1.0
    # Adjust INR domestic construction benchmark realistically (~1800-4200 INR/sqft)
    if req.currency == "INR":
        inr_base = {
            "Economy": 1750.0,
            "Standard": 2250.0,
            "Premium": 3050.0,
            "Luxury": 4150.0,
        }[req.finish_tier]
        rate = inr_base * CITY_MULTIPLIER[req.city_tier] * (1.15 if req.include_interior else 1.0)
    else:
        rate = rate_usd

    total_cost = round(total_area * rate, 0)
    breakdown = [
        {
            "category": name,
            "percentage": round(weight * 100, 1),
            "amount": round(total_cost * weight, 0),
            "description": desc,
        }
        for name, weight, desc in TRADE_WEIGHTS
    ]

    timeline_months = max(6, min(22, int(6 + (total_area / 650) + (req.floors - 1) * 2.5)))

    return {
        "currency": req.currency,
        "total_built_up_sqft": round(total_area, 1),
        "cost_per_sqft": round(rate, 2),
        "total_estimated_cost": total_cost,
        "min_range": round(total_cost * 0.92, 0),
        "max_range": round(total_cost * 1.09, 0),
        "estimated_months": timeline_months,
        "breakdown": breakdown,
    }
