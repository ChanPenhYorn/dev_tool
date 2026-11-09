import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const FRAME_ORIGIN = "https://ads.example.com";

// Viewport width the matchMedia stub reports.
let viewportWidth = 800;

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_ADS_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_AD_FRAME_ORIGIN", FRAME_ORIGIN);
  document
    .querySelectorAll('script[src*="adsbygoogle"]')
    .forEach((el) => el.remove());
  viewportWidth = 800;
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: viewportWidth >= Number(/min-width: (\d+)px/.exec(query)?.[1]),
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function renderSlot(
  placement: "top" | "tool-top" | "tool-mid" | "tool" | "sidebar" = "tool",
) {
  const { AdSlot } = await import("./AdSlot");
  return render(<AdSlot placement={placement} />);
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

  it("drops a failed top banner instead of showing the house card", async () => {
    const { container } = await renderSlot("top");
    reportStatus("failed");
    expect(screen.queryByTitle("Advertisement")).toBeNull();
    expect(screen.queryByText("From DevPenh")).toBeNull();
    expect(container.innerHTML).toBe("");
  });

  it("loads no tool-page top banner on phones", async () => {
    viewportWidth = 400;
    const { container } = await renderSlot("tool-top");
    expect(screen.queryByTitle("Advertisement")).toBeNull();
    expect(container.innerHTML).toBe("");
  });

  it("loads the after-tool unit on phones", async () => {
    viewportWidth = 400;
    await renderSlot("tool-mid");
    const frame = screen.getByTitle("Advertisement") as HTMLIFrameElement;
    expect(frame.src).toContain("unit=rectangle");
    expect(frame.src).toContain("placement=tool-mid");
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

  it("loads both the bottom and sidebar units at desktop width", async () => {
    viewportWidth = 1280;
    await renderSlot("tool");
    const { AdSlot } = await import("./AdSlot");
    render(<AdSlot placement="sidebar" />);
    expect(screen.getAllByTitle("Advertisement")).toHaveLength(2);
  });

  it("shows no sidebar unit below desktop width", async () => {
    await renderSlot("sidebar");
    expect(screen.queryByTitle("Advertisement")).toBeNull();
  });

  it("loads no ad in a browser excluded on /exclude/", async () => {
    localStorage.setItem("devpenh-owner", "1");
    try {
      await renderSlot();
      expect(screen.queryByTitle("Advertisement")).toBeNull();
      expect(screen.queryByText("From DevPenh")).toBeNull();
    } finally {
      localStorage.removeItem("devpenh-owner");
    }
  });

  it("renders nothing when ads are disabled for the build", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADS_ENABLED", "false");
    const { AdSlot } = await import("./AdSlot");
    render(<AdSlot placement="tool" />);
    expect(screen.queryByTitle("Advertisement")).toBeNull();
    expect(screen.queryByText("From DevPenh")).toBeNull();
  });

  it("gives the page and guide placements to AdSense when it is enabled", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CMP_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", "1234567890");
    const { AdSlot } = await import("./AdSlot");
    render(<AdSlot placement="page" />);
    expect(document.querySelector("ins.adsbygoogle")).toBeTruthy();
    expect(screen.queryByTitle("Advertisement")).toBeNull();
  });

  it("limits AdSense to the selected inline placement in pilot mode", async () => {
    vi.stubEnv("NEXT_PUBLIC_ADS_ENABLED", "false");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CMP_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_GUIDE_PILOT", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", "1234567890");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_MID", "9876543210");
    const { AdSlot } = await import("./AdSlot");
    render(
      <>
        <AdSlot placement="page" />
        <AdSlot placement="inline" />
        <AdSlot placement="inline" pilot />
      </>,
    );
    const units = document.querySelectorAll("ins.adsbygoogle");
    expect(units).toHaveLength(1);
    expect(units[0]?.getAttribute("data-ad-slot")).toBe("9876543210");
  });

  it("keeps tool pages and sidebars on the Adsterra frame when AdSense is enabled", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CMP_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", "1234567890");
    const { AdSlot } = await import("./AdSlot");
    render(<AdSlot placement="tool" />);
    expect(screen.getByTitle("Advertisement")).toBeTruthy();
    expect(document.querySelector("ins.adsbygoogle")).toBeNull();
    expect(document.querySelector('script[src*="adsbygoogle"]')).toBeNull();
  });
  it("hands an unfilled AdSense slot to the Adsterra frame", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CMP_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", "1234567890");
    const { AdSlot } = await import("./AdSlot");
    render(<AdSlot placement="page" />);
    expect(screen.queryByTitle("Advertisement")).toBeNull();
    await act(async () => {
      document
        .querySelector("ins.adsbygoogle")
        ?.setAttribute("data-ad-status", "unfilled");
    });
    expect(document.querySelector("ins.adsbygoogle")).toBeNull();
    const frame = screen.getByTitle("Advertisement") as HTMLIFrameElement;
    expect(frame.getAttribute("src")).toBe(
      `${FRAME_ORIGIN}/?unit=leaderboard&placement=page`,
    );
    expect(screen.queryByText("From DevPenh")).toBeNull();
  });

  it("keeps a filled AdSense slot and loads no Adsterra frame", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CMP_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", "1234567890");
    const { AdSlot } = await import("./AdSlot");
    render(<AdSlot placement="page" />);
    await act(async () => {
      document
        .querySelector("ins.adsbygoogle")
        ?.setAttribute("data-ad-status", "filled");
    });
    expect(document.querySelector("ins.adsbygoogle")).toBeTruthy();
    expect(screen.queryByTitle("Advertisement")).toBeNull();
  });

  it("shows the house card for an unfilled AdSense slot when Adsterra is off", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADS_ENABLED", "false");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CMP_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", "1234567890");
    const { AdSlot } = await import("./AdSlot");
    render(<AdSlot placement="page" />);
    await act(async () => {
      document
        .querySelector("ins.adsbygoogle")
        ?.setAttribute("data-ad-status", "unfilled");
    });
    expect(screen.queryByTitle("Advertisement")).toBeNull();
    expect(screen.getByText("From DevPenh")).toBeTruthy();
  });
});
