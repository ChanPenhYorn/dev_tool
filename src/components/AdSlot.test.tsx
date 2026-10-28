import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const FRAME_ORIGIN = "https://ads.example.com";

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_ADS_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_AD_FRAME_ORIGIN", FRAME_ORIGIN);
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function renderSlot() {
  const { AdSlot } = await import("./AdSlot");
  return render(<AdSlot placement="tool" />);
}

function reportStatus(status: "loaded" | "failed") {
  const frame = screen.getByTitle("Advertisement") as HTMLIFrameElement;
  act(() => {
    window.dispatchEvent(
      new MessageEvent("message", {
        data: { type: "devpenh-ad-status", status },
        origin: FRAME_ORIGIN,
        source: frame.contentWindow,
      }),
    );
  });
}

describe("AdSlot", () => {
  it("loads the frame while an ad may render", async () => {
    await renderSlot();
    expect(screen.getByTitle("Advertisement")).toBeTruthy();
    expect(screen.queryByText("From DevPenh")).toBeNull();
  });

  it("replaces a failed ad with a labelled house card, not an empty box", async () => {
    await renderSlot();
    reportStatus("failed");
    expect(screen.queryByTitle("Advertisement")).toBeNull();
    expect(screen.getByText("From DevPenh")).toBeTruthy();
    expect(screen.getByRole("link", { name: "All tools" })).toBeTruthy();
  });

  it("keeps the ad when the frame reports it loaded", async () => {
    await renderSlot();
    reportStatus("loaded");
    expect(screen.getByTitle("Advertisement")).toBeTruthy();
    expect(screen.queryByText("From DevPenh")).toBeNull();
  });

  it("ignores status messages from another origin", async () => {
    await renderSlot();
    const frame = screen.getByTitle("Advertisement") as HTMLIFrameElement;
    act(() => {
      window.dispatchEvent(
        new MessageEvent("message", {
          data: { type: "devpenh-ad-status", status: "failed" },
          origin: "https://evil.example.com",
          source: frame.contentWindow,
        }),
      );
    });
    expect(screen.getByTitle("Advertisement")).toBeTruthy();
  });

  it("renders nothing when ads are disabled for the build", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADS_ENABLED", "false");
    const { AdSlot } = await import("./AdSlot");
    render(<AdSlot placement="tool" />);
    expect(screen.queryByTitle("Advertisement")).toBeNull();
    expect(screen.queryByText("From DevPenh")).toBeNull();
  });
});
