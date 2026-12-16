import { describe, expect, it } from "vitest";
import { GUIDES, getGuide, PILLAR_GUIDE, relatedGuides } from "./site";

describe("relatedGuides", () => {
  it("never returns the guide itself", () => {
    for (const guide of GUIDES) {
      expect(relatedGuides(guide.slug)).not.toContain(guide.slug);
    }
  });

  it("never returns the pillar while a sibling guide exists", () => {
    // Every guide already links the pillar in the series line, so listing it
    // again would be a duplicate link.
    for (const guide of GUIDES) {
      const related = relatedGuides(guide.slug);
      if (related.some((g) => g.slug !== PILLAR_GUIDE)) {
        expect(related).not.toContain(
          expect.objectContaining({ slug: PILLAR_GUIDE }),
        );
      }
    }
  });

  it("returns only guides that exist", () => {
    for (const guide of GUIDES) {
      for (const related of relatedGuides(guide.slug)) {
        expect(GUIDES.some((g) => g.slug === related.slug)).toBe(true);
      }
    }
  });

  it("returns only guides that share a tool with the guide", () => {
    for (const guide of GUIDES) {
      const tools = getGuide(guide.slug).relatedTools;
      for (const related of relatedGuides(guide.slug)) {
        // The pillar is the fallback for a guide with no sibling, so it is
        // the one guide that may share no tool.
        if (related.slug === PILLAR_GUIDE) continue;
        const shared = related.relatedTools.filter((t) => tools.includes(t));
        expect(shared.length, `${related.slug} shares no tool`).toBeGreaterThan(
          0,
        );
      }
    }
  });

  it("gives every guide at least one related guide", () => {
    for (const guide of GUIDES) {
      expect(
        relatedGuides(guide.slug).length,
        `${guide.slug} has no related guide`,
      ).toBeGreaterThan(0);
    }
  });

  it("puts the closest guide first", () => {
    // The JWT guide shares two tools with the expiration guide and one with
    // the decoding guide, so the expiration guide comes first.
    const related = relatedGuides("jwt-decoding-vs-verification");
    expect(related[0].slug).toBe("jwt-expiration-exp-iat-nbf");
  });
});
