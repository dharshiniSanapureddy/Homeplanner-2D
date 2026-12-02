# HomePlanner — Smart Home Planning & Architectural Design Platform

**Plan Your Dream. Design Your Future.**

HomePlanner transforms plot dimensions and residential requirements into multi-alternative 2D architectural floor plans, interactive CAD editing, real-time Three.js 3D visualizations, interior design palettes, and trade-by-trade construction cost estimates.

## Tech Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React, SVG 2D CAD Studio, Three.js 3D Visualization
- **Backend**: Python, FastAPI, SQLAlchemy, Pydantic
- **Database**: PostgreSQL (configured via `DATABASE_URL`, with zero-config local SQLite fallback for instant local startup)
- **Local AI (Optional)**: Local Ollama (`qwen2.5:7b` / `llama3.1:8b`) — zero external AI APIs or keys required

## Quick Start

### 1. Start the Backend (FastAPI)
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

### 2. Start the Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Demo credentials are pre-filled on the Login page (`arjun@homeplanner.io` / `HomePlanner123!`).

### 3. Optional PostgreSQL via Docker
```bash
docker compose up -d
```
