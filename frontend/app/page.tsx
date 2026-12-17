import Link from "next/link";
import { Compass, MapPin, Route, Sparkles, Wallet, ShieldCheck } from "lucide-react";

export default function LandingPage() {
  const features = [
    {
      icon: Sparkles,
      title: "Google ADK AI Assistant",
      desc: "Conversational travel planner that extracts preferences, asks smart follow-ups, and builds structured day-by-day itineraries.",
    },
    {
      icon: MapPin,
      title: "Smart Destination Discovery",
      desc: "Discover top-rated attractions, hotels, and restaurants with verified Google Maps data or explicit Demo Mode.",
    },
    {
      icon: Route,
      title: "Road Trip Route Optimization",
      desc: "Calculate driving distances, travel times, and optimized multi-stop routes on an interactive map.",
    },
    {
      icon: Wallet,
      title: "Intelligent Budget Planner",
      desc: "Automatic cost breakdowns for lodging, dining, transport, and entry fees tailored to your budget.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Compass className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">Google Maps AI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-xl px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
          >
            Get Started
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-20 pt-14">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Powered by Google ADK, Gemini &amp; Google Maps
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
            Plan Smarter Road Trips with <span className="text-blue-600">Agentic AI</span>
          </h1>
          <p className="mt-5 text-lg text-slate-600">
            Tell our AI assistant where you want to go, your dates, and your budget. Get verified places,
            optimized driving routes, restaurant picks, and a complete day-by-day itinerary in seconds.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/signup"
              className="rounded-xl bg-blue-600 px-6 py-3 text-base font-semibold text-white shadow-md hover:bg-blue-700"
            >
              Start Planning Free
            </Link>
            <Link
              href="/login"
              className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-700 hover:bg-slate-50"
            >
              Sign In to Dashboard
            </Link>
          </div>
        </div>

        <div className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
