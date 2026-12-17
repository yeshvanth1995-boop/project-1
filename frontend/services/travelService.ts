import { apiFetch } from "@/lib/api";
import type {
  ChatResponse,
  DirectionsResponse,
  GeneratedItineraryPayload,
  PlaceSummary,
  SavedPlace,
  SystemStatus,
  Trip,
  User,
  UserPreferences,
} from "@/types";

export const travelService = {
  getSystemStatus: () => apiFetch<SystemStatus>("/api/status"),

  // Auth
  register: (body: { name: string; email: string; password: string }) =>
    apiFetch<{ access_token: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: (body: { email: string; password: string }) =>
    apiFetch<{ access_token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getMe: () => apiFetch<User>("/api/auth/me"),
  updateMe: (body: { name: string }) =>
    apiFetch<User>("/api/auth/me", { method: "PUT", body: JSON.stringify(body) }),
  updatePreferences: (body: Partial<UserPreferences>) =>
    apiFetch<UserPreferences>("/api/auth/preferences", {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  // Trips
  listTrips: () => apiFetch<Trip[]>("/api/trips"),
  getTrip: (id: string) => apiFetch<Trip>(`/api/trips/${id}`),
  createTrip: (body: Partial<Trip>) =>
    apiFetch<Trip>("/api/trips", { method: "POST", body: JSON.stringify(body) }),
  deleteTrip: (id: string) =>
    apiFetch<void>(`/api/trips/${id}`, { method: "DELETE" }),

  // AI
  chat: (message: string, trip_id?: string) =>
    apiFetch<ChatResponse>("/api/ai/chat", {
      method: "POST",
      body: JSON.stringify({ message, trip_id }),
    }),
  generateItinerary: (body: {
    trip_name?: string;
    starting_location: string;
    destination: string;
    start_date: string;
    end_date: string;
    total_budget: number;
    travelers_count: number;
    interests: string[];
    save_trip?: boolean;
  }) =>
    apiFetch<GeneratedItineraryPayload>("/api/ai/generate-itinerary", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  refineItinerary: (trip_id: string, instruction: string) =>
    apiFetch<GeneratedItineraryPayload>("/api/ai/refine-itinerary", {
      method: "POST",
      body: JSON.stringify({ trip_id, instruction }),
    }),

  // Places & Routes
  searchPlaces: (query: string, category?: string) => {
    const params = new URLSearchParams({ query });
    if (category) params.set("category", category);
    return apiFetch<{ places: PlaceSummary[]; is_demo_mode: boolean; demo_notice?: string }>(
      `/api/places/search?${params.toString()}`
    );
  },
  getDirections: (body: {
    origin: string;
    destination: string;
    waypoints?: string[];
    optimize_waypoints?: boolean;
    travel_mode?: string;
  }) =>
    apiFetch<DirectionsResponse>("/api/routes/directions", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // Favorites
  listFavorites: () => apiFetch<SavedPlace[]>("/api/favorites"),
  addFavorite: (body: {
    place_name: string;
    place_id: string;
    address?: string;
    category: string;
    metadata?: Record<string, unknown>;
  }) =>
    apiFetch<SavedPlace>("/api/favorites", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  removeFavorite: (placeId: string) =>
    apiFetch<void>(`/api/favorites/${encodeURIComponent(placeId)}`, {
      method: "DELETE",
    }),
};
