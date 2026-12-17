export interface UserPreferences {
  id: string;
  user_id: string;
  preferred_destinations: string[];
  interests: string[];
  travel_style?: string | null;
  budget_preference?: string | null;
  transportation_preference?: string | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
  preferences?: UserPreferences | null;
}

export interface ActivityPlace {
  name: string;
  place_id?: string | null;
  address?: string | null;
  category: string;
  rating?: number | null;
  lat?: number | null;
  lng?: number | null;
  estimated_cost: number;
  duration_minutes?: number | null;
  notes?: string | null;
}

export interface DayActivities {
  theme: string;
  morning: ActivityPlace[];
  afternoon: ActivityPlace[];
  evening: ActivityPlace[];
  restaurants: ActivityPlace[];
  travel_distance_km: number;
  estimated_travel_time_minutes: number;
  daily_estimated_cost: number;
}

export interface BudgetBreakdown {
  accommodation: number;
  food: number;
  transportation: number;
  attractions: number;
  total_estimated: number;
  currency: string;
  recommendations: string[];
}

export interface ItineraryDay {
  id?: string;
  trip_id?: string;
  day_number: number;
  date: string;
  activities: DayActivities;
}

export interface Trip {
  id: string;
  user_id: string;
  trip_name: string;
  starting_location: string;
  destination: string;
  start_date: string;
  end_date: string;
  total_budget: number;
  travelers_count: number;
  budget_breakdown?: BudgetBreakdown | null;
  is_demo: boolean;
  created_at: string;
  itinerary_days: ItineraryDay[];
}

export interface PlaceSummary {
  place_id: string;
  name: string;
  address: string;
  category: string;
  rating?: number | null;
  user_ratings_total?: number | null;
  price_level?: number | null;
  lat: number;
  lng: number;
  photo_url?: string | null;
  is_open_now?: boolean | null;
  is_demo: boolean;
}

export interface SavedPlace {
  id: string;
  user_id: string;
  place_name: string;
  place_id: string;
  address?: string | null;
  category: string;
  metadata?: Record<string, unknown> | null;
  created_at: string;
}

export interface DirectionsResponse {
  origin: string;
  destination: string;
  waypoint_order: number[];
  total_distance_km: number;
  total_duration_minutes: number;
  overview_polyline?: string | null;
  legs: {
    start_address: string;
    end_address: string;
    distance_text: string;
    distance_meters: number;
    duration_text: string;
    duration_seconds: number;
  }[];
  suggested_stops: PlaceSummary[];
  is_demo_mode: boolean;
  demo_notice?: string | null;
}

export interface GeneratedItineraryPayload {
  trip_name: string;
  starting_location: string;
  destination: string;
  start_date: string;
  end_date: string;
  total_budget: number;
  travelers_count: number;
  budget_breakdown: BudgetBreakdown;
  itinerary_days: ItineraryDay[];
  is_demo_mode: boolean;
  demo_notice?: string | null;
  saved_trip_id?: string | null;
}

export interface ChatResponse {
  reply: string;
  needs_clarification: boolean;
  follow_up_questions: string[];
  suggested_itinerary?: GeneratedItineraryPayload | null;
  is_demo_mode: boolean;
  demo_notice?: string | null;
}

export interface SystemStatus {
  app: string;
  is_demo_mode: boolean;
  ai_demo_mode: boolean;
  maps_demo_mode: boolean;
  mcp_configured: boolean;
  demo_notice?: string | null;
}
