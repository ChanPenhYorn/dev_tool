import { describe, expect, it } from "vitest";
import { beaconConfig, isOwnerBrowser, OWNER_KEY } from "./owner";

function storage(value: string | null) {
  return { getItem: (k: string) => (k === OWNER_KEY ? value : null) };
}

describe("isOwnerBrowser", () => {
  it("is true only when the opt-out flag is set", () => {
    expect(isOwnerBrowser(storage("1"))).toBe(true);
    expect(isOwnerBrowser(storage(null))).toBe(false);
    expect(isOwnerBrowser(storage("0"))).toBe(false);
  });

  it("treats missing or failing storage as a normal visitor", () => {
    expect(isOwnerBrowser(null)).toBe(false);
    expect(isOwnerBrowser(undefined)).toBe(false);
    const throwing = {
      getItem: () => {
        throw new Error("blocked");
      },
    };
    expect(isOwnerBrowser(throwing)).toBe(false);
  });
});

describe("beaconConfig", () => {
  it("serialises the token as JSON", () => {
    expect(JSON.parse(beaconConfig('ab"c'))).toEqual({
      token: 'ab"c',
      spa: true,
    });
  });
});
