from datetime import datetime
from typing import List, Optional
from uuid import UUID
from pydantic import BaseModel, EmailStr, Field


class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class UserUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=120)


class UserPreferencesBase(BaseModel):
    preferred_destinations: List[str] = Field(default_factory=list)
    interests: List[str] = Field(default_factory=list)
    travel_style: Optional[str] = Field(None, max_length=64)
    budget_preference: Optional[str] = Field(None, max_length=64)
    transportation_preference: Optional[str] = Field("driving", max_length=64)


class UserPreferencesResponse(UserPreferencesBase):
    id: UUID
    user_id: UUID

    model_config = {"from_attributes": True}


class UserResponse(BaseModel):
    id: UUID
    name: str
    email: EmailStr
    created_at: datetime
    preferences: Optional[UserPreferencesResponse] = None

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
