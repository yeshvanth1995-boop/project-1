from datetime import date, datetime
from decimal import Decimal
from typing import List, Optional
from uuid import UUID
from pydantic import BaseModel, Field, model_validator


class ActivityPlace(BaseModel):
    name: str
    place_id: Optional[str] = None
    address: Optional[str] = None
    category: str = Field(..., description="attraction | restaurant | hotel | stop")
    rating: Optional[float] = Field(None, ge=0, le=5)
    lat: Optional[float] = None
    lng: Optional[float] = None
    estimated_cost: float = Field(0.0, ge=0)
    duration_minutes: Optional[int] = Field(None, ge=0)
    notes: Optional[str] = None


class DayActivities(BaseModel):
    theme: str = Field(..., min_length=1)
    morning: List[ActivityPlace] = Field(default_factory=list)
    afternoon: List[ActivityPlace] = Field(default_factory=list)
    evening: List[ActivityPlace] = Field(default_factory=list)
    restaurants: List[ActivityPlace] = Field(default_factory=list)
    travel_distance_km: float = Field(0.0, ge=0)
    estimated_travel_time_minutes: int = Field(0, ge=0)
    daily_estimated_cost: float = Field(0.0, ge=0)


class BudgetBreakdown(BaseModel):
    accommodation: float = Field(0.0, ge=0)
    food: float = Field(0.0, ge=0)
    transportation: float = Field(0.0, ge=0)
    attractions: float = Field(0.0, ge=0)
    total_estimated: float = Field(0.0, ge=0)
    currency: str = "USD"
    recommendations: List[str] = Field(default_factory=list)


class ItineraryDayCreate(BaseModel):
    day_number: int = Field(..., ge=1)
    date: date
    activities: DayActivities


class ItineraryDayResponse(ItineraryDayCreate):
    id: UUID
    trip_id: UUID

    model_config = {"from_attributes": True}


class TripCreate(BaseModel):
    trip_name: str = Field(..., min_length=2, max_length=200)
    starting_location: str = Field(..., min_length=2, max_length=255)
    destination: str = Field(..., min_length=2, max_length=255)
    start_date: date
    end_date: date
    total_budget: Decimal = Field(..., ge=0)
    travelers_count: int = Field(1, ge=1, le=50)
    budget_breakdown: Optional[BudgetBreakdown] = None
    is_demo: bool = False
    itinerary_days: List[ItineraryDayCreate] = Field(default_factory=list)

    @model_validator(mode="after")
    def validate_dates(self) -> "TripCreate":
        if self.end_date < self.start_date:
            raise ValueError("end_date must be on or after start_date")
        return self


class TripUpdate(BaseModel):
    trip_name: Optional[str] = Field(None, min_length=2, max_length=200)
    starting_location: Optional[str] = Field(None, min_length=2, max_length=255)
    destination: Optional[str] = Field(None, min_length=2, max_length=255)
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    total_budget: Optional[Decimal] = Field(None, ge=0)
    travelers_count: Optional[int] = Field(None, ge=1, le=50)
    budget_breakdown: Optional[BudgetBreakdown] = None
    itinerary_days: Optional[List[ItineraryDayCreate]] = None


class TripResponse(BaseModel):
    id: UUID
    user_id: UUID
    trip_name: str
    starting_location: str
    destination: str
    start_date: date
    end_date: date
    total_budget: Decimal
    travelers_count: int
    budget_breakdown: Optional[BudgetBreakdown] = None
    is_demo: bool
    created_at: datetime
    itinerary_days: List[ItineraryDayResponse] = Field(default_factory=list)

    model_config = {"from_attributes": True}


class SavedPlaceCreate(BaseModel):
    place_name: str = Field(..., min_length=1, max_length=255)
    place_id: str = Field(..., min_length=1, max_length=255)
    address: Optional[str] = None
    category: str = Field(..., min_length=1, max_length=64)
    metadata: Optional[dict] = None


class SavedPlaceResponse(BaseModel):
    id: UUID
    user_id: UUID
    place_name: str
    place_id: str
    address: Optional[str] = None
    category: str
    place_metadata: Optional[dict] = Field(None, serialization_alias="metadata")
    created_at: datetime

    model_config = {"from_attributes": True, "populate_by_name": True}
