import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TOOLS } from "@/lib/site";
import { HomeToolDiscovery } from "./HomeToolDiscovery";

const popular = TOOLS.slice(0, 2);
const recent = TOOLS.slice(0, 2).map((tool) => ({
  tool,
  meta: "Added Nov 4, 2026",
}));

describe("HomeToolDiscovery", () => {
  it("shows search, popular, recent and all tools before filtering", () => {
    render(
      <HomeToolDiscovery tools={TOOLS} popular={popular} recent={recent} />,
    );
    expect(screen.getByLabelText("Search tools")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Popular tools" })).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Recently added" }),
    ).toBeTruthy();
    expect(screen.getByRole("heading", { name: "All tools" })).toBeTruthy();
  });

  it("replaces discovery sections with matching tools while filtering", () => {
    render(
      <HomeToolDiscovery tools={TOOLS} popular={popular} recent={recent} />,
    );
    fireEvent.change(screen.getByLabelText("Search tools"), {
      target: { value: "jwt" },
    });
    expect(screen.getByText("Matching tools")).toBeTruthy();
    expect(screen.getByText("JWT Decoder")).toBeTruthy();
    expect(screen.queryByText("Popular tools")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Popular tools")).toBeTruthy();
  });
});
