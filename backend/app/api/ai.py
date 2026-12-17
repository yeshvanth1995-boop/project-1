from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.agents.coordinator import TravelCoordinator
from app.api.deps import get_current_user
from app.database.session import get_db
from app.models.chat import ChatMessage
from app.models.trip import ItineraryDay, Trip
from app.models.user import User
from app.schemas.ai import (
    ChatRequest,
    ChatResponse,
    GenerateItineraryRequest,
    GeneratedItineraryPayload,
    RefineItineraryRequest,
)

router = APIRouter(prefix="/api/ai", tags=["AI Travel Assistant"])


@router.post("/chat", response_model=ChatResponse)
async def ai_chat(
    payload: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ChatResponse:
    if payload.trip_id:
        trip = db.query(Trip).filter(Trip.id == payload.trip_id).first()
        if not trip or trip.user_id != current_user.id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found.")

    db.add(
        ChatMessage(
            user_id=current_user.id,
            trip_id=payload.trip_id,
            role="user",
            message=payload.message,
        )
    )

    coordinator = TravelCoordinator()
    result = await coordinator.handle_chat(payload.message)

    db.add(
        ChatMessage(
            user_id=current_user.id,
            trip_id=payload.trip_id,
            role="assistant",
            message=result.reply,
        )
    )
    db.commit()
    return result


@router.get("/history")
def get_chat_history(
    trip_id: Optional[UUID] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> List[dict]:
    query = db.query(ChatMessage).filter(ChatMessage.user_id == current_user.id)
    if trip_id:
        query = query.filter(ChatMessage.trip_id == trip_id)
    messages = query.order_by(ChatMessage.created_at.asc()).limit(100).all()
    return [
        {
            "id": str(m.id),
            "role": m.role,
            "message": m.message,
            "trip_id": str(m.trip_id) if m.trip_id else None,
            "created_at": m.created_at.isoformat(),
        }
        for m in messages
    ]


@router.post("/generate-itinerary", response_model=GeneratedItineraryPayload)
async def generate_itinerary(
    payload: GenerateItineraryRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> GeneratedItineraryPayload:
    if payload.end_date < payload.start_date:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="end_date must be on or after start_date",
        )

    coordinator = TravelCoordinator()
    generated = await coordinator.generate_itinerary(payload)

    if payload.save_trip:
        trip = Trip(
            user_id=current_user.id,
            trip_name=generated.trip_name,
            starting_location=generated.starting_location,
            destination=generated.destination,
            start_date=generated.start_date,
            end_date=generated.end_date,
            total_budget=generated.total_budget,
            travelers_count=generated.travelers_count,
            budget_breakdown=generated.budget_breakdown.model_dump(),
            is_demo=generated.is_demo_mode,
        )
        db.add(trip)
        db.flush()
        for day in generated.itinerary_days:
            db.add(
                ItineraryDay(
                    trip_id=trip.id,
                    day_number=day.day_number,
                    date=day.date,
                    activities=day.activities.model_dump(),
                )
            )
        db.commit()
        generated.saved_trip_id = trip.id

    return generated


@router.post("/refine-itinerary", response_model=GeneratedItineraryPayload)
async def refine_itinerary(
    payload: RefineItineraryRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> GeneratedItineraryPayload:
    trip = db.query(Trip).filter(Trip.id == payload.trip_id).first()
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found.")
    if trip.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to refine this trip.")

    coordinator = TravelCoordinator()
    interests = [w.strip() for w in payload.instruction.split() if len(w) > 3][:5]
    gen_req = GenerateItineraryRequest(
        trip_name=trip.trip_name,
        starting_location=trip.starting_location,
        destination=trip.destination,
        start_date=trip.start_date,
        end_date=trip.end_date,
        total_budget=float(trip.total_budget),
        travelers_count=trip.travelers_count,
        interests=interests,
        save_trip=False,
    )
    refined = await coordinator.generate_itinerary(gen_req)

    db.query(ItineraryDay).filter(ItineraryDay.trip_id == trip.id).delete()
    for day in refined.itinerary_days:
        db.add(
            ItineraryDay(
                trip_id=trip.id,
                day_number=day.day_number,
                date=day.date,
                activities=day.activities.model_dump(),
            )
        )
    trip.budget_breakdown = refined.budget_breakdown.model_dump()
    db.commit()

    refined.saved_trip_id = trip.id
    return refined
