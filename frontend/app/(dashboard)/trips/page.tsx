"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, Trash2 } from "lucide-react";
import { travelService } from "@/services/travelService";
import type { Trip } from "@/types";
import { Badge, Button, Card, CardContent } from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/utils";

export default function SavedTripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTrips = () => {
    setLoading(true);
    travelService
      .listTrips()
      .then(setTrips)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTrips();
  }, []);

  const handleDelete = async (id: string) => {
    await travelService.deleteTrip(id);
    setTrips((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Saved Trips</h1>
          <p className="text-sm text-slate-600">Manage your planned road trips and itineraries.</p>
        </div>
        <Link href="/trips/new">
          <Button>
            <PlusCircle className="h-4 w-4" />
            New Trip
          </Button>
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading trips...</p>
      ) : trips.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-slate-500">
            No saved trips yet. Create one to get started!
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {trips.map((trip) => (
            <Card key={trip.id}>
              <CardContent className="space-y-3 pt-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-900">{trip.trip_name}</h3>
                    <p className="text-xs text-slate-500">
                      {trip.starting_location} → {trip.destination}
                    </p>
                  </div>
                  {trip.is_demo && <Badge variant="demo">Demo</Badge>}
                </div>
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>
                    {trip.start_date} to {trip.end_date}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(trip.total_budget)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <Link href={`/itinerary/${trip.id}`}>
                    <Button size="sm" variant="outline">
                      View Itinerary
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-rose-600 hover:bg-rose-50"
                    onClick={() => handleDelete(trip.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
