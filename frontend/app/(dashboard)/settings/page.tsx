"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { travelService } from "@/services/travelService";
import { Button, Card, CardContent, CardHeader, Input } from "@/components/ui/primitives";

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const prefs = user?.preferences;

  const [destinations, setDestinations] = useState(
    (prefs?.preferred_destinations || []).join(", ")
  );
  const [interests, setInterests] = useState((prefs?.interests || []).join(", "));
  const [travelStyle, setTravelStyle] = useState(prefs?.travel_style || "moderate");
  const [budgetPref, setBudgetPref] = useState(prefs?.budget_preference || "moderate");
  const [transportPref, setTransportPref] = useState(
    prefs?.transportation_preference || "driving"
  );
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    await travelService.updatePreferences({
      preferred_destinations: destinations
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      interests: interests
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      travel_style: travelStyle,
      budget_preference: budgetPref,
      transportation_preference: transportPref,
    });
    await refreshUser();
    setSaved(true);
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Travel Settings</h1>
        <p className="text-sm text-slate-600">
          Customize your default preferences for AI-generated itineraries.
        </p>
      </div>

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-slate-900">Travel Preferences</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Preferred Destinations (comma-separated)
              </label>
              <Input
                value={destinations}
                onChange={(e) => setDestinations(e.target.value)}
                placeholder="Big Sur, Yosemite, Lake Tahoe"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Interests (comma-separated)
              </label>
              <Input
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                placeholder="scenic drives, coastal food, hiking"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Travel Style</label>
                <select
                  value={travelStyle}
                  onChange={(e) => setTravelStyle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="relaxed">Relaxed</option>
                  <option value="moderate">Balanced</option>
                  <option value="adventure">Adventure</option>
                  <option value="luxury">Luxury</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Budget</label>
                <select
                  value={budgetPref}
                  onChange={(e) => setBudgetPref(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="budget">Budget</option>
                  <option value="moderate">Moderate</option>
                  <option value="luxury">Luxury</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Transport</label>
                <select
                  value={transportPref}
                  onChange={(e) => setTransportPref(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="driving">Driving</option>
                  <option value="transit">Transit</option>
                  <option value="walking">Walking</option>
                </select>
              </div>
            </div>

            {saved && <p className="text-xs font-medium text-emerald-600">Preferences saved!</p>}
            <Button type="submit">Save Preferences</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
