from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.database.session import get_db
from app.models.place import SavedPlace
from app.models.user import User
from app.schemas.trip import SavedPlaceCreate, SavedPlaceResponse

router = APIRouter(prefix="/api/favorites", tags=["Favorites"])


@router.post("", response_model=SavedPlaceResponse, status_code=status.HTTP_201_CREATED)
def add_favorite(
    payload: SavedPlaceCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> SavedPlaceResponse:
    existing = (
        db.query(SavedPlace)
        .filter(SavedPlace.user_id == current_user.id, SavedPlace.place_id == payload.place_id)
        .first()
    )
    if existing:
        return SavedPlaceResponse.model_validate(existing)

    saved = SavedPlace(
        user_id=current_user.id,
        place_name=payload.place_name.strip(),
        place_id=payload.place_id.strip(),
        address=payload.address,
        category=payload.category.strip(),
        place_metadata=payload.metadata,
    )
    db.add(saved)
    db.commit()
    db.refresh(saved)
    return SavedPlaceResponse.model_validate(saved)


@router.get("", response_model=List[SavedPlaceResponse])
def list_favorites(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> List[SavedPlaceResponse]:
    places = (
        db.query(SavedPlace)
        .filter(SavedPlace.user_id == current_user.id)
        .order_by(SavedPlace.created_at.desc())
        .all()
    )
    return [SavedPlaceResponse.model_validate(p) for p in places]


@router.delete("/{place_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_favorite(
    place_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    saved = (
        db.query(SavedPlace)
        .filter(SavedPlace.user_id == current_user.id, SavedPlace.place_id == place_id)
        .first()
    )
    if not saved:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Saved place not found.")
    db.delete(saved)
    db.commit()
