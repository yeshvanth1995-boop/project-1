from typing import List, Optional
from pydantic import BaseModel, Field


class PlaceSummary(BaseModel):
    place_id: str
    name: str
    address: str
    category: str
    rating: Optional[float] = None
    user_ratings_total: Optional[int] = None
    price_level: Optional[int] = None
    lat: float
    lng: float
    photo_url: Optional[str] = None
    is_open_now: Optional[bool] = None
    is_demo: bool = False


class PlaceDetails(PlaceSummary):
    phone_number: Optional[str] = None
    website: Optional[str] = None
    opening_hours: List[str] = Field(default_factory=list)
    editorial_summary: Optional[str] = None


class PlacesSearchResponse(BaseModel):
    places: List[PlaceSummary]
    is_demo_mode: bool
    demo_notice: Optional[str] = None


class PlaceDetailsResponse(BaseModel):
    place: Optional[PlaceDetails]
    is_demo_mode: bool
    demo_notice: Optional[str] = None


class DirectionsRequest(BaseModel):
    origin: str = Field(..., min_length=2)
    destination: str = Field(..., min_length=2)
    waypoints: List[str] = Field(default_factory=list)
    optimize_waypoints: bool = True
    travel_mode: str = Field("driving", pattern="^(driving|walking|bicycling|transit)$")


class RouteLeg(BaseModel):
    start_address: str
    end_address: str
    distance_text: str
    distance_meters: int
    duration_text: str
    duration_seconds: int


class DirectionsResponse(BaseModel):
    origin: str
    destination: str
    waypoint_order: List[int] = Field(default_factory=list)
    total_distance_km: float
    total_duration_minutes: int
    overview_polyline: Optional[str] = None
    legs: List[RouteLeg] = Field(default_factory=list)
    suggested_stops: List[PlaceSummary] = Field(default_factory=list)
    is_demo_mode: bool
    demo_notice: Optional[str] = None
