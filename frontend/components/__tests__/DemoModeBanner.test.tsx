import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DemoModeBanner } from "@/components/DemoModeBanner";

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    systemStatus: {
      app: "Google Maps AI",
      is_demo_mode: true,
      demo_notice: "Sample travel data is displayed.",
    },
  }),
}));

describe("DemoModeBanner", () => {
  it("renders demo mode notice when active", () => {
    render(<DemoModeBanner />);
    expect(screen.getByRole("status").textContent).toContain("Demo Mode Active");
  });
});
