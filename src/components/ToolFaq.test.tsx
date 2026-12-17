import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TOOLS } from "@/lib/site";
import { ToolFaq } from "./ToolFaq";

describe("ToolFaq", () => {
  it("renders tool-specific questions and links", () => {
    render(<ToolFaq slug="jwt-decoder" />);
    expect(screen.getByText("Common questions")).toBeTruthy();
    expect(
      screen.getByText("Can I decode a JWT without the secret?"),
    ).toBeTruthy();
    expect(
      screen.getByRole("link", {
        name: "JWT decoding vs signature verification",
      }),
    ).toBeTruthy();
  });

  it("publishes the same questions as FAQPage structured data", () => {
    const { container } = render(<ToolFaq slug="jwt-decoder" />);
    const script = container.querySelector(
      'script[type="application/ld+json"]',
    );
    const data = JSON.parse(script?.innerHTML ?? "{}");
    expect(data["@type"]).toBe("FAQPage");
    expect(data.mainEntity[0].name).toBe(
      "Can I decode a JWT without the secret?",
    );
    expect(data.mainEntity[0].acceptedAnswer.text).toBe(
      "Yes. The header and payload are Base64URL-encoded, not encrypted, so anyone can read them. Decoding does not verify the signature or prove that the token is authentic. See JWT decoding vs signature verification.",
    );
  });

  it("renders the regex tester questions", () => {
    render(<ToolFaq slug="regex-tester" />);
    expect(screen.getByText("Common questions")).toBeTruthy();
    expect(
      screen.getByText("Why does my regex only find one match?"),
    ).toBeTruthy();
  });

  it("renders nothing for a tool without questions", () => {
    const { container } = render(<ToolFaq slug="not-a-tool" />);
    expect(container.innerHTML).toBe("");
  });

  it("gives every tool at least one question", () => {
    // A tool with no FAQPage structured data has no chance of ranking for a
    // question-shaped query, which is how people search for a tool.
    for (const tool of TOOLS) {
      const { container } = render(<ToolFaq slug={tool.slug} />);
      expect(
        container.querySelector('script[type="application/ld+json"]'),
        `${tool.slug} has no FAQ`,
      ).toBeTruthy();
    }
  });

  it("gives every tool at least four questions", () => {
    // The guides carry four or five questions each. A tool with two has far
    // less to answer a question-shaped query with, and the pages that get
    // impressions sit on those queries.
    for (const tool of TOOLS) {
      const { container } = render(<ToolFaq slug={tool.slug} />);
      const script = container.querySelector(
        'script[type="application/ld+json"]',
      );
      const data = JSON.parse(script?.innerHTML ?? "{}");
      expect(
        data.mainEntity?.length,
        `${tool.slug} has only ${data.mainEntity?.length} questions`,
      ).toBeGreaterThanOrEqual(4);
    }
  });
});
