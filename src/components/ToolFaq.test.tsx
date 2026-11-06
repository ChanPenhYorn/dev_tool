import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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

  it("renders nothing for a tool that already has its own FAQ", () => {
    const { container } = render(<ToolFaq slug="regex-tester" />);
    expect(container.innerHTML).toBe("");
  });
});
