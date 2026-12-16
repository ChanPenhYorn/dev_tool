import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Breadcrumb } from "./Breadcrumb";

const ITEMS = [
  { name: "Home", path: "/" },
  { name: "Tools", path: "/tools/" },
  { name: "JSON Formatter", path: "/tools/json-formatter/" },
];

describe("Breadcrumb", () => {
  it("renders the trail in order", () => {
    render(<Breadcrumb items={ITEMS} />);
    const nav = screen.getByLabelText("Breadcrumb");
    expect(nav.textContent).toContain("Home");
    expect(nav.textContent).toContain("Tools");
    expect(nav.textContent).toContain("JSON Formatter");
  });

  it("marks the last item as the current page and does not link it", () => {
    render(<Breadcrumb items={ITEMS} />);
    const current = screen.getByText("JSON Formatter");
    expect(current.getAttribute("aria-current")).toBe("page");
    expect(current.tagName).toBe("SPAN");
  });

  it("links the items that lead to the current page", () => {
    render(<Breadcrumb items={ITEMS} />);
    expect(
      screen.getByRole("link", { name: "Home" }).getAttribute("href"),
    ).toBe("/");
    // Next.js normalizes the trailing slash away in the rendered href.
    expect(
      screen.getByRole("link", { name: "Tools" }).getAttribute("href"),
    ).toBe("/tools");
  });

  it("publishes the trail as BreadcrumbList structured data", () => {
    const { container } = render(<Breadcrumb items={ITEMS} />);
    const script = container.querySelector(
      'script[type="application/ld+json"]',
    );
    const data = JSON.parse(script?.innerHTML ?? "{}");
    expect(data["@type"]).toBe("BreadcrumbList");
    expect(data.itemListElement).toHaveLength(3);
    expect(data.itemListElement[0]).toMatchObject({
      position: 1,
      name: "Home",
    });
    expect(data.itemListElement[2].position).toBe(3);
  });
});
