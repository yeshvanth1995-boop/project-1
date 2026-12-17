"use client";

import { useEffect, useState } from "react";
import { Heart, MapPin, Trash2 } from "lucide-react";
import { travelService } from "@/services/travelService";
import type { SavedPlace } from "@/types";
import { Badge, Button, Card, CardContent } from "@/components/ui/primitives";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<SavedPlace[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    travelService
      .listFavorites()
      .then(setFavorites)
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (placeId: string) => {
    await travelService.removeFavorite(placeId);
    setFavorites((prev) => prev.filter((f) => f.place_id !== placeId));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Favorite Places</h1>
        <p className="text-sm text-slate-600">Destinations, restaurants, and hotels you saved.</p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading favorites...</p>
      ) : favorites.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-slate-500">
            <Heart className="mx-auto mb-2 h-8 w-8 text-slate-400" />
            No favorite places yet. Explore destinations in the Discover tab!
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((fav) => (
            <Card key={fav.id}>
              <CardContent className="space-y-3 pt-5">
                <div className="flex items-center justify-between">
                  <Badge>{fav.category}</Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-rose-600"
                    onClick={() => handleRemove(fav.place_id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <h3 className="font-semibold text-slate-900">{fav.place_name}</h3>
                {fav.address && (
                  <p className="flex items-start gap-1 text-xs text-slate-500">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {fav.address}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
