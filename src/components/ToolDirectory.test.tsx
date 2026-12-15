import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ToolDirectory } from "./ToolDirectory";
import { TOOLS } from "@/lib/site";

describe("ToolDirectory", () => {
  it("shows all tools and category filters", () => {
    render(<ToolDirectory tools={TOOLS} />);
    expect(screen.getByText(`${TOOLS.length} tools`)).toBeTruthy();
    expect(screen.getByRole("button", { name: /JSON/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Flutter/ })).toBeTruthy();
    expect(screen.getByText("JWT Decoder")).toBeTruthy();
  });

  it("filters by category", () => {
    render(<ToolDirectory tools={TOOLS} />);
    fireEvent.click(screen.getByRole("button", { name: /Auth/ }));
    expect(screen.getByText("JWT Decoder")).toBeTruthy();
    expect(screen.queryByText("JSON Formatter & Validator")).toBeNull();
    expect(screen.getByText("1 tool in Auth")).toBeTruthy();
  });

  it("filters by search keyword", () => {
    render(<ToolDirectory tools={TOOLS} />);
    fireEvent.change(screen.getByLabelText("Search tools"), {
      target: { value: "epoch" },
    });
    expect(screen.getByText("Unix / POSIX Timestamp Converter")).toBeTruthy();
    expect(screen.queryByText("JWT Decoder")).toBeNull();
  });

  it("ranks the closest name match first", () => {
    render(<ToolDirectory tools={TOOLS} />);
    fireEvent.change(screen.getByLabelText("Search tools"), {
      target: { value: "json diff" },
    });
    const grid = screen
      .getAllByRole("link")
      .filter((l) => l.getAttribute("href")?.startsWith("/tools/"));
    expect(grid.length).toBeGreaterThan(0);
    // The closest match is the first card in the grid.
    expect(grid[0].getAttribute("href")).toMatch(/^\/tools\/json-diff\/?$/);
  });

  it("matches a query whose words are in the opposite order", () => {
    render(<ToolDirectory tools={TOOLS} />);
    fireEvent.change(screen.getByLabelText("Search tools"), {
      target: { value: "diff json" },
    });
    expect(screen.getByText("JSON Diff")).toBeTruthy();
  });

  it("suggests a tool when nothing matches", () => {
    render(<ToolDirectory tools={TOOLS} />);
    fireEvent.change(screen.getByLabelText("Search tools"), {
      target: { value: "zzzz json" },
    });
    expect(screen.getByText(/No tool matches/)).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "JSON Formatter & Validator" }),
    ).toBeTruthy();
  });

  it("clears search and category when nothing matches", () => {
    render(<ToolDirectory tools={TOOLS} />);
    fireEvent.click(screen.getByRole("button", { name: /Auth/ }));
    fireEvent.change(screen.getByLabelText("Search tools"), {
      target: { value: "zzzz" },
    });
    expect(screen.getByText(/No tool matches/)).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: "Clear search and category" }),
    );
    expect(screen.getByText(`${TOOLS.length} tools`)).toBeTruthy();
  });
});
