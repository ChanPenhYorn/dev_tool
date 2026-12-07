import { describe, expect, it } from "vitest";
import {
  ANALYTICS_GUIDE_SLUGS,
  ANALYTICS_TOOL_CATEGORIES,
} from "./analyticsSlugs";
import { GUIDES, TOOLS } from "./site";
import {
  EVENT_NAMES,
  isAnalyticsHost,
  isGa4Id,
  sanitizeEvent,
} from "./analytics";

describe("isGa4Id", () => {
  it("accepts measurement IDs only", () => {
    expect(isGa4Id("G-ABC123XYZ9")).toBe(true);
    expect(isGa4Id("")).toBe(false);
    expect(isGa4Id("UA-12345-1")).toBe(false);
    expect(isGa4Id("G-abc<script>")).toBe(false);
  });
});

describe("isAnalyticsHost", () => {
  it("allows production and rejects local and preview hosts", () => {
    expect(isAnalyticsHost("devpenh.com")).toBe(true);
    expect(isAnalyticsHost("localhost")).toBe(false);
    expect(isAnalyticsHost("127.0.0.1")).toBe(false);
    expect(isAnalyticsHost("www.devpenh.com")).toBe(false);
  });
});

describe("sanitizeEvent", () => {
  it("rejects unknown events", () => {
    expect(sanitizeEvent("page_view")).toBeNull();
    expect(sanitizeEvent("tool_input")).toBeNull();
  });

  it("keeps a known tool slug and adds its category", () => {
    expect(sanitizeEvent("tool_open", { tool_slug: "json-formatter" })).toEqual(
      {
        name: "tool_open",
        params: { tool_slug: "json-formatter", tool_category: "JSON" },
      },
    );
  });

  it("drops free text, unknown slugs and unknown parameters", () => {
    const secret = '{"password":"hunter2","token":"eyJhbGciOi"}';
    const result = sanitizeEvent("tool_used", {
      tool_slug: secret,
      guide_slug: "not-a-guide",
      tool_category: "Passwords",
      input: secret,
      query: "my api key",
      value: secret,
    });
    expect(result).toEqual({ name: "tool_used", params: {} });
    expect(JSON.stringify(result)).not.toContain("hunter2");
  });

  it("keeps only bounded non-negative integers", () => {
    expect(
      sanitizeEvent("search_tools", {
        query_length: 7.4,
        result_count: -1,
        duration_ms: Number.NaN,
      })?.params,
    ).toEqual({ query_length: 7 });
    expect(
      sanitizeEvent("search_tools", { query_length: 5000 })?.params,
    ).toEqual({ query_length: 100 });
  });

  it("never lets a string through except registry values", () => {
    for (const name of EVENT_NAMES) {
      const result = sanitizeEvent(name, {
        tool_slug: "x".repeat(50),
        guide_slug: "common-json-errors",
        success: "yes",
        duration_ms: "12",
      });
      expect(result?.params).toEqual({ guide_slug: "common-json-errors" });
    }
  });
});

describe("analyticsSlugs", () => {
  it("matches the TOOLS and GUIDES registries", () => {
    expect(ANALYTICS_TOOL_CATEGORIES).toEqual(
      Object.fromEntries(TOOLS.map((t) => [t.slug, t.category])),
    );
    expect([...ANALYTICS_GUIDE_SLUGS].sort()).toEqual(
      GUIDES.map((g) => g.slug).sort(),
    );
  });
});
