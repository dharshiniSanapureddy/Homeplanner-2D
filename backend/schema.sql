-- PostgreSQL Reference Schema for HomePlanner
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) UNIQUE NOT NULL,
    password_hash VARCHAR(256) NOT NULL,
    role VARCHAR(40) DEFAULT 'Homeowner',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(160) NOT NULL,
    status VARCHAR(40) DEFAULT 'In Design',
    thumbnail VARCHAR(256),
    plot_length DOUBLE PRECISION NOT NULL,
    plot_width DOUBLE PRECISION NOT NULL,
    unit VARCHAR(16) DEFAULT 'ft',
    plot_shape VARCHAR(40) DEFAULT 'Rectangular',
    plot_orientation VARCHAR(24) DEFAULT 'North',
    road_facing VARCHAR(24) DEFAULT 'East',
    requirements JSONB NOT NULL DEFAULT '{}'::jsonb,
    preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
    floor_plan JSONB NOT NULL DEFAULT '{}'::jsonb,
    alternatives JSONB NOT NULL DEFAULT '[]'::jsonb,
    estimated_cost DOUBLE PRECISION DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS design_templates (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    category VARCHAR(64) NOT NULL,
    style VARCHAR(64) NOT NULL,
    plot_label VARCHAR(64) NOT NULL,
    area_sqft INTEGER NOT NULL,
    floors INTEGER DEFAULT 1,
    bedrooms INTEGER DEFAULT 3,
    bathrooms INTEGER DEFAULT 2,
    vastu_score INTEGER DEFAULT 90,
    thumbnail TEXT NOT NULL,
    summary TEXT NOT NULL,
    spec JSONB NOT NULL DEFAULT '{}'::jsonb
);
