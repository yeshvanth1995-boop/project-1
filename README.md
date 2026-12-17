# Google Maps AI — Intelligent Agent-Based Travel Planning System

**Google Maps AI** is a full-stack, AI-powered travel planning and road trip recommendation web application built with **Next.js (App Router)**, **FastAPI**, **PostgreSQL**, **Google Agent Development Kit (ADK)**, **Gemini API**, and **Google Maps**.

---

## Features

- **JWT Authentication & Profiles**: Secure bcrypt password hashing, JWT Bearer tokens, user registration/login, profile editing, and travel preference management.
- **Multi-Agent AI Travel Assistant (Google ADK + Gemini)**:
  - Conversational trip planning with natural-language requirement extraction & follow-up questions.
  - Specialized sub-agents: Destination Discovery, Restaurant Recommendation, Route Planning, Budget Planning, and Itinerary Generation.
  - Strict Pydantic JSON validation for day-by-day itineraries.
  - Conversational itinerary refinement (`POST /api/ai/refine-itinerary`).
- **Smart Destination Discovery & Interactive Map**: Search attractions, restaurants, and hotels; view driving routes, distances, and travel times; save favorite places.
- **Budget Planner & Trip Management**: Automated cost breakdowns (accommodation, food, transportation, attractions) and full trip CRUD with ownership enforcement.
- **Explicit Demo Mode**: When `GEMINI_API_KEY` or `GOOGLE_MAPS_API_KEY` is not configured, the app automatically runs in a clearly labeled **Demo Mode** using curated sample data without ever pretending sample data is live Google Maps data.

---

## Project Structure

```text
├── backend/
│   ├── alembic/             # Database migrations
│   ├── app/
│   │   ├── agents/          # Google ADK coordinator & sub-agents
│   │   ├── api/             # FastAPI routers (auth, trips, ai, places, routes, favorites)
│   │   ├── core/            # Config, JWT security, demo mode flags
│   │   ├── database/        # SQLAlchemy engine & session
│   │   ├── mcp/             # Google Maps MCP & REST client
│   │   ├── models/          # SQLAlchemy ORM models
│   │   ├── schemas/         # Pydantic validation schemas
│   │   └── services/        # Demo data & helpers
│   ├── tests/               # Pytest suite
│   └── main.py
├── frontend/
│   ├── app/                 # Next.js App Router (14 pages)
│   ├── components/          # UI primitives, GoogleMapView, DemoModeBanner
│   ├── hooks/               # AuthProvider & useAuth
│   ├── lib/                 # API client & formatters
│   ├── services/            # Typed API services
│   └── types/               # TypeScript interfaces
├── docker-compose.yml
└── .env.example
```

---

## Quick Start (Docker Compose)

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
   *(Optional)* Add your `GEMINI_API_KEY`, `GOOGLE_MAPS_API_KEY`, and `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to `.env`, or leave them blank to run in **Demo Mode**.

2. Start PostgreSQL, Backend, and Frontend:
   ```bash
   docker-compose up --build
   ```

3. Run database migrations:
   ```bash
   docker-compose exec backend alembic upgrade head
   ```

4. Open the app:
   - Frontend: http://localhost:3000
   - Backend API Docs: http://localhost:8000/docs

---

## Local Development (Without Docker)

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## Running Tests

### Backend (Pytest)
```bash
cd backend
pytest -v
```

### Frontend (Vitest)
```bash
cd frontend
npm test
```
