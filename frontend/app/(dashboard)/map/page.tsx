"use client";

import { useEffect, useState } from "react";
import { Clock, Navigation, Route as RouteIcon } from "lucide-react";
import { travelService } from "@/services/travelService";
import type { DirectionsResponse, PlaceSummary } from "@/types";
import { GoogleMapView } from "@/components/GoogleMapView";
import { Badge, Button, Card, CardContent, Input } from "@/components/ui/primitives";

export default function MapPage() {
  const [origin, setOrigin] = useState("San Francisco, CA");
  const [destination, setDestination] = useState("Big Sur, CA");
  const [waypoints, setWaypoints] = useState("Monterey, CA");
  const [directions, setDirections] = useState<DirectionsResponse | null>(null);
  const [places, setPlaces] = useState<PlaceSummary[]>([]);
  const [loading, setLoading] = useState(false);

  const calculateRoute = async () => {
    setLoading(true);
    try {
      const [dirRes, placeRes] = await Promise.all([
        travelService.getDirections({
          origin,
          destination,
          waypoints: waypoints
            .split(",")
            .map((w) => w.trim())
            .filter(Boolean),
          optimize_waypoints: true,
          travel_mode: "driving",
        }),
        travelService.searchPlaces(destination),
      ]);
      setDirections(dirRes);
      setPlaces(placeRes.places);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    calculateRoute();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Interactive Map &amp; Route Planner</h1>
        <p className="text-sm text-slate-600">
          Calculate driving routes, optimize stops, and explore markers on the map.
        </p>
      </div>

      <Card>
        <CardContent className="pt-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              calculateRoute();
            }}
            className="grid gap-3 sm:grid-cols-4"
          >
            <Input value={origin} onChange={(e) => setOrigin(e.target.value)} placeholder="Origin" />
            <Input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Destination"
            />
            <Input
              value={waypoints}
              onChange={(e) => setWaypoints(e.target.value)}
              placeholder="Waypoints (comma-separated)"
            />
            <Button type="submit" disabled={loading}>
              <Navigation className="h-4 w-4" />
              {loading ? "Calculating..." : "Plan Route"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <GoogleMapView places={places} origin={origin} destination={destination} />

      {directions && (
        <Card>
          <CardContent className="space-y-3 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-slate-900">Route Summary</h2>
              {directions.is_demo_mode && <Badge variant="demo">Demo Route</Badge>}
            </div>
            <div className="flex flex-wrap gap-6 text-sm text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <RouteIcon className="h-4 w-4 text-blue-600" />
                Total Distance: <strong>{directions.total_distance_km} km</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-emerald-600" />
                Est. Drive Time: <strong>{directions.total_duration_minutes} mins</strong>
              </span>
            </div>
            <div className="space-y-2 pt-2">
              {directions.legs.map((leg, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700"
                >
                  <strong>Leg {i + 1}:</strong> {leg.start_address} → {leg.end_address} (
                  {leg.distance_text}, {leg.duration_text})
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
