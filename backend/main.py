from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import ai, auth, favorites, places, routes, trips
from app.core.config import get_settings
from app.services.demo_data import DEMO_NOTICE

settings = get_settings()

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Intelligent Agent-Based Travel Planning and Road Trip Recommendation System",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(trips.router)
app.include_router(ai.router)
app.include_router(places.router)
app.include_router(routes.router)
app.include_router(favorites.router)


@app.get("/health", tags=["System"])
def health_check() -> dict:
    return {"status": "ok", "app": settings.APP_NAME}


@app.get("/api/status", tags=["System"])
def system_status() -> dict:
    return {
        "app": settings.APP_NAME,
        "is_demo_mode": settings.is_demo_mode,
        "ai_demo_mode": settings.is_ai_demo_mode,
        "maps_demo_mode": settings.is_maps_demo_mode,
        "mcp_configured": settings.is_mcp_configured,
        "demo_notice": DEMO_NOTICE if settings.is_demo_mode else None,
    }
