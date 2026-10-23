import { describe, expect, it } from "vitest";
import { adHeightFromMessage, adStatusFromMessage, MAX_AD_HEIGHT } from "./ads";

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
