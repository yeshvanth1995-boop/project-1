"use client";

import { useEffect, useState } from "react";
import { Heart, MapPin, Search, Star } from "lucide-react";
import { travelService } from "@/services/travelService";
import type { PlaceSummary } from "@/types";
import { Badge, Button, Card, CardContent, Input } from "@/components/ui/primitives";

export default function DiscoverPage() {
  const [query, setQuery] = useState("Big Sur");
  const [category, setCategory] = useState("");
  const [places, setPlaces] = useState<PlaceSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const runSearch = async (q: string, cat: string) => {
    setLoading(true);
    try {
      const res = await travelService.searchPlaces(q || "California", cat || undefined);
      setPlaces(res.places);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch("Big Sur", "");
    travelService
      .listFavorites()
      .then((favs) => setSavedIds(new Set(favs.map((f) => f.place_id))))
      .catch(() => null);
  }, []);

  const toggleFavorite = async (place: PlaceSummary) => {
    if (savedIds.has(place.place_id)) {
      await travelService.removeFavorite(place.place_id);
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.delete(place.place_id);
        return next;
      });
    } else {
      await travelService.addFavorite({
        place_name: place.name,
        place_id: place.place_id,
        address: place.address,
        category: place.category,
        metadata: { rating: place.rating, lat: place.lat, lng: place.lng, is_demo: place.is_demo },
      });
      setSavedIds((prev) => new Set(prev).add(place.place_id));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Destination Discovery</h1>
        <p className="text-sm text-slate-600">
          Search attractions, restaurants, and hotels, and save favorites to your profile.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(query, category);
        }}
        className="flex flex-wrap gap-3"
      >
        <Input
          className="flex-1 min-w-[220px]"
          placeholder="Search city, attraction, or restaurant..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700"
        >
          <option value="">All Categories</option>
          <option value="attraction">Attractions</option>
          <option value="restaurant">Restaurants</option>
          <option value="hotel">Hotels</option>
        </select>
        <Button type="submit" disabled={loading}>
          <Search className="h-4 w-4" />
          {loading ? "Searching..." : "Search"}
        </Button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {places.map((p) => {
          const isFav = savedIds.has(p.place_id);
          return (
            <Card key={p.place_id} className="flex flex-col justify-between">
              <CardContent className="space-y-3 pt-5">
                <div className="flex items-start justify-between gap-2">
                  <Badge>{p.category}</Badge>
                  {p.is_demo && <Badge variant="demo">Sample</Badge>}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{p.name}</h3>
                  <p className="mt-1 flex items-start gap-1 text-xs text-slate-500">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {p.address}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {p.rating ? `${p.rating} (${p.user_ratings_total ?? 0})` : "No rating"}
                  </span>
                  <Button
                    size="sm"
                    variant={isFav ? "danger" : "outline"}
                    onClick={() => toggleFavorite(p)}
                  >
                    <Heart className={`h-3.5 w-3.5 ${isFav ? "fill-white" : ""}`} />
                    {isFav ? "Saved" : "Save"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
