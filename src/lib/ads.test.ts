import { describe, expect, it } from "vitest";
import {
  adHeightFromMessage,
  adStatusFromMessage,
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
  const page = "https://tool.yornchanpenh.com";

  it("accepts a different origin", () => {
    expect(isSeparateAdOrigin("https://ads.yornchanpenh.com", page)).toBe(true);
    expect(
      isSeparateAdOrigin("http://localhost:8788", "http://localhost:3000"),
    ).toBe(true);
  });

  it("rejects the page's own origin", () => {
    expect(isSeparateAdOrigin(page, page)).toBe(false);
  });

  it("rejects values that are not a bare http(s) origin", () => {
    expect(isSeparateAdOrigin("", page)).toBe(false);
    expect(isSeparateAdOrigin("ads.yornchanpenh.com", page)).toBe(false);
    expect(isSeparateAdOrigin("https://ads.yornchanpenh.com/", page)).toBe(
      false,
    );
    expect(isSeparateAdOrigin("javascript:alert(1)", page)).toBe(false);
    expect(isSeparateAdOrigin("data:text/html,x", page)).toBe(false);
  });
});
