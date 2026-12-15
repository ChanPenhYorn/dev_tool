import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GuideDirectory } from "./GuideDirectory";
import { GUIDE_SEARCH_ENTRIES } from "@/lib/site";

describe("GuideDirectory", () => {
  it("shows every guide before filtering", () => {
    render(<GuideDirectory guides={GUIDE_SEARCH_ENTRIES} />);
    expect(
      screen.getByText(`${GUIDE_SEARCH_ENTRIES.length} guides`),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "JSON.parse Errors: Unexpected Character and Other Fixes",
      ),
    ).toBeTruthy();
  });

  it("filters guides by a word in the title", () => {
    render(<GuideDirectory guides={GUIDE_SEARCH_ENTRIES} />);
    fireEvent.change(screen.getByLabelText("Search guides"), {
      target: { value: "jwt" },
    });
    expect(screen.getByText(/guides matching/)).toBeTruthy();
    expect(
      screen.getByText("JWT Expiration Time: Check exp, iat and nbf"),
    ).toBeTruthy();
    expect(
      screen.queryByText(
        "JSON.parse Errors: Unexpected Character and Other Fixes",
      ),
    ).toBeNull();
  });

  it("finds a guide by a related tool slug", () => {
    render(<GuideDirectory guides={GUIDE_SEARCH_ENTRIES} />);
    fireEvent.change(screen.getByLabelText("Search guides"), {
      target: { value: "base64" },
    });
    expect(
      screen.getByText("Base64 vs Base64URL: What Changes and Why"),
    ).toBeTruthy();
  });

  it("offers suggestions when nothing matches", () => {
    render(<GuideDirectory guides={GUIDE_SEARCH_ENTRIES} />);
    fireEvent.change(screen.getByLabelText("Search guides"), {
      target: { value: "zzzz json" },
    });
    expect(screen.getByText(/No guide matches/)).toBeTruthy();
    expect(
      screen.getByRole("button", {
        name: "JSON.parse Errors: Unexpected Character and Other Fixes",
      }),
    ).toBeTruthy();
  });
});
