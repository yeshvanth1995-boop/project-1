from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.database.session import get_db
from app.models.trip import ItineraryDay, Trip
from app.models.user import User
from app.schemas.trip import TripCreate, TripResponse, TripUpdate

router = APIRouter(prefix="/api/trips", tags=["Trips"])


def _get_owned_trip(trip_id: UUID, user_id: UUID, db: Session) -> Trip:
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found.")
    if trip.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to access this trip.")
    return trip


@router.post("", response_model=TripResponse, status_code=status.HTTP_201_CREATED)
def create_trip(
    payload: TripCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TripResponse:
    trip = Trip(
        user_id=current_user.id,
        trip_name=payload.trip_name.strip(),
        starting_location=payload.starting_location.strip(),
        destination=payload.destination.strip(),
        start_date=payload.start_date,
        end_date=payload.end_date,
        total_budget=payload.total_budget,
        travelers_count=payload.travelers_count,
        budget_breakdown=payload.budget_breakdown.model_dump() if payload.budget_breakdown else None,
        is_demo=payload.is_demo,
    )
    db.add(trip)
    db.flush()

    for day in payload.itinerary_days:
        db.add(
            ItineraryDay(
                trip_id=trip.id,
                day_number=day.day_number,
                date=day.date,
                activities=day.activities.model_dump(),
            )
        )

    db.commit()
    db.refresh(trip)
    return TripResponse.model_validate(trip)


@router.get("", response_model=List[TripResponse])
def list_trips(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> List[TripResponse]:
    trips = (
        db.query(Trip)
        .filter(Trip.user_id == current_user.id)
        .order_by(Trip.created_at.desc())
        .all()
    )
    return [TripResponse.model_validate(t) for t in trips]


@router.get("/{trip_id}", response_model=TripResponse)
def get_trip(
    trip_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TripResponse:
    trip = _get_owned_trip(trip_id, current_user.id, db)
    return TripResponse.model_validate(trip)


@router.put("/{trip_id}", response_model=TripResponse)
def update_trip(
    trip_id: UUID,
    payload: TripUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> TripResponse:
    trip = _get_owned_trip(trip_id, current_user.id, db)

    new_start = payload.start_date or trip.start_date
    new_end = payload.end_date or trip.end_date
    if new_end < new_start:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="end_date must be on or after start_date",
        )

    for field in ("trip_name", "starting_location", "destination", "start_date", "end_date", "total_budget", "travelers_count"):
        val = getattr(payload, field)
        if val is not None:
            setattr(trip, field, val)

    if payload.budget_breakdown is not None:
        trip.budget_breakdown = payload.budget_breakdown.model_dump()

    if payload.itinerary_days is not None:
        db.query(ItineraryDay).filter(ItineraryDay.trip_id == trip.id).delete()
        for day in payload.itinerary_days:
            db.add(
                ItineraryDay(
                    trip_id=trip.id,
                    day_number=day.day_number,
                    date=day.date,
                    activities=day.activities.model_dump(),
                )
            )

    db.commit()
    db.refresh(trip)
    return TripResponse.model_validate(trip)


@router.delete("/{trip_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_trip(
    trip_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    trip = _get_owned_trip(trip_id, current_user.id, db)
    db.delete(trip)
    db.commit()
