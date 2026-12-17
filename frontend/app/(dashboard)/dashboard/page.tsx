"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Heart, Map, MessageSquare, PlusCircle, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { travelService } from "@/services/travelService";
import type { SavedPlace, Trip } from "@/types";
import { Badge, Button, Card, CardContent, CardHeader } from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/utils";

export default function DashboardPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [favorites, setFavorites] = useState<SavedPlace[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      travelService.listTrips().catch(() => []),
      travelService.listFavorites().catch(() => []),
    ])
      .then(([t, f]) => {
        setTrips(t);
        setFavorites(f);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
          <p className="text-sm text-slate-600">
            Plan your next road trip, explore places, or chat with the Google ADK assistant.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/assistant">
            <Button variant="outline">
              <MessageSquare className="h-4 w-4" />
              AI Assistant
            </Button>
          </Link>
          <Link href="/trips/new">
            <Button>
              <PlusCircle className="h-4 w-4" />
              New Trip
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 pt-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Bookmark className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Saved Trips</p>
              <p className="text-2xl font-bold text-slate-900">{trips.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 pt-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Heart className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Favorite Places</p>
              <p className="text-2xl font-bold text-slate-900">{favorites.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 pt-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Map className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Quick Action</p>
              <Link href="/discover" className="text-sm font-semibold text-blue-600 hover:underline">
                Discover Destinations →
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Recent Trips</h2>
            <p className="text-xs text-slate-500">Your latest planned itineraries</p>
          </div>
          <Link href="/trips" className="text-sm font-medium text-blue-600 hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-slate-500">Loading trips...</p>
          ) : trips.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-blue-500" />
              <p className="mt-2 font-medium text-slate-800">No trips yet</p>
              <p className="mt-1 text-sm text-slate-500">
                Create a trip or ask the AI Travel Assistant to generate one for you.
              </p>
              <Link href="/trips/new" className="mt-4 inline-block">
                <Button size="sm">Create Your First Trip</Button>
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {trips.slice(0, 4).map((trip) => (
                <Link
                  key={trip.id}
                  href={`/itinerary/${trip.id}`}
                  className="block rounded-xl border border-slate-200 p-4 transition hover:border-blue-300 hover:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{trip.trip_name}</h3>
                    {trip.is_demo && <Badge variant="demo">Demo</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {trip.starting_location} → {trip.destination}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {trip.start_date} to {trip.end_date}
                    </span>
                    <span className="font-semibold text-slate-800">
                      {formatCurrency(trip.total_budget)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
