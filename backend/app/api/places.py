from typing import Optional
from fastapi import APIRouter, Depends, Query

from app.api.deps import get_current_user
from app.mcp.maps_client import GoogleMapsClient
from app.models.user import User
from app.schemas.maps import PlaceDetailsResponse, PlacesSearchResponse

router = APIRouter(prefix="/api/places", tags=["Places"])


@router.get("/search", response_model=PlacesSearchResponse)
async def search_places(
    query: str = Query(..., min_length=1),
    category: Optional[str] = Query(None),
    _: User = Depends(get_current_user),
) -> PlacesSearchResponse:
    client = GoogleMapsClient()
    return await client.search_places(query=query, category=category)


@router.get("/nearby", response_model=PlacesSearchResponse)
async def nearby_places(
    lat: float = Query(..., ge=-90, le=90),
    lng: float = Query(..., ge=-180, le=180),
    radius: int = Query(5000, ge=100, le=50000),
    place_type: str = Query("tourist_attraction"),
    _: User = Depends(get_current_user),
) -> PlacesSearchResponse:
    client = GoogleMapsClient()
    return await client.nearby_places(lat=lat, lng=lng, radius=radius, place_type=place_type)


@router.get("/details", response_model=PlaceDetailsResponse)
async def place_details(
    place_id: str = Query(..., min_length=1),
    _: User = Depends(get_current_user),
) -> PlaceDetailsResponse:
    client = GoogleMapsClient()
    return await client.place_details(place_id=place_id)
