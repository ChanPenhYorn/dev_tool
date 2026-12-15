import { describe, expect, it, vi } from "vitest";
import {
  AD_SIZES,
  adHeightFromMessage,
  adsensePlacementFor,
  adsenseSlotFor,
  adStatusFromMessage,
  adUnitFor,
  isAdsenseSlotId,
  isSeparateAdOrigin,
  MAX_AD_HEIGHT,
} from "./ads";

describe("adHeightFromMessage", () => {
  it("reads the height from a resize message", () => {
    expect(
      adHeightFromMessage({ type: "devpenh-ad-height", height: 212.4 }),
    ).toBe(213);
  });

  it("clamps tall frames", () => {
    expect(
      adHeightFromMessage({ type: "devpenh-ad-height", height: 5000 }),
    ).toBe(MAX_AD_HEIGHT);
  });

  it("ignores other messages", () => {
    expect(adHeightFromMessage(null)).toBeNull();
    expect(adHeightFromMessage("devpenh-ad-height")).toBeNull();
    expect(adHeightFromMessage({ type: "other", height: 100 })).toBeNull();
    expect(
      adHeightFromMessage({ type: "devpenh-ad-height", height: "100" }),
    ).toBeNull();
    expect(
      adHeightFromMessage({ type: "devpenh-ad-height", height: -1 }),
    ).toBeNull();
    expect(
      adHeightFromMessage({ type: "devpenh-ad-height", height: NaN }),
    ).toBeNull();
  });
});

describe("adStatusFromMessage", () => {
  it("reads the status from a status message", () => {
    expect(
      adStatusFromMessage({ type: "devpenh-ad-status", status: "loaded" }),
    ).toBe("loaded");
    expect(
      adStatusFromMessage({ type: "devpenh-ad-status", status: "failed" }),
    ).toBe("failed");
  });

  it("ignores other messages", () => {
    expect(adStatusFromMessage(null)).toBeNull();
    expect(adStatusFromMessage("devpenh-ad-status")).toBeNull();
    expect(
      adStatusFromMessage({ type: "devpenh-ad-height", status: "failed" }),
    ).toBeNull();
    expect(
      adStatusFromMessage({ type: "devpenh-ad-status", status: "ok" }),
    ).toBeNull();
  });
});

describe("isSeparateAdOrigin", () => {
  const page = "https://devpenh.com";

  it("accepts a different origin", () => {
    expect(isSeparateAdOrigin("https://ads.devpenh.com", page)).toBe(true);
    expect(
      isSeparateAdOrigin("http://localhost:8788", "http://localhost:3000"),
    ).toBe(true);
  });

  it("rejects the page's own origin", () => {
    expect(isSeparateAdOrigin(page, page)).toBe(false);
  });

  it("rejects values that are not a bare http(s) origin", () => {
    expect(isSeparateAdOrigin("", page)).toBe(false);
    expect(isSeparateAdOrigin("ads.devpenh.com", page)).toBe(false);
    expect(isSeparateAdOrigin("https://ads.devpenh.com/", page)).toBe(false);
    expect(isSeparateAdOrigin("javascript:alert(1)", page)).toBe(false);
    expect(isSeparateAdOrigin("data:text/html,x", page)).toBe(false);
  });
});

describe("adUnitFor", () => {
  const phone = { wide: false, desktop: false };
  const tablet = { wide: true, desktop: false };
  const desktop = { wide: true, desktop: true };

  it("shows a tool page's bottom banner at every width", () => {
    expect(adUnitFor("tool", phone)).toBe("rectangle");
    expect(adUnitFor("tool", tablet)).toBe("leaderboard");
    expect(adUnitFor("tool", desktop)).toBe("leaderboard");
  });

  it("shows the sidebar skyscraper on desktop only", () => {
    expect(adUnitFor("sidebar", phone)).toBeNull();
    expect(adUnitFor("sidebar", tablet)).toBeNull();
    expect(adUnitFor("sidebar", desktop)).toBe("skyscraper");
  });

  it("shows the tool-page top banner from 768px only", () => {
    expect(adUnitFor("tool-top", phone)).toBeNull();
    expect(adUnitFor("tool-top", tablet)).toBe("leaderboard");
    expect(adUnitFor("tool-top", desktop)).toBe("leaderboard");
  });

  it("shows the after-tool unit on phones only", () => {
    expect(adUnitFor("tool-mid", phone)).toBe("rectangle");
    expect(adUnitFor("tool-mid", tablet)).toBeNull();
    expect(adUnitFor("tool-mid", desktop)).toBeNull();
  });

  it("shows the top banner at every width", () => {
    expect(adUnitFor("top", phone)).toBe("rectangle");
    expect(adUnitFor("top", desktop)).toBe("leaderboard");
  });

  it("uses banners for inline and page slots and native after guides", () => {
    expect(adUnitFor("inline", phone)).toBe("rectangle");
    expect(adUnitFor("inline", desktop)).toBe("leaderboard");
    expect(adUnitFor("page", tablet)).toBe("leaderboard");
    expect(adUnitFor("guide", phone)).toBe("native");
    expect(adUnitFor("guide", desktop)).toBe("native");
  });
});

describe("AD_SIZES", () => {
  it("matches the Adsterra unit sizes", () => {
    expect(AD_SIZES.leaderboard).toEqual({ width: 728, height: 90 });
    expect(AD_SIZES.rectangle).toEqual({ width: 300, height: 250 });
    expect(AD_SIZES.skyscraper).toEqual({ width: 160, height: 600 });
    expect(AD_SIZES.native).toEqual({ height: 250 });
  });
});

describe("isAdsenseSlotId", () => {
  it("accepts numeric slot IDs", () => {
    expect(isAdsenseSlotId("1234567890")).toBe(true);
  });

  it("rejects empty or malformed values", () => {
    expect(isAdsenseSlotId("")).toBe(false);
    expect(isAdsenseSlotId("abc123")).toBe(false);
    expect(isAdsenseSlotId("12345")).toBe(false);
    expect(isAdsenseSlotId("123456789012345678901")).toBe(false);
  });
});

describe("adsensePlacementFor", () => {
  it("gives content placements to AdSense and refuses tool surfaces", () => {
    expect(adsensePlacementFor("page")).toBe("page");
    expect(adsensePlacementFor("guide")).toBe("guide");
    expect(adsensePlacementFor("inline")).toBe("inline");
    expect(adsensePlacementFor("tool")).toBeNull();
    expect(adsensePlacementFor("sidebar")).toBeNull();
  });
});

describe("adsenseSlotFor", () => {
  it("is off by default", () => {
    expect(adsenseSlotFor("page")).toBeNull();
  });

  it("stays off until the consent platform is confirmed", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "true");
    // The consent message is published, so the flag is on unless it is
    // explicitly turned off. Set it to "0" to withhold the message.
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CMP_ENABLED", "0");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", "1234567890");
    const ads = await import("./ads");
    expect(ads.ADSENSE_ENABLED).toBe(false);
    expect(ads.adsenseSlotFor("page")).toBeNull();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("treats the published consent message as confirmed by default", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CMP_ENABLED", "");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", "1234567890");
    const ads = await import("./ads");
    expect(ads.ADSENSE_CMP_ENABLED).toBe(true);
    expect(ads.ADSENSE_ENABLED).toBe(true);
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("reads the ad unit IDs from the environment", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CMP_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", "7443465928");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_GUIDE", "5967053523");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_GUIDE_MID", "2191139244");
    const ads = await import("./ads");
    expect(ads.adsenseSlotFor("page")).toBe("7443465928");
    expect(ads.adsenseSlotFor("guide")).toBe("5967053523");
    expect(ads.adsenseSlotFor("inline")).toBe("2191139244");
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("returns the configured slot only for content placements", async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CMP_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HOME", "1234567890");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_GUIDE", "");
    const ads = await import("./ads");
    expect(ads.adsenseSlotFor("page")).toBe("1234567890");
    expect(ads.adsenseSlotFor("guide")).toBeNull();
    expect(ads.adsenseSlotFor("tool")).toBeNull();
    vi.unstubAllEnvs();
    vi.resetModules();
  });
});
