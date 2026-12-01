import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const SLOT_PAGE = "1234567890";
const SLOT_GUIDE = "2345678901";
const SLOT_GUIDE_MID = "3456789012";

function stubAdsenseEnv() {
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_CMP_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", SLOT_PAGE);
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_GUIDE", SLOT_GUIDE);
  vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_MID", SLOT_GUIDE_MID);
}

beforeEach(() => {
  vi.resetModules();
  stubAdsenseEnv();
  localStorage.clear();
  delete (window as Window & { adsbygoogle?: unknown[] }).adsbygoogle;
  document
    .querySelectorAll('script[src*="adsbygoogle"]')
    .forEach((el) => el.remove());
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

async function renderUnit(placement: "page" | "guide" | "inline" = "page") {
  const { AdsenseUnit } = await import("./AdsenseUnit");
  return render(<AdsenseUnit placement={placement} />);
}

function adElement(): HTMLElement | null {
  return document.querySelector("ins.adsbygoogle");
}

describe("AdsenseUnit", () => {
  it("renders a labelled unit with the client and slot IDs, and requests it once", async () => {
    await renderUnit("page");
    const ins = adElement();
    expect(ins).toBeTruthy();
    expect(ins?.getAttribute("data-ad-client")).toBe("ca-pub-2113285548164234");
    expect(ins?.getAttribute("data-ad-slot")).toBe(SLOT_PAGE);
    expect(screen.getByText("Advertisements")).toBeTruthy();
    const queue = (window as Window & { adsbygoogle?: unknown[] }).adsbygoogle;
    expect(queue).toHaveLength(1);
  });

  it("uses the slot for each placement", async () => {
    const guide = await renderUnit("guide");
    expect(adElement()?.getAttribute("data-ad-slot")).toBe(SLOT_GUIDE);
    guide.unmount();
    await renderUnit("inline");
    expect(adElement()?.getAttribute("data-ad-slot")).toBe(SLOT_GUIDE_MID);
  });

  it("loads Google's script once, with the client ID", async () => {
    const first = await renderUnit("page");
    expect(
      document.querySelectorAll('script[src*="adsbygoogle"]'),
    ).toHaveLength(1);
    expect(
      document.querySelector('script[src*="adsbygoogle"]')?.getAttribute("src"),
    ).toContain("client=ca-pub-2113285548164234");

    first.unmount();
    await renderUnit("inline");
    expect(
      document.querySelectorAll('script[src*="adsbygoogle"]'),
    ).toHaveLength(1);
  });

  it("replaces an unfilled unit with the house card", async () => {
    await renderUnit("page");
    await act(async () => {
      adElement()?.setAttribute("data-ad-status", "unfilled");
    });
    expect(adElement()).toBeNull();
    expect(screen.getByText("From DevPenh")).toBeTruthy();
  });

  it("removes an unfilled mid-article unit instead of interrupting the article", async () => {
    await renderUnit("inline");
    await act(async () => {
      adElement()?.setAttribute("data-ad-status", "unfilled");
    });
    expect(adElement()).toBeNull();
    expect(screen.queryByText("From DevPenh")).toBeNull();
  });

  it("renders the fallback instead of the house card when given one", async () => {
    const { AdsenseUnit } = await import("./AdsenseUnit");
    render(<AdsenseUnit placement="inline" fallback={<p>Other network</p>} />);
    await act(async () => {
      adElement()?.setAttribute("data-ad-status", "unfilled");
    });
    expect(adElement()).toBeNull();
    expect(screen.getByText("Other network")).toBeTruthy();
    expect(screen.queryByText("From DevPenh")).toBeNull();
  });

  it("falls back as soon as Google's script fails to load", async () => {
    const { AdsenseUnit } = await import("./AdsenseUnit");
    render(<AdsenseUnit placement="page" fallback={<p>Other network</p>} />);
    await act(async () => {
      document
        .querySelector('script[src*="adsbygoogle"]')
        ?.dispatchEvent(new Event("error"));
    });
    expect(adElement()).toBeNull();
    expect(screen.getByText("Other network")).toBeTruthy();
  });

  it("loads nothing in an owner browser", async () => {
    localStorage.setItem("devpenh-owner", "1");
    await renderUnit("page");
    expect(adElement()).toBeNull();
    expect(document.querySelector('script[src*="adsbygoogle"]')).toBeNull();
  });

  it("renders nothing when AdSense is disabled for the build", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "false");
    await renderUnit("page");
    expect(adElement()).toBeNull();
  });

  it("renders nothing when the placement has no slot ID", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", "");
    await renderUnit("page");
    expect(adElement()).toBeNull();
  });
});
