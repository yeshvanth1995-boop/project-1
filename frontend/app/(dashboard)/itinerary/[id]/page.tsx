"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Calendar, Clock, MapPin, Sparkles, Utensils } from "lucide-react";
import { travelService } from "@/services/travelService";
import type { Trip } from "@/types";
import { Badge, Button, Card, CardContent, CardHeader, Input } from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/utils";

export default function ItineraryDetailPage() {
  const params = useParams<{ id: string }>();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [instruction, setInstruction] = useState("");
  const [loading, setLoading] = useState(true);
  const [refining, setRefining] = useState(false);

  const loadTrip = () => {
    if (!params.id) return;
    travelService
      .getTrip(params.id)
      .then(setTrip)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTrip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  const handleRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trip || !instruction.trim()) return;
    setRefining(true);
    try {
      await travelService.refineItinerary(trip.id, instruction);
      setInstruction("");
      loadTrip();
    } finally {
      setRefining(false);
    }
  };

  if (loading) return <p className="text-sm text-slate-500">Loading itinerary...</p>;
  if (!trip) return <p className="text-sm text-rose-600">Trip not found.</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">{trip.trip_name}</h1>
            {trip.is_demo && <Badge variant="demo">Demo Data</Badge>}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {trip.starting_location} → {trip.destination} • {trip.start_date} to {trip.end_date} •{" "}
            {trip.travelers_count} travelers
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-right">
          <p className="text-xs text-slate-500">Total Budget</p>
          <p className="text-lg font-bold text-slate-900">{formatCurrency(trip.total_budget)}</p>
        </div>
      </div>

      <form onSubmit={handleRefine} className="flex gap-2">
        <Input
          placeholder="Refine with AI (e.g., 'Focus more on coastal dining and scenic overlooks')"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
        />
        <Button type="submit" disabled={refining}>
          <Sparkles className="h-4 w-4" />
          {refining ? "Refining..." : "Refine"}
        </Button>
      </form>

      <div className="space-y-4">
        {trip.itinerary_days.map((day) => (
          <Card key={day.day_number}>
            <CardHeader className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                <h2 className="font-semibold text-slate-900">{day.activities.theme}</h2>
                <span className="text-xs text-slate-500">({day.date})</span>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span>{day.activities.travel_distance_km} km</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {day.activities.estimated_travel_time_minutes} mins
                </span>
                <span className="font-semibold text-slate-900">
                  Est. {formatCurrency(day.activities.daily_estimated_cost)}
                </span>
              </div>
            </CardHeader>
            <CardContent className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Morning", items: day.activities.morning },
                { label: "Afternoon", items: day.activities.afternoon },
                { label: "Evening", items: day.activities.evening },
                { label: "Restaurants", items: day.activities.restaurants },
              ].map((slot) => (
                <div key={slot.label} className="rounded-xl bg-slate-50 p-3">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {slot.label === "Restaurants" ? (
                      <Utensils className="h-3.5 w-3.5" />
                    ) : (
                      <MapPin className="h-3.5 w-3.5" />
                    )}
                    {slot.label}
                  </p>
                  {slot.items.length === 0 ? (
                    <p className="text-xs text-slate-400">Free time</p>
                  ) : (
                    <ul className="space-y-2">
                      {slot.items.map((item, idx) => (
                        <li key={idx} className="text-xs">
                          <p className="font-medium text-slate-900">{item.name}</p>
                          {item.address && <p className="text-slate-500">{item.address}</p>}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
