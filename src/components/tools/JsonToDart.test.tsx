import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { setHandoff } from "@/lib/handoff";
import { JsonToDart } from "./JsonToDart";

beforeEach(() => localStorage.clear());

describe("JsonToDart handoff and settings", () => {
  it("loads JSON handed over from another tool", () => {
    setHandoff("json-to-dart", '{"price": 1.0}');
    render(<JsonToDart />);
    expect(
      (screen.getByLabelText("JSON input") as HTMLTextAreaElement).value,
    ).toBe('{"price": 1.0}');
    expect(
      (screen.getByLabelText("Dart code") as HTMLTextAreaElement).value,
    ).toContain("final double price;");
  });

  it("remembers the output style", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<JsonToDart />);
    await user.click(screen.getByLabelText("freezed"));
    unmount();
    render(<JsonToDart />);
    expect((screen.getByLabelText("freezed") as HTMLInputElement).checked).toBe(
      true,
    );
  });
});

const output = () =>
  (screen.getByLabelText("Dart code") as HTMLTextAreaElement).value;

describe("JsonToDart", () => {
  it("generates classes for the example and switches style", async () => {
    const user = userEvent.setup();
    render(<JsonToDart />);
    await user.click(screen.getByRole("button", { name: "Example" }));
    expect(output()).toMatch(/^class User \{/);
    expect(screen.getByText(/Generated 4 classes/)).toBeTruthy();
    await user.click(screen.getByLabelText("json_serializable"));
    expect(output()).toContain("part 'user.g.dart';");
  });

  it("uses the root class name and falls back when it is invalid", async () => {
    const user = userEvent.setup();
    render(<JsonToDart />);
    await user.click(screen.getByLabelText("JSON input"));
    await user.paste('{"id":1}');
    const name = screen.getByLabelText("Root class");
    await user.clear(name);
    await user.type(name, "Profile");
    expect(output()).toMatch(/^class Profile \{/);
    await user.type(name, "!");
    expect(output()).toMatch(/^class Root \{/);
    expect(screen.getByText(/must start with a letter/)).toBeTruthy();
  });

  it("offers repair for a Flutter log and can undo it", async () => {
    const user = userEvent.setup();
    render(<JsonToDart />);
    await user.click(
      screen.getByRole("button", { name: "Flutter log example" }),
    );
    expect(screen.getByRole("alert").textContent).toContain("Invalid JSON");
    expect(output()).toBe("");
    await user.click(screen.getByRole("button", { name: "Try to repair" }));
    expect(output()).toContain("final String name;");
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(output()).toBe("");
  });

  it("explains a root without objects", async () => {
    const user = userEvent.setup();
    render(<JsonToDart />);
    await user.click(screen.getByLabelText("JSON input"));
    await user.paste("[1, 2]");
    expect(screen.getByRole("alert").textContent).toContain(
      "must be an object",
    );
  });
});
