"use client";

import { AlertTriangle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function DemoModeBanner({ forceShow = false }: { forceShow?: boolean }) {
  const { systemStatus } = useAuth();
  const show = forceShow || systemStatus?.is_demo_mode;

  if (!show) return null;

  return (
    <div
      role="status"
      className="flex items-center gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm text-amber-900"
    >
      <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
      <p>
        <span className="font-semibold">Demo Mode Active:</span>{" "}
        {systemStatus?.demo_notice ||
          "Sample travel data is displayed because live Google Maps or Gemini API credentials are not configured."}
      </p>
    </div>
  );
}
