import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./analytics", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./analytics")>();
  return {
    ...actual,
    GA4_ENABLED: true,
    GA4_ID: "G-TEST12345",
    isAnalyticsHost: () => true,
  };
});

const { ensureGa, resetGaForTests, track } = await import("./ga");
const { OWNER_KEY } = await import("./owner");

type W = Window & { dataLayer?: IArguments[]; gtag?: unknown };

function calls(): unknown[][] {
  return ((window as W).dataLayer ?? []).map((a) => Array.from(a));
}

beforeEach(() => {
  resetGaForTests();
  delete (window as W).dataLayer;
  delete (window as W).gtag;
  document.head.innerHTML = "";
  localStorage.clear();
});
afterEach(() => localStorage.clear());

describe("ensureGa", () => {
  it("loads gtag once with consent defaults and no manual page_view", () => {
    expect(ensureGa()).toBe(true);
    expect(ensureGa()).toBe(true);
    const scripts = document.head.querySelectorAll(
      'script[src^="https://www.googletagmanager.com/gtag/js"]',
    );
    expect(scripts).toHaveLength(1);
    const c = calls();
    expect(c[0][0]).toBe("consent");
    expect((c[0][2] as { analytics_storage: string }).analytics_storage).toBe(
      "denied",
    );
    expect(c.filter((x) => x[0] === "config")).toHaveLength(1);
    expect(c.some((x) => x[0] === "event" && x[1] === "page_view")).toBe(false);
  });

  it("stays off in a browser that opted out on /exclude/", () => {
    localStorage.setItem(OWNER_KEY, "1");
    expect(ensureGa()).toBe(false);
    track("tool_open", { tool_slug: "json-formatter" });
    expect((window as W).dataLayer).toBeUndefined();
    expect(document.head.querySelector("script")).toBeNull();
  });
});

describe("track", () => {
  it("sends only sanitized parameters", () => {
    track("copy_result", {
      tool_slug: "jwt-decoder",
      // Simulates a caller mistake: input must never be forwarded.
      ...({ input: "eyJhbGciOiJIUzI1NiJ9.secret" } as object),
    });
    const events = calls().filter((x) => x[0] === "event");
    expect(events).toEqual([
      [
        "event",
        "copy_result",
        { tool_slug: "jwt-decoder", tool_category: "Auth" },
      ],
    ]);
    expect(JSON.stringify(calls())).not.toContain("secret");
  });
});
