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
