from datetime import date
from typing import List, Optional
from uuid import UUID
from pydantic import BaseModel, Field

from app.schemas.trip import BudgetBreakdown, ItineraryDayCreate


class ExtractedRequirements(BaseModel):
    starting_location: Optional[str] = None
    destination: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    budget: Optional[float] = Field(None, ge=0)
    travelers_count: Optional[int] = Field(None, ge=1)
    interests: List[str] = Field(default_factory=list)
    missing_fields: List[str] = Field(default_factory=list)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    trip_id: Optional[UUID] = None


class ChatResponse(BaseModel):
    reply: str
    extracted_requirements: ExtractedRequirements
    needs_clarification: bool
    follow_up_questions: List[str] = Field(default_factory=list)
    suggested_itinerary: Optional["GeneratedItineraryPayload"] = None
    is_demo_mode: bool
    demo_notice: Optional[str] = None


class GenerateItineraryRequest(BaseModel):
    trip_name: Optional[str] = None
    starting_location: str = Field(..., min_length=2)
    destination: str = Field(..., min_length=2)
    start_date: date
    end_date: date
    total_budget: float = Field(..., ge=0)
    travelers_count: int = Field(1, ge=1, le=50)
    interests: List[str] = Field(default_factory=list)
    save_trip: bool = True


class RefineItineraryRequest(BaseModel):
    trip_id: UUID
    instruction: str = Field(..., min_length=2, max_length=2000)


class GeneratedItineraryPayload(BaseModel):
    trip_name: str
    starting_location: str
    destination: str
    start_date: date
    end_date: date
    total_budget: float
    travelers_count: int
    budget_breakdown: BudgetBreakdown
    itinerary_days: List[ItineraryDayCreate]
    is_demo_mode: bool
    demo_notice: Optional[str] = None
    saved_trip_id: Optional[UUID] = None
