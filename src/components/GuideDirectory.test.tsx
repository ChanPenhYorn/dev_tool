import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GuideDirectory } from "./GuideDirectory";
import { GUIDE_GROUPS, GUIDE_SEARCH_ENTRIES, getGuide } from "@/lib/site";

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
    render(
      <GuideDirectory
        guides={GUIDE_SEARCH_ENTRIES}
        groupOrder={GUIDE_GROUPS.map((group) => group.heading)}
      />,
    );
    expect(
      screen.getByText(`${GUIDE_SEARCH_ENTRIES.length} guides`),
    ).toBeTruthy();
    expect(screen.getByText(JSON_ERRORS_TITLE)).toBeTruthy();
  });

  it("filters guides by a word in the title", () => {
    render(
      <GuideDirectory
        guides={GUIDE_SEARCH_ENTRIES}
        groupOrder={GUIDE_GROUPS.map((group) => group.heading)}
      />,
    );
    fireEvent.change(screen.getByLabelText("Search guides"), {
      target: { value: "jwt" },
    });
    expect(screen.getByText(/guides matching/)).toBeTruthy();
    expect(screen.getByText(JWT_EXPIRATION_TITLE)).toBeTruthy();
    expect(screen.queryByText(JSON_ERRORS_TITLE)).toBeNull();
  });

  it("finds a guide by a related tool slug", () => {
    render(
      <GuideDirectory
        guides={GUIDE_SEARCH_ENTRIES}
        groupOrder={GUIDE_GROUPS.map((group) => group.heading)}
      />,
    );
    fireEvent.change(screen.getByLabelText("Search guides"), {
      target: { value: "base64" },
    });
    expect(screen.getByText(BASE64_TITLE)).toBeTruthy();
  });

  it("offers suggestions when nothing matches", () => {
    render(
      <GuideDirectory
        guides={GUIDE_SEARCH_ENTRIES}
        groupOrder={GUIDE_GROUPS.map((group) => group.heading)}
      />,
    );
    fireEvent.change(screen.getByLabelText("Search guides"), {
      target: { value: "zzzz json" },
    });
    expect(screen.getByText(/No guide matches/)).toBeTruthy();
    expect(
      screen.getByRole("button", { name: JSON_ERRORS_TITLE }),
    ).toBeTruthy();
  });

  it("lists the guides under the topic they belong to", () => {
    // The index used to be one flat run of all 26 guides. A reader looking
    // for a Flutter guide had to read past every JSON one to find it.
    render(
      <GuideDirectory
        guides={GUIDE_SEARCH_ENTRIES}
        groupOrder={GUIDE_GROUPS.map((group) => group.heading)}
      />,
    );
    for (const group of GUIDE_GROUPS) {
      expect(screen.getByText(group.heading)).toBeTruthy();
    }
  });

  it("drops the topic headings while searching", () => {
    // A topic heading above a single search match is noise.
    render(
      <GuideDirectory
        guides={GUIDE_SEARCH_ENTRIES}
        groupOrder={GUIDE_GROUPS.map((group) => group.heading)}
      />,
    );
    fireEvent.change(screen.getByLabelText("Search guides"), {
      target: { value: "base64" },
    });
    for (const group of GUIDE_GROUPS) {
      expect(screen.queryByText(group.heading)).toBeNull();
    }
    expect(screen.getByText(BASE64_TITLE)).toBeTruthy();
  });

  it("keeps the topics in the order it is given", () => {
    // The order the search ranking happens to return the guides in is not
    // the order a reader expects the topics in.
    render(
      <GuideDirectory
        guides={GUIDE_SEARCH_ENTRIES}
        groupOrder={GUIDE_GROUPS.map((group) => group.heading)}
      />,
    );
    const headings = screen
      .getAllByRole("heading")
      .map((heading) => heading.textContent)
      .filter((text): text is string =>
        GUIDE_GROUPS.some((group) => group.heading === text),
      );
    expect(headings).toEqual(GUIDE_GROUPS.map((group) => group.heading));
  });
});
