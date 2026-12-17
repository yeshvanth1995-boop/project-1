import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    Numeric,
    String,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import relationship

from app.database.session import Base


class Trip(Base):
    __tablename__ = "trips"
    __table_args__ = (
        CheckConstraint("end_date >= start_date", name="ck_trips_valid_dates"),
        CheckConstraint("total_budget >= 0", name="ck_trips_non_negative_budget"),
        CheckConstraint("travelers_count >= 1", name="ck_trips_min_travelers"),
    )

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(Uuid(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    trip_name = Column(String(200), nullable=False)
    starting_location = Column(String(255), nullable=False)
    destination = Column(String(255), nullable=False)
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    total_budget = Column(Numeric(12, 2), nullable=False, default=0)
    travelers_count = Column(Integer, nullable=False, default=1)
    budget_breakdown = Column(JSON, nullable=True)
    is_demo = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)

    user = relationship("User", back_populates="trips")
    itinerary_days = relationship(
        "ItineraryDay",
        back_populates="trip",
        cascade="all, delete-orphan",
        order_by="ItineraryDay.day_number",
    )
    chat_messages = relationship("ChatMessage", back_populates="trip", cascade="all, delete-orphan")


class ItineraryDay(Base):
    __tablename__ = "itinerary_days"
    __table_args__ = (
        UniqueConstraint("trip_id", "day_number", name="uq_itinerary_trip_day"),
        CheckConstraint("day_number >= 1", name="ck_itinerary_day_number_positive"),
    )

    id = Column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    trip_id = Column(Uuid(as_uuid=True), ForeignKey("trips.id", ondelete="CASCADE"), index=True, nullable=False)
    day_number = Column(Integer, nullable=False)
    date = Column(Date, nullable=False)
    activities = Column(JSON, nullable=False, default=dict)

    trip = relationship("Trip", back_populates="itinerary_days")
