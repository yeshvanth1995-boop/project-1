from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.mcp.maps_client import GoogleMapsClient
from app.models.user import User
from app.schemas.maps import DirectionsRequest, DirectionsResponse

router = APIRouter(prefix="/api/routes", tags=["Routes"])


@router.post("/directions", response_model=DirectionsResponse)
async def get_directions(
    payload: DirectionsRequest,
    _: User = Depends(get_current_user),
) -> DirectionsResponse:
    client = GoogleMapsClient()
    return await client.get_directions(payload)
