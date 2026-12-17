from typing import List, Optional
import httpx

from app.core.config import get_settings
from app.schemas.maps import (
    DirectionsRequest,
    DirectionsResponse,
    PlaceDetails,
    PlaceDetailsResponse,
    PlacesSearchResponse,
    PlaceSummary,
    RouteLeg,
)
from app.services.demo_data import DEMO_NOTICE, SAMPLE_PLACES


class GoogleMapsClient:
    """
    Unified Google Maps client supporting:
    1. Google Maps MCP endpoint (when GOOGLE_MAPS_MCP_URL is configured & verified)
    2. Google Maps Platform REST API (when GOOGLE_MAPS_API_KEY is configured)
    3. Explicit Demo Mode fallback (never fabricating live data)
    """

    PLACES_TEXT_SEARCH_URL = "https://maps.googleapis.com/maps/api/place/textsearch/json"
    PLACES_NEARBY_URL = "https://maps.googleapis.com/maps/api/place/nearbysearch/json"
    PLACE_DETAILS_URL = "https://maps.googleapis.com/maps/api/place/details/json"
    DIRECTIONS_URL = "https://maps.googleapis.com/maps/api/directions/json"

    def __init__(self) -> None:
        self.settings = get_settings()

    async def _call_mcp(self, tool_name: str, arguments: dict) -> Optional[dict]:
        """Call Google Maps MCP server only when GOOGLE_MAPS_MCP_URL is configured."""
        if not self.settings.is_mcp_configured:
            return None
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(
                    self.settings.GOOGLE_MAPS_MCP_URL,
                    json={"tool": tool_name, "arguments": arguments},
                )
                if resp.status_code == 200:
                    return resp.json()
        except httpx.HTTPError:
            return None
        return None

    async def search_places(self, query: str, category: Optional[str] = None) -> PlacesSearchResponse:
        if self.settings.is_maps_demo_mode:
            return self._demo_search(query=query, category=category)

        mcp_result = await self._call_mcp("maps_search_places", {"query": query})
        if mcp_result and isinstance(mcp_result.get("places"), list):
            places = [PlaceSummary(**p, is_demo=False) for p in mcp_result["places"]]
            return PlacesSearchResponse(places=places, is_demo_mode=False)

        params = {
            "query": f"{query} {category}".strip() if category else query,
            "key": self.settings.GOOGLE_MAPS_API_KEY,
        }
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(self.PLACES_TEXT_SEARCH_URL, params=params)
                data = resp.json()
            if data.get("status") not in ("OK", "ZERO_RESULTS"):
                return self._demo_search(query=query, category=category)

            places: List[PlaceSummary] = []
            for item in data.get("results", [])[:12]:
                loc = item.get("geometry", {}).get("location", {})
                places.append(
                    PlaceSummary(
                        place_id=item["place_id"],
                        name=item.get("name", "Unknown Place"),
                        address=item.get("formatted_address", ""),
                        category=category or (item.get("types", ["place"])[0]),
                        rating=item.get("rating"),
                        user_ratings_total=item.get("user_ratings_total"),
                        price_level=item.get("price_level"),
                        lat=loc.get("lat", 0.0),
                        lng=loc.get("lng", 0.0),
                        is_open_now=item.get("opening_hours", {}).get("open_now"),
                        is_demo=False,
                    )
                )
            return PlacesSearchResponse(places=places, is_demo_mode=False)
        except httpx.HTTPError:
            return self._demo_search(query=query, category=category)

    async def nearby_places(
        self,
        lat: float,
        lng: float,
        radius: int = 5000,
        place_type: str = "tourist_attraction",
    ) -> PlacesSearchResponse:
        if self.settings.is_maps_demo_mode:
            return self._demo_search(query="", category=None)

        params = {
            "location": f"{lat},{lng}",
            "radius": radius,
            "type": place_type,
            "key": self.settings.GOOGLE_MAPS_API_KEY,
        }
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(self.PLACES_NEARBY_URL, params=params)
                data = resp.json()
            if data.get("status") not in ("OK", "ZERO_RESULTS"):
                return self._demo_search(query="", category=None)

            places: List[PlaceSummary] = []
            for item in data.get("results", [])[:12]:
                loc = item.get("geometry", {}).get("location", {})
                places.append(
                    PlaceSummary(
                        place_id=item["place_id"],
                        name=item.get("name", "Unknown Place"),
                        address=item.get("vicinity", ""),
                        category=place_type,
                        rating=item.get("rating"),
                        user_ratings_total=item.get("user_ratings_total"),
                        price_level=item.get("price_level"),
                        lat=loc.get("lat", 0.0),
                        lng=loc.get("lng", 0.0),
                        is_open_now=item.get("opening_hours", {}).get("open_now"),
                        is_demo=False,
                    )
                )
            return PlacesSearchResponse(places=places, is_demo_mode=False)
        except httpx.HTTPError:
            return self._demo_search(query="", category=None)

    async def place_details(self, place_id: str) -> PlaceDetailsResponse:
        if self.settings.is_maps_demo_mode or place_id.startswith("demo_"):
            match = next((p for p in SAMPLE_PLACES if p["place_id"] == place_id), SAMPLE_PLACES[0])
            return PlaceDetailsResponse(
                place=PlaceDetails(**match),
                is_demo_mode=True,
                demo_notice=DEMO_NOTICE,
            )

        params = {
            "place_id": place_id,
            "fields": "place_id,name,formatted_address,geometry,rating,user_ratings_total,price_level,formatted_phone_number,website,opening_hours,editorial_summary,types",
            "key": self.settings.GOOGLE_MAPS_API_KEY,
        }
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(self.PLACE_DETAILS_URL, params=params)
                data = resp.json()
            if data.get("status") != "OK":
                return PlaceDetailsResponse(place=None, is_demo_mode=False)

            r = data["result"]
            loc = r.get("geometry", {}).get("location", {})
            details = PlaceDetails(
                place_id=r["place_id"],
                name=r.get("name", ""),
                address=r.get("formatted_address", ""),
                category=(r.get("types") or ["place"])[0],
                rating=r.get("rating"),
                user_ratings_total=r.get("user_ratings_total"),
                price_level=r.get("price_level"),
                lat=loc.get("lat", 0.0),
                lng=loc.get("lng", 0.0),
                phone_number=r.get("formatted_phone_number"),
                website=r.get("website"),
                opening_hours=r.get("opening_hours", {}).get("weekday_text", []),
                editorial_summary=r.get("editorial_summary", {}).get("overview"),
                is_demo=False,
            )
            return PlaceDetailsResponse(place=details, is_demo_mode=False)
        except httpx.HTTPError:
            return PlaceDetailsResponse(place=None, is_demo_mode=True, demo_notice=DEMO_NOTICE)

    async def get_directions(self, req: DirectionsRequest) -> DirectionsResponse:
        if self.settings.is_maps_demo_mode:
            return self._demo_directions(req)

        params = {
            "origin": req.origin,
            "destination": req.destination,
            "mode": req.travel_mode,
            "key": self.settings.GOOGLE_MAPS_API_KEY,
        }
        if req.waypoints:
            prefix = "optimize:true|" if req.optimize_waypoints else ""
            params["waypoints"] = prefix + "|".join(req.waypoints)

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(self.DIRECTIONS_URL, params=params)
                data = resp.json()
            if data.get("status") != "OK" or not data.get("routes"):
                return self._demo_directions(req)

            route = data["routes"][0]
            legs_out: List[RouteLeg] = []
            total_m = 0
            total_s = 0
            for leg in route.get("legs", []):
                dist_m = leg.get("distance", {}).get("value", 0)
                dur_s = leg.get("duration", {}).get("value", 0)
                total_m += dist_m
                total_s += dur_s
                legs_out.append(
                    RouteLeg(
                        start_address=leg.get("start_address", ""),
                        end_address=leg.get("end_address", ""),
                        distance_text=leg.get("distance", {}).get("text", ""),
                        distance_meters=dist_m,
                        duration_text=leg.get("duration", {}).get("text", ""),
                        duration_seconds=dur_s,
                    )
                )

            return DirectionsResponse(
                origin=req.origin,
                destination=req.destination,
                waypoint_order=route.get("waypoint_order", []),
                total_distance_km=round(total_m / 1000.0, 2),
                total_duration_minutes=round(total_s / 60),
                overview_polyline=route.get("overview_polyline", {}).get("points"),
                legs=legs_out,
                suggested_stops=[],
                is_demo_mode=False,
            )
        except httpx.HTTPError:
            return self._demo_directions(req)

    def _demo_search(self, query: str, category: Optional[str]) -> PlacesSearchResponse:
        q = query.lower().strip()
        filtered = []
        for item in SAMPLE_PLACES:
            if category and item["category"].lower() != category.lower():
                continue
            if not q or q in item["name"].lower() or q in item["address"].lower() or q in item["category"].lower():
                filtered.append(PlaceSummary(**item))
        if not filtered:
            filtered = [PlaceSummary(**item) for item in SAMPLE_PLACES]
        return PlacesSearchResponse(places=filtered, is_demo_mode=True, demo_notice=DEMO_NOTICE)

    def _demo_directions(self, req: DirectionsRequest) -> DirectionsResponse:
        stops = [PlaceSummary(**p) for p in SAMPLE_PLACES[:3]]
        leg = RouteLeg(
            start_address=f"{req.origin} (Sample)",
            end_address=f"{req.destination} (Sample)",
            distance_text="218 km (Sample)",
            distance_meters=218000,
            duration_text="2 hours 45 mins (Sample)",
            duration_seconds=9900,
        )
        return DirectionsResponse(
            origin=req.origin,
            destination=req.destination,
            waypoint_order=list(range(len(req.waypoints))),
            total_distance_km=218.0,
            total_duration_minutes=165,
            overview_polyline=None,
            legs=[leg],
            suggested_stops=stops,
            is_demo_mode=True,
            demo_notice=DEMO_NOTICE,
        )
