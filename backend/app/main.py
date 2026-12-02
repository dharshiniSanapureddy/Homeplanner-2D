from contextlib import asynccontextmanager
import uuid
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .database import Base, SessionLocal, engine, get_db
from .models import DesignTemplate, Project, User
from .schemas import (
    AuthLoginRequest,
    AuthRegisterRequest,
    AuthResponse,
    AuthUserResponse,
    CostEstimateRequest,
    FloorPlanGenerateRequest,
    OllamaBriefRequest,
    ProjectCreateRequest,
    ProjectUpdateRequest,
)
from .seed import hash_password, seed_database
from .services.cost_estimator import compute_cost_estimate
from .services.floorplan_generator import generate_floor_plan_alternatives
from .services.ollama_service import check_ollama_status, generate_architectural_brief

Base.metadata.create_all(bind=engine)


@asynccontextmanager
async def lifespan(_: FastAPI):
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="HomePlanner Architectural API",
    version="1.0.0",
    description="Backend for HomePlanner — Smart Home Planning & Architectural Design Platform",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "HomePlanner API"}


@app.post("/api/auth/register", response_model=AuthResponse)
def register(payload: AuthRegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")
    user = User(
        id=f"user-{uuid.uuid4().hex[:10]}",
        full_name=payload.full_name.strip(),
        email=payload.email.lower().strip(),
        password_hash=hash_password(payload.password),
        role="Homeowner",
    )
    db.add(user)
    db.commit()
    return AuthResponse(
        token=f"hp-token-{user.id}",
        user=AuthUserResponse(id=user.id, full_name=user.full_name, email=user.email, role=user.role),
    )


@app.post("/api/auth/login", response_model=AuthResponse)
def login(payload: AuthLoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower().strip()).first()
    if not user or user.password_hash != hash_password(payload.password):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    return AuthResponse(
        token=f"hp-token-{user.id}",
        user=AuthUserResponse(id=user.id, full_name=user.full_name, email=user.email, role=user.role),
    )


def _serialize_project(p: Project) -> dict:
    return {
        "id": p.id,
        "name": p.name,
        "status": p.status,
        "thumbnail": p.thumbnail,
        "plot": {
            "plot_length": p.plot_length,
            "plot_width": p.plot_width,
            "unit": p.unit,
            "plot_shape": p.plot_shape,
            "plot_orientation": p.plot_orientation,
            "road_facing": p.road_facing,
        },
        "requirements": p.requirements,
        "preferences": p.preferences,
        "floor_plan": p.floor_plan,
        "alternatives": p.alternatives,
        "estimated_cost": p.estimated_cost,
        "updated_at": p.updated_at.isoformat() if p.updated_at else "",
    }


@app.get("/api/projects")
def list_projects(db: Session = Depends(get_db)):
    rows = db.query(Project).order_by(Project.updated_at.desc()).all()
    return [_serialize_project(r) for r in rows]


@app.post("/api/projects")
def create_project(payload: ProjectCreateRequest, db: Session = Depends(get_db)):
    alts = payload.alternatives
    if not alts:
        alts = [
            a.model_dump()
            for a in generate_floor_plan_alternatives(payload.plot, payload.requirements, payload.preferences)
        ]
    active_plan = payload.floor_plan or alts[0]
    built_up = active_plan.get("built_up_sqft", payload.plot.plot_length * payload.plot.plot_width * 0.72)
    cost = compute_cost_estimate(
        CostEstimateRequest(
            built_up_sqft=max(400.0, float(built_up)),
            floors=payload.requirements.floors,
            finish_tier="Standard",
            city_tier="Tier 2 City",
        )
    )["total_estimated_cost"]

    proj = Project(
        id=f"proj-{uuid.uuid4().hex[:8]}",
        user_id="user-demo-1",
        name=payload.name.strip(),
        status=payload.status,
        thumbnail=payload.thumbnail,
        plot_length=payload.plot.plot_length,
        plot_width=payload.plot.plot_width,
        unit=payload.plot.unit,
        plot_shape=payload.plot.plot_shape,
        plot_orientation=payload.plot.plot_orientation,
        road_facing=payload.plot.road_facing,
        requirements=payload.requirements.model_dump(),
        preferences=payload.preferences.model_dump(),
        floor_plan=active_plan,
        alternatives=alts,
        estimated_cost=cost,
    )
    db.add(proj)
    db.commit()
    db.refresh(proj)
    return _serialize_project(proj)


@app.put("/api/projects/{project_id}")
def update_project(project_id: str, payload: ProjectUpdateRequest, db: Session = Depends(get_db)):
    proj = db.query(Project).filter(Project.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found.")
    if payload.name is not None:
        proj.name = payload.name
    if payload.status is not None:
        proj.status = payload.status
    if payload.floor_plan is not None:
        proj.floor_plan = payload.floor_plan
    if payload.requirements is not None:
        proj.requirements = payload.requirements
    if payload.preferences is not None:
        proj.preferences = payload.preferences
    if payload.estimated_cost is not None:
        proj.estimated_cost = payload.estimated_cost
    db.commit()
    db.refresh(proj)
    return _serialize_project(proj)


@app.delete("/api/projects/{project_id}")
def delete_project(project_id: str, db: Session = Depends(get_db)):
    proj = db.query(Project).filter(Project.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found.")
    db.delete(proj)
    db.commit()
    return {"deleted": project_id}


@app.post("/api/floorplans/generate")
def generate_floorplans(payload: FloorPlanGenerateRequest):
    alternatives = generate_floor_plan_alternatives(payload.plot, payload.requirements, payload.preferences)
    return {"alternatives": [a.model_dump() for a in alternatives]}


@app.post("/api/cost-estimate")
def estimate_cost(payload: CostEstimateRequest):
    return compute_cost_estimate(payload)


@app.get("/api/designs")
def list_designs(db: Session = Depends(get_db)):
    items = db.query(DesignTemplate).all()
    return [
        {
            "id": d.id,
            "title": d.title,
            "category": d.category,
            "style": d.style,
            "plot_label": d.plot_label,
            "area_sqft": d.area_sqft,
            "floors": d.floors,
            "bedrooms": d.bedrooms,
            "bathrooms": d.bathrooms,
            "vastu_score": d.vastu_score,
            "thumbnail": d.thumbnail,
            "summary": d.summary,
            "spec": d.spec,
        }
        for d in items
    ]


@app.get("/api/ai/status")
async def ollama_status():
    return await check_ollama_status()


@app.post("/api/ai/brief")
async def ai_brief(payload: OllamaBriefRequest):
    return await generate_architectural_brief(payload)
