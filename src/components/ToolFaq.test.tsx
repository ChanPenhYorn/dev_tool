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

  it("renders nothing for a tool that already has its own FAQ", () => {
    const { container } = render(<ToolFaq slug="regex-tester" />);
    expect(container.innerHTML).toBe("");
  });
});
