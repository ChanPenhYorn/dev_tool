import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GUIDES } from "@/lib/site";
import { GuideFaq } from "./GuideFaq";

const WITH_FAQ = [
  "common-json-errors",
  "validate-json-schema-ajv",
  "url-encoding-explained",
  "jwt-expiration-exp-iat-nbf",
];

describe("GuideFaq", () => {
  it("renders guide-specific questions and links", () => {
    render(<GuideFaq slug="url-encoding-explained" />);
    expect(screen.getByText("Common questions")).toBeTruthy();
    expect(screen.getByText("Should a space be %20 or +?")).toBeTruthy();
    expect(screen.getByRole("link", { name: "URL encoder" })).toBeTruthy();
  });

  it("publishes the same questions as FAQPage structured data", () => {
    const { container } = render(
      <GuideFaq slug="jwt-expiration-exp-iat-nbf" />,
    );
    const script = container.querySelector(
      'script[type="application/ld+json"]',
    );
    const data = JSON.parse(script?.innerHTML ?? "{}");
    expect(data["@type"]).toBe("FAQPage");
    expect(data.mainEntity[0].name).toBe(
      "How do I get a JWT's expiration time?",
    );
    expect(data.mainEntity[0].acceptedAnswer.text).toContain(
      "new Date(payload.exp * 1000)",
    );
  });

  it("renders nothing for a guide without questions", () => {
    const { container } = render(<GuideFaq slug="not-a-guide" />);
    expect(container.innerHTML).toBe("");
  });

  it("gives the guides that already rank for a question their questions", () => {
    // These four pages get impressions but sit at position 25-50. Question
    // shaped queries are how people search for them.
    for (const slug of WITH_FAQ) {
      const { container } = render(<GuideFaq slug={slug} />);
      expect(
        container.querySelector('script[type="application/ld+json"]'),
        `${slug} has no FAQ`,
      ).toBeTruthy();
    }
  });

  it("names only guides that exist", () => {
    for (const guide of GUIDES) {
      const { container } = render(<GuideFaq slug={guide.slug} />);
      const has = container.innerHTML !== "";
      expect(
        has,
        `${guide.slug} is not in the FAQ registry, or is not in GUIDES`,
      ).toBe(WITH_FAQ.includes(guide.slug));
    }
  });
});
