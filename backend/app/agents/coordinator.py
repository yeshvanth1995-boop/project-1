import json
import re
from datetime import date, timedelta
from typing import Optional

from app.agents.sub_agents import (
    BudgetPlanningAgent,
    DestinationDiscoveryAgent,
    ItineraryGenerationAgent,
    RestaurantRecommendationAgent,
    RoutePlanningAgent,
)
from app.core.config import get_settings
from app.mcp.maps_client import GoogleMapsClient
from app.schemas.ai import (
    ChatResponse,
    ExtractedRequirements,
    GenerateItineraryRequest,
    GeneratedItineraryPayload,
)
from app.services.demo_data import DEMO_NOTICE

try:
    from google import genai
    from google.adk.agents import Agent as AdkAgent  # noqa: F401
    HAS_GOOGLE_AI = True
except Exception:
    genai = None
    HAS_GOOGLE_AI = False


class TravelCoordinator:
    """
    Root Google ADK-aligned Travel Planning Coordinator.
    Coordinates specialized sub-agents, enforces strict JSON validation,
    and falls back cleanly to explicit Demo Mode when API keys are absent.
    """

    def __init__(self) -> None:
        self.settings = get_settings()
        self.maps_client = GoogleMapsClient()
        self.discovery_agent = DestinationDiscoveryAgent(self.maps_client)
        self.restaurant_agent = RestaurantRecommendationAgent(self.maps_client)
        self.route_agent = RoutePlanningAgent(self.maps_client)
        self.budget_agent = BudgetPlanningAgent()
        self.itinerary_agent = ItineraryGenerationAgent()

    def _extract_requirements_heuristic(self, message: str) -> ExtractedRequirements:
        text = message.strip()
        dest_match = re.search(r"\bto\s+([A-Za-z\s,]{2,40}?)(?=\s+(?:from|for|with|on|in|under|\$|$))", text, re.I)
        orig_match = re.search(r"\bfrom\s+([A-Za-z\s,]{2,40}?)(?=\s+(?:to|for|with|on|in|under|\$|$))", text, re.I)
        budget_match = re.search(r"\$\s*(\d+(?:,\d{3})*(?:\.\d+)?)", text)
        days_match = re.search(r"(\d+)\s*[- ]?\s*day", text, re.I)
        travelers_match = re.search(r"(\d+)\s*(?:people|travelers|adults|persons|guests)", text, re.I)

        destination = dest_match.group(1).strip(" ,.") if dest_match else None
        origin = orig_match.group(1).strip(" ,.") if orig_match else None
        budget = float(budget_match.group(1).replace(",", "")) if budget_match else None
        travelers = int(travelers_match.group(1)) if travelers_match else None

        start_d: Optional[date] = None
        end_d: Optional[date] = None
        if days_match:
            num_days = max(1, min(14, int(days_match.group(1))))
            start_d = date.today() + timedelta(days=7)
            end_d = start_d + timedelta(days=num_days - 1)

        interests = [
            kw for kw in ("beach", "food", "nature", "museum", "hiking", "road trip", "history", "nightlife")
            if kw in text.lower()
        ]

        missing = []
        if not destination:
            missing.append("destination")
        if not origin:
            missing.append("starting_location")
        if not start_d or not end_d:
            missing.append("travel_dates")
        if budget is None:
            missing.append("budget")

        return ExtractedRequirements(
            starting_location=origin,
            destination=destination,
            start_date=start_d,
            end_date=end_d,
            budget=budget,
            travelers_count=travelers or 2,
            interests=interests,
            missing_fields=missing,
        )

    async def handle_chat(self, message: str) -> ChatResponse:
        req = self._extract_requirements_heuristic(message)
        is_demo = self.settings.is_demo_mode

        follow_ups = []
        if "destination" in req.missing_fields:
            follow_ups.append("Where would you like to travel to?")
        if "starting_location" in req.missing_fields:
            follow_ups.append("Which city are you starting your trip from?")
        if "travel_dates" in req.missing_fields:
            follow_ups.append("How many days or what dates are you planning to travel?")
        if "budget" in req.missing_fields:
            follow_ups.append("What is your approximate total budget (in USD)?")

        if follow_ups and req.destination is None:
            reply = (
                "I'd love to plan your trip! Could you share a few more details so I can build "
                "a personalized itinerary?\n- " + "\n- ".join(follow_ups)
            )
            return ChatResponse(
                reply=reply,
                extracted_requirements=req,
                needs_clarification=True,
                follow_up_questions=follow_ups,
                suggested_itinerary=None,
                is_demo_mode=is_demo,
                demo_notice=DEMO_NOTICE if is_demo else None,
            )

        gen_req = GenerateItineraryRequest(
            starting_location=req.starting_location or "San Francisco, CA",
            destination=req.destination or "Big Sur, CA",
            start_date=req.start_date or (date.today() + timedelta(days=7)),
            end_date=req.end_date or (date.today() + timedelta(days=9)),
            total_budget=req.budget or 1500.0,
            travelers_count=req.travelers_count or 2,
            interests=req.interests or ["scenic", "food"],
            save_trip=False,
        )
        itinerary = await self.generate_itinerary(gen_req)

        gemini_summary = await self._summarize_with_gemini(message, itinerary)
        reply = gemini_summary or (
            f"I've created a {len(itinerary.itinerary_days)}-day itinerary from "
            f"{itinerary.starting_location} to {itinerary.destination} with an estimated budget "
            f"of ${itinerary.budget_breakdown.total_estimated:,.2f}. "
            + ("Let me know if you'd like to adjust any stops, pace, or dining options!" if not follow_ups else f"To refine it further: {follow_ups[0]}")
        )

        return ChatResponse(
            reply=reply,
            extracted_requirements=req,
            needs_clarification=bool(follow_ups),
            follow_up_questions=follow_ups,
            suggested_itinerary=itinerary,
            is_demo_mode=itinerary.is_demo_mode,
            demo_notice=itinerary.demo_notice,
        )

    async def generate_itinerary(self, req: GenerateItineraryRequest) -> GeneratedItineraryPayload:
        discovery = await self.discovery_agent.discover(req.destination, req.interests)
        dining = await self.restaurant_agent.recommend(req.destination, req.interests)
        route = await self.route_agent.plan_route(req.starting_location, req.destination)

        num_days = max(1, (req.end_date - req.start_date).days + 1)
        budget = self.budget_agent.estimate(req.total_budget, num_days, req.travelers_count)

        directions = route["directions"]
        days = self.itinerary_agent.build_days(
            start_date=req.start_date,
            end_date=req.end_date,
            destination=req.destination,
            attractions=discovery["attractions"],
            restaurants=dining["restaurants"],
            total_distance_km=directions.total_distance_km,
            total_duration_minutes=directions.total_duration_minutes,
            budget_breakdown=budget,
        )

        is_demo = (
            self.settings.is_demo_mode
            or discovery["is_demo_mode"]
            or dining["is_demo_mode"]
            or route["is_demo_mode"]
        )

        return GeneratedItineraryPayload(
            trip_name=req.trip_name or f"{req.destination} Road Trip",
            starting_location=req.starting_location,
            destination=req.destination,
            start_date=req.start_date,
            end_date=req.end_date,
            total_budget=req.total_budget,
            travelers_count=req.travelers_count,
            budget_breakdown=budget,
            itinerary_days=days,
            is_demo_mode=is_demo,
            demo_notice=DEMO_NOTICE if is_demo else None,
        )

    async def _summarize_with_gemini(
        self,
        user_message: str,
        itinerary: GeneratedItineraryPayload,
    ) -> Optional[str]:
        if self.settings.is_ai_demo_mode or not HAS_GOOGLE_AI:
            return None
        try:
            client = genai.Client(api_key=self.settings.GEMINI_API_KEY)
            prompt = (
                "You are Google Maps AI, a helpful travel planning assistant. "
                f"User asked: {user_message!r}. "
                "Summarize this verified itinerary concisely in 3 sentences without inventing "
                f"any new places or ratings:\n{json.dumps(itinerary.model_dump(mode='json'))[:3500]}"
            )
            response = client.models.generate_content(
                model=self.settings.GEMINI_MODEL,
                contents=prompt,
            )
            return response.text.strip() if response and response.text else None
        except Exception:
            return None
