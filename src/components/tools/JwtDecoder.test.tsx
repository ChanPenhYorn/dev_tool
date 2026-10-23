import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { JwtDecoder } from "./JwtDecoder";

describe("JwtDecoder", () => {
  it("always shows the not-verified warning and decodes the example", async () => {
    const user = userEvent.setup();
    render(<JwtDecoder />);
    expect(screen.getByText(/does/).textContent).toContain(
      "verify the signature",
    );
    await user.click(screen.getByRole("button", { name: "Example" }));
    expect(
      (screen.getByLabelText("Payload") as HTMLTextAreaElement).value,
    ).toContain('"sub": "user_1024"');
    expect(
      screen.getByText(/Signature \(base64url, not verified\)/),
    ).toBeTruthy();
  });
});
