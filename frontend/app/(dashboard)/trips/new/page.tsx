"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { travelService } from "@/services/travelService";
import { Button, Card, CardContent, CardHeader, Input } from "@/components/ui/primitives";

export default function NewTripPage() {
  const router = useRouter();
  const today = new Date();
  const nextWeek = new Date(today.getTime() + 7 * 86400000).toISOString().slice(0, 10);
  const nextWeekEnd = new Date(today.getTime() + 9 * 86400000).toISOString().slice(0, 10);

  const [tripName, setTripName] = useState("");
  const [startingLocation, setStartingLocation] = useState("San Francisco, CA");
  const [destination, setDestination] = useState("Big Sur, CA");
  const [startDate, setStartDate] = useState(nextWeek);
  const [endDate, setEndDate] = useState(nextWeekEnd);
  const [totalBudget, setTotalBudget] = useState("1500");
  const [travelersCount, setTravelersCount] = useState("2");
  const [interests, setInterests] = useState("scenic, food, nature");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await travelService.generateItinerary({
        trip_name: tripName.trim() || undefined,
        starting_location: startingLocation,
        destination,
        start_date: startDate,
        end_date: endDate,
        total_budget: Number(totalBudget),
        travelers_count: Number(travelersCount),
        interests: interests
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        save_trip: true,
      });
      if (res.saved_trip_id) {
        router.push(`/itinerary/${res.saved_trip_id}`);
      } else {
        router.push("/trips");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate itinerary");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create New Trip</h1>
        <p className="text-sm text-slate-600">
          Enter your trip details and let our AI agents generate a complete itinerary and budget.
        </p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">Trip Parameters</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Trip Name (Optional)
              </label>
              <Input
                placeholder="Pacific Coast Road Trip"
                value={tripName}
                onChange={(e) => setTripName(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Starting Location
                </label>
                <Input
                  required
                  value={startingLocation}
                  onChange={(e) => setStartingLocation(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Destination</label>
                <Input
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Start Date</label>
                <Input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">End Date</label>
                <Input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Total Budget (USD)
                </label>
                <Input
                  type="number"
                  min={0}
                  required
                  value={totalBudget}
                  onChange={(e) => setTotalBudget(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Travelers</label>
                <Input
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={travelersCount}
                  onChange={(e) => setTravelersCount(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Interests (comma-separated)
              </label>
              <Input
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                placeholder="scenic, food, hiking, museums"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              <Sparkles className="h-4 w-4" />
              {loading ? "Generating AI Itinerary..." : "Generate AI Itinerary"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
