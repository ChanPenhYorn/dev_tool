import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(__dirname, "..", "..");

describe("/api/health", () => {
  it("is a tiny JSON status document with nothing sensitive", () => {
    const body = readFileSync(join(root, "public/api/health"), "utf8");
    expect(JSON.parse(body)).toEqual({ status: "ok" });
    expect(body.length).toBeLessThan(64);
  });

  it("is served as uncached, non-indexed JSON", () => {
    const headers = readFileSync(join(root, "public/_headers"), "utf8");
    const block = headers
      .split(/\n(?=\/)/)
      .find((b) => b.startsWith("/api/health\n"));
    expect(block).toBeDefined();
    expect(block).toContain("! Content-Type");
    expect(block).toContain("Content-Type: application/json");
    expect(block).toContain("Cache-Control: no-store");
    expect(block).toContain("X-Robots-Tag: noindex");
  });
});
