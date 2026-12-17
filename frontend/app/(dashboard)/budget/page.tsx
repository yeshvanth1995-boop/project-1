"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { travelService } from "@/services/travelService";
import type { Trip } from "@/types";
import { Card, CardContent, CardHeader } from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/utils";

export default function BudgetPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");

  useEffect(() => {
    travelService.listTrips().then((list) => {
      setTrips(list);
      if (list[0]) setSelectedId(list[0].id);
    });
  }, []);

  const trip = trips.find((t) => t.id === selectedId);
  const breakdown = trip?.budget_breakdown;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Budget Planner</h1>
          <p className="text-sm text-slate-600">
            Track accommodation, dining, transportation, and attraction expenses.
          </p>
        </div>
        {trips.length > 0 && (
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
          >
            {trips.map((t) => (
              <option key={t.id} value={t.id}>
                {t.trip_name}
              </option>
            ))}
          </select>
        )}
      </div>

      {!trip || !breakdown ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-slate-500">
            <Wallet className="mx-auto mb-2 h-8 w-8 text-slate-400" />
            Create an AI-generated trip to view its detailed budget breakdown.
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Accommodation", value: breakdown.accommodation },
              { label: "Food & Dining", value: breakdown.food },
              { label: "Transportation", value: breakdown.transportation },
              { label: "Attractions", value: breakdown.attractions },
            ].map((item) => (
              <Card key={item.label}>
                <CardContent className="pt-5">
                  <p className="text-xs font-medium text-slate-500">{item.label}</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {formatCurrency(item.value, breakdown.currency)}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <h2 className="font-semibold text-slate-900">
                Total Estimated Cost: {formatCurrency(breakdown.total_estimated, breakdown.currency)}
              </h2>
              <p className="text-xs text-slate-500">
                Target Trip Budget: {formatCurrency(trip.total_budget, breakdown.currency)}
              </p>
            </CardHeader>
            <CardContent>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                AI Budget Recommendations
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                {breakdown.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
