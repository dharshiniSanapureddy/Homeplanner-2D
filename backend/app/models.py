from datetime import datetime, timezone
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import relationship

from .database import Base


def utc_now():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(String(64), primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(160), unique=True, index=True, nullable=False)
    password_hash = Column(String(256), nullable=False)
    role = Column(String(40), default="Homeowner")
    created_at = Column(DateTime(timezone=True), default=utc_now)

    projects = relationship("Project", back_populates="owner", cascade="all, delete-orphan")


class Project(Base):
    __tablename__ = "projects"

    id = Column(String(64), primary_key=True, index=True)
    user_id = Column(String(64), ForeignKey("users.id"), nullable=True, index=True)
    name = Column(String(160), nullable=False)
    status = Column(String(40), default="In Design")
    thumbnail = Column(String(256), default="/images/style-contemporary.png")

    # Plot details
    plot_length = Column(Float, default=40.0)
    plot_width = Column(Float, default=30.0)
    unit = Column(String(16), default="ft")
    plot_shape = Column(String(40), default="Rectangular")
    plot_orientation = Column(String(24), default="North")
    road_facing = Column(String(24), default="East")

    # Requirements & preferences stored cleanly as JSON
    requirements = Column(JSON, nullable=False, default=dict)
    preferences = Column(JSON, nullable=False, default=dict)

    # Active floor plan JSON snapshot (multi-floor, rooms, doors, windows, furniture, walls)
    floor_plan = Column(JSON, nullable=False, default=dict)
    alternatives = Column(JSON, nullable=False, default=list)
    estimated_cost = Column(Float, default=0.0)

    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    owner = relationship("User", back_populates="projects")


class DesignTemplate(Base):
    __tablename__ = "design_templates"

    id = Column(String(64), primary_key=True)
    title = Column(String(160), nullable=False)
    category = Column(String(64), nullable=False)
    style = Column(String(64), nullable=False)
    plot_label = Column(String(64), nullable=False)
    area_sqft = Column(Integer, nullable=False)
    floors = Column(Integer, default=1)
    bedrooms = Column(Integer, default=3)
    bathrooms = Column(Integer, default=2)
    vastu_score = Column(Integer, default=90)
    thumbnail = Column(Text, nullable=False)
    summary = Column(Text, nullable=False)
    spec = Column(JSON, nullable=False, default=dict)
