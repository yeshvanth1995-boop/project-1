"use client";

import { useEffect, useRef, useState } from "react";
import { Loader } from "@googlemaps/js-api-loader";
import { MapPin, Navigation, Star } from "lucide-react";
import type { PlaceSummary } from "@/types";
import { Badge } from "@/components/ui/primitives";

interface GoogleMapViewProps {
  places: PlaceSummary[];
  origin?: string;
  destination?: string;
  heightClass?: string;
}

export function GoogleMapView({
  places,
  origin,
  destination,
  heightClass = "h-[460px]",
}: GoogleMapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  const [selected, setSelected] = useState<PlaceSummary | null>(places[0] || null);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    if (!apiKey || !mapRef.current) return;

    const loader = new Loader({
      apiKey,
      version: "weekly",
      libraries: ["places"],
    });

    let cancelled = false;

    loader
      .load()
      .then((google) => {
        if (cancelled || !mapRef.current) return;
        const center = places[0]
          ? { lat: places[0].lat, lng: places[0].lng }
          : { lat: 36.55, lng: -121.9 };

        const map = new google.maps.Map(mapRef.current, {
          center,
          zoom: 9,
          mapTypeControl: false,
          streetViewControl: false,
        });

        const infoWindow = new google.maps.InfoWindow();

        places.forEach((p) => {
          const marker = new google.maps.Marker({
            position: { lat: p.lat, lng: p.lng },
            map,
            title: p.name,
          });
          marker.addListener("click", () => {
            setSelected(p);
            infoWindow.setContent(
              `<div style="padding:4px"><strong>${p.name}</strong><br/><span style="font-size:12px;color:#475569">${p.address}</span></div>`
            );
            infoWindow.open(map, marker);
          });
        });

        if (origin && destination) {
          const directionsService = new google.maps.DirectionsService();
          const directionsRenderer = new google.maps.DirectionsRenderer({ map });
          directionsService.route(
            {
              origin,
              destination,
              travelMode: google.maps.TravelMode.DRIVING,
            },
            (result, status) => {
              if (status === "OK" && result) {
                directionsRenderer.setDirections(result);
              }
            }
          );
        }
      })
      .catch(() => {
        if (!cancelled) setMapError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey, places, origin, destination]);

  if (!apiKey || mapError) {
    return (
      <div
        className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-100 to-blue-50 p-5 ${heightClass}`}
      >
        <div className="flex items-center justify-between">
          <Badge variant="demo">Demo Map Canvas (No Browser Maps Key)</Badge>
          {origin && destination && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
              <Navigation className="h-3.5 w-3.5 text-blue-600" />
              {origin} → {destination}
            </span>
          )}
        </div>

        <div className="grid gap-3 overflow-y-auto py-4 sm:grid-cols-2 lg:grid-cols-3">
          {places.map((p) => (
            <button
              key={p.place_id}
              type="button"
              onClick={() => setSelected(p)}
              className={`rounded-xl border p-3 text-left transition ${
                selected?.place_id === p.place_id
                  ? "border-blue-500 bg-white shadow-md"
                  : "border-slate-200 bg-white/80 hover:bg-white"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                  <MapPin className="h-3.5 w-3.5" />
                  {p.category}
                </span>
                {p.rating && (
                  <span className="inline-flex items-center gap-0.5 text-xs font-medium text-amber-600">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {p.rating}
                  </span>
                )}
              </div>
              <p className="mt-1 font-semibold text-slate-900 text-sm">{p.name}</p>
              <p className="mt-0.5 truncate text-xs text-slate-500">{p.address}</p>
            </button>
          ))}
        </div>

        {selected && (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-700 shadow-sm">
            <span className="font-semibold text-slate-900">{selected.name}</span> —{" "}
            {selected.address} ({selected.lat.toFixed(4)}, {selected.lng.toFixed(4)})
          </div>
        )}
      </div>
    );
  }

  return <div ref={mapRef} className={`w-full rounded-2xl border border-slate-200 ${heightClass}`} />;
}
