import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GuideDirectory } from "./GuideDirectory";
import { GUIDE_SEARCH_ENTRIES, getGuide } from "@/lib/site";

/**
 * Titles are read from the registry so a title change does not need a test
 * edit, but the guide each assertion means is still named, so the test cannot
 * pass because an unrelated guide was renamed.
 */
const JSON_ERRORS_TITLE = getGuide("common-json-errors").title;
const JWT_EXPIRATION_TITLE = getGuide("jwt-expiration-exp-iat-nbf").title;
const BASE64_TITLE = getGuide("base64-vs-base64url").title;

describe("GuideDirectory", () => {
  it("shows every guide before filtering", () => {
    render(<GuideDirectory guides={GUIDE_SEARCH_ENTRIES} />);
    expect(
      screen.getByText(`${GUIDE_SEARCH_ENTRIES.length} guides`),
    ).toBeTruthy();
    expect(screen.getByText(JSON_ERRORS_TITLE)).toBeTruthy();
  });

  it("filters guides by a word in the title", () => {
    render(<GuideDirectory guides={GUIDE_SEARCH_ENTRIES} />);
    fireEvent.change(screen.getByLabelText("Search guides"), {
      target: { value: "jwt" },
    });
    expect(screen.getByText(/guides matching/)).toBeTruthy();
    expect(screen.getByText(JWT_EXPIRATION_TITLE)).toBeTruthy();
    expect(screen.queryByText(JSON_ERRORS_TITLE)).toBeNull();
  });

  it("finds a guide by a related tool slug", () => {
    render(<GuideDirectory guides={GUIDE_SEARCH_ENTRIES} />);
    fireEvent.change(screen.getByLabelText("Search guides"), {
      target: { value: "base64" },
    });
    expect(screen.getByText(BASE64_TITLE)).toBeTruthy();
  });

  it("offers suggestions when nothing matches", () => {
    render(<GuideDirectory guides={GUIDE_SEARCH_ENTRIES} />);
    fireEvent.change(screen.getByLabelText("Search guides"), {
      target: { value: "zzzz json" },
    });
    expect(screen.getByText(/No guide matches/)).toBeTruthy();
    expect(
      screen.getByRole("button", { name: JSON_ERRORS_TITLE }),
    ).toBeTruthy();
  });
});
