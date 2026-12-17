from datetime import date, timedelta
from typing import Dict, List

from app.mcp.maps_client import GoogleMapsClient
from app.schemas.maps import DirectionsRequest, PlaceSummary
from app.schemas.trip import ActivityPlace, BudgetBreakdown, DayActivities, ItineraryDayCreate


class DestinationDiscoveryAgent:
    """Discovers verified attractions and hotels via Google Maps MCP/API (or Demo Mode)."""

    def __init__(self, maps_client: GoogleMapsClient) -> None:
        self.maps_client = maps_client

    async def discover(self, destination: str, interests: List[str]) -> Dict:
        interest_q = " ".join(interests[:3]) if interests else "tourist attractions"
        attractions_res = await self.maps_client.search_places(
            query=f"{destination} {interest_q}",
            category="attraction",
        )
        hotels_res = await self.maps_client.search_places(
            query=f"hotels in {destination}",
            category="hotel",
        )
        return {
            "attractions": attractions_res.places,
            "hotels": hotels_res.places,
            "is_demo_mode": attractions_res.is_demo_mode or hotels_res.is_demo_mode,
        }


class RestaurantRecommendationAgent:
    """Recommends verified restaurants matching destination and preferences."""

    def __init__(self, maps_client: GoogleMapsClient) -> None:
        self.maps_client = maps_client

    async def recommend(self, destination: str, interests: List[str]) -> Dict:
        res = await self.maps_client.search_places(
            query=f"best restaurants in {destination}",
            category="restaurant",
        )
        return {
            "restaurants": res.places,
            "is_demo_mode": res.is_demo_mode,
        }


class RoutePlanningAgent:
    """Calculates driving routes, distances, and travel durations."""

    def __init__(self, maps_client: GoogleMapsClient) -> None:
        self.maps_client = maps_client

    async def plan_route(
        self,
        origin: str,
        destination: str,
        waypoints: List[str] | None = None,
    ) -> Dict:
        req = DirectionsRequest(
            origin=origin,
            destination=destination,
            waypoints=waypoints or [],
            optimize_waypoints=True,
            travel_mode="driving",
        )
        res = await self.maps_client.get_directions(req)
        return {
            "directions": res,
            "is_demo_mode": res.is_demo_mode,
        }


class BudgetPlanningAgent:
    """Computes realistic trip cost breakdowns and budget recommendations."""

    def estimate(
        self,
        total_budget: float,
        num_days: int,
        travelers_count: int,
    ) -> BudgetBreakdown:
        budget = max(total_budget, 100.0 * num_days * travelers_count)
        accommodation = round(budget * 0.40, 2)
        food = round(budget * 0.25, 2)
        transportation = round(budget * 0.20, 2)
        attractions = round(budget * 0.15, 2)
        total_est = round(accommodation + food + transportation + attractions, 2)

        recs = [
            f"Target ~${round(accommodation / max(num_days, 1), 2)}/night for lodging.",
            f"Allocate ~${round(food / max(num_days * travelers_count, 1), 2)}/person/day for dining.",
            "Book popular attractions in advance to avoid peak pricing.",
        ]
        if total_budget > 0 and total_est > total_budget:
            recs.append("Consider mid-range stays or free scenic stops to stay under your cap.")

        return BudgetBreakdown(
            accommodation=accommodation,
            food=food,
            transportation=transportation,
            attractions=attractions,
            total_estimated=total_est,
            currency="USD",
            recommendations=recs,
        )


class ItineraryGenerationAgent:
    """Assembles verified places, routes, and budget into a strict Pydantic-validated itinerary."""

    @staticmethod
    def _to_activity(place: PlaceSummary, cost: float = 0.0, duration: int = 90) -> ActivityPlace:
        return ActivityPlace(
            name=place.name,
            place_id=place.place_id,
            address=place.address,
            category=place.category,
            rating=place.rating,
            lat=place.lat,
            lng=place.lng,
            estimated_cost=cost,
            duration_minutes=duration,
        )

    def build_days(
        self,
        start_date: date,
        end_date: date,
        destination: str,
        attractions: List[PlaceSummary],
        restaurants: List[PlaceSummary],
        total_distance_km: float,
        total_duration_minutes: int,
        budget_breakdown: BudgetBreakdown,
    ) -> List[ItineraryDayCreate]:
        num_days = max(1, (end_date - start_date).days + 1)
        num_days = min(num_days, 14)

        per_day_dist = round(total_distance_km / num_days, 1) if total_distance_km else 35.0
        per_day_dur = max(25, round(total_duration_minutes / num_days)) if total_duration_minutes else 45
        per_day_cost = round(budget_breakdown.total_estimated / num_days, 2)

        days: List[ItineraryDayCreate] = []
        for idx in range(num_days):
            current_date = start_date + timedelta(days=idx)
            a_morning = attractions[(idx * 2) % len(attractions)] if attractions else None
            a_afternoon = attractions[(idx * 2 + 1) % len(attractions)] if attractions else None
            r_lunch = restaurants[idx % len(restaurants)] if restaurants else None
            r_dinner = restaurants[(idx + 1) % len(restaurants)] if restaurants else None

            morning_list = [self._to_activity(a_morning, cost=25.0, duration=120)] if a_morning else []
            afternoon_list = [self._to_activity(a_afternoon, cost=20.0, duration=120)] if a_afternoon else []
            evening_list = [self._to_activity(r_dinner, cost=45.0, duration=90)] if r_dinner else []
            rest_list = [self._to_activity(p, cost=35.0, duration=75) for p in (r_lunch, r_dinner) if p]

            theme = f"Day {idx + 1}: Exploring {destination}"
            if idx == 0:
                theme = f"Day 1: Arrival & Highlights of {destination}"
            elif idx == num_days - 1 and num_days > 1:
                theme = f"Day {idx + 1}: Scenic Finale in {destination}"

            days.append(
                ItineraryDayCreate(
                    day_number=idx + 1,
                    date=current_date,
                    activities=DayActivities(
                        theme=theme,
                        morning=morning_list,
                        afternoon=afternoon_list,
                        evening=evening_list,
                        restaurants=rest_list,
                        travel_distance_km=per_day_dist,
                        estimated_travel_time_minutes=per_day_dur,
                        daily_estimated_cost=per_day_cost,
                    ),
                )
            )
        return days
