"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bot, Send, Sparkles, User } from "lucide-react";
import { travelService } from "@/services/travelService";
import type { GeneratedItineraryPayload } from "@/types";
import { Badge, Button, Card, CardContent, Input } from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/utils";

interface MessageItem {
  role: "user" | "assistant";
  text: string;
  itinerary?: GeneratedItineraryPayload | null;
}

export default function AssistantPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      role: "assistant",
      text: "Hi! I'm your Google Maps AI travel assistant. Tell me where you want to go, your starting city, how many days, and your budget (e.g., 'Plan a 3-day road trip from San Francisco to Big Sur for 2 people under $1500').",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setLoading(true);

    try {
      const res = await travelService.chat(userText);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.reply,
          itinerary: res.suggested_itinerary,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: err instanceof Error ? `Error: ${err.message}` : "Failed to reach AI assistant.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const saveSuggestedTrip = async (itinerary: GeneratedItineraryPayload) => {
    const saved = await travelService.generateItinerary({
      trip_name: itinerary.trip_name,
      starting_location: itinerary.starting_location,
      destination: itinerary.destination,
      start_date: itinerary.start_date,
      end_date: itinerary.end_date,
      total_budget: itinerary.total_budget,
      travelers_count: itinerary.travelers_count,
      interests: [],
      save_trip: true,
    });
    if (saved.saved_trip_id) {
      router.push(`/itinerary/${saved.saved_trip_id}`);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Travel Assistant</h1>
        <p className="text-sm text-slate-600">
          Powered by Google ADK multi-agent orchestration (Discovery, Route, Dining &amp; Budget).
        </p>
      </div>

      <Card className="flex h-[620px] flex-col">
        <CardContent className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "assistant" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[80%] space-y-3 rounded-2xl px-4 py-3 text-sm ${
                  m.role === "user"
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-800"
                }`}
              >
                <p className="whitespace-pre-line">{m.text}</p>

                {m.itinerary && (
                  <div className="rounded-xl border border-slate-200 bg-white p-4 text-slate-900">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold">{m.itinerary.trip_name}</h3>
                      {m.itinerary.is_demo_mode && <Badge variant="demo">Demo Data</Badge>}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {m.itinerary.starting_location} → {m.itinerary.destination} •{" "}
                      {m.itinerary.itinerary_days.length} days • Est.{" "}
                      {formatCurrency(m.itinerary.budget_breakdown.total_estimated)}
                    </p>
                    <div className="mt-3 space-y-1.5">
                      {m.itinerary.itinerary_days.map((d) => (
                        <div key={d.day_number} className="text-xs text-slate-700">
                          <span className="font-semibold">Day {d.day_number}:</span>{" "}
                          {d.activities.theme}
                        </div>
                      ))}
                    </div>
                    <Button
                      size="sm"
                      className="mt-3"
                      onClick={() => saveSuggestedTrip(m.itinerary!)}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Save &amp; Open Full Itinerary
                    </Button>
                  </div>
                )}
              </div>
              {m.role === "user" && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="text-xs text-slate-500">AI agents are discovering places and planning routes...</div>
          )}
        </CardContent>

        <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-200 p-4">
          <Input
            placeholder="Ask me to plan a road trip or modify an itinerary..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <Button type="submit" disabled={loading}>
            <Send className="h-4 w-4" />
            Send
          </Button>
        </form>
      </Card>
    </div>
  );
}
